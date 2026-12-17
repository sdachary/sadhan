#!/usr/bin/env bash
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

DEPLOY_HOST="${DEPLOY_HOST:-oradb}"
SERVICE="${SERVICE:-sadhan}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:4002/api/health}"
KEEP_RELEASES="${KEEP_RELEASES:-5}"
# AUTO_MIGRATE=1 applies the pending migrations before the release is flipped.
# Off by default: the CI-held key may only run the allowlisted psql command,
# and a migration that goes wrong is a production incident.
AUTO_MIGRATE="${AUTO_MIGRATE:-0}"
DRY_RUN=false
DO_ROLLBACK=false
BUNDLE_DIR=""
CHECK_SCHEMA=false
RELEASE_DIR="/opt/sadhan/releases"
CURRENT_SYMLINK="/opt/sadhan/current"
ENV_SOURCE="/opt/sadhan/.env.local"
SRC_STANDALONE=".next/standalone"
SRC_STATIC=".next/static"
SRC_PUBLIC="public"
SRC_MIGRATIONS="db/migrations"

log()  { echo -e "${BLUE}[*]${NC} $*"; }
ok()   { echo -e "${GREEN}[OK]${NC} $*"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $*"; }
err()  { echo -e "${RED}[ERR]${NC} $*" >&2; }
info() { echo -e "${CYAN}[INFO]${NC} $*"; }

usage() {
    cat <<EOF
Usage: $0 [OPTIONS]

Options:
  --dry-run        Print plan only, do not execute
  --rollback       Rollback to previous release (exits after rollback)
  --keep N         Keep N most recent releases (default: 5)
  --bundle DIR     Deploy a prebuilt bundle (DIR/standalone, DIR/static,
                   DIR/public) instead of building locally
  --check-schema   Print the schema version this build needs and the
                   migrations pending on the database, then exit
  -h, --help       Show this help

Environment overrides:
  DEPLOY_HOST      SSH host alias (default: oradb)
  SERVICE          systemd service name (default: sadhan)
  HEALTH_URL       Health endpoint to poll (default: http://127.0.0.1:4002/api/health)
  KEEP_RELEASES    Number of releases to keep (default: 5)
  AUTO_MIGRATE     1 = apply the pending migrations before the flip (default: 0)

Notes:
  - Requires clean git tree (no uncommitted changes)
  - Never touches $ENV_SOURCE on oradb (symlinked into each release)
  - Frontend deploys separately via Cloudflare Pages git push (not built here)
EOF
}

parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            --dry-run) DRY_RUN=true; shift ;;
            --rollback) DO_ROLLBACK=true; shift ;;
            --keep) KEEP_RELEASES="$2"; shift 2 ;;
            --bundle) BUNDLE_DIR="$2"; shift 2 ;;
            --check-schema) CHECK_SCHEMA=true; shift ;;
            -h|--help) usage; exit 0 ;;
            *) err "Unknown option: $1"; usage; exit 1 ;;
        esac
    done
}

check_git_clean() {
    if [[ -n "$(git status --porcelain)" ]]; then
        err "Git tree is dirty. Commit or stash changes before deploying."
        git status --short
        exit 1
    fi
    ok "Git tree is clean"
}

check_env_local_not_tracked() {
    if git ls-files --error-unmatch .env.local >/dev/null 2>&1; then
        err ".env.local is tracked by git — this must not happen (secrets risk)."
        exit 1
    fi
    ok ".env.local is not tracked by git"
}

# The deploy ships code only — migrations are applied separately
# (scripts/apply-migrations.sh). If the database is behind the schema version
# this build needs, stop before touching the box: a release against a schema
# that does not exist is a crash loop, not a deploy.
read_required_schema_version() {
    [ -f "db/migrations/version.json" ] || return 0
    grep -o '"schemaVersion"[[:space:]]*:[[:space:]]*[0-9]\+' db/migrations/version.json \
        | head -1 | grep -o '[0-9]\+' || true
}

pending_migration_files() {
    local current="$1" f n
    for f in db/migrations/*.sql; do
        [ -e "$f" ] || continue
        n=$(basename "$f" | cut -d- -f1)
        case "$n" in ''|*[!0-9]*) continue ;; esac
        if [ "$n" -gt "$current" ]; then
            echo "$(basename "$f")"
        fi
    done
    return 0
}

# The running release reports the version the database is on.
read_db_schema_version() {
    local body
    body=$(timeout 20 ssh -o ConnectTimeout=15 "$DEPLOY_HOST" "curl -fsS '$HEALTH_URL'" 2>/dev/null || true)
    printf '%s' "$body" | grep -o '"current":[[:space:]]*[0-9]\+' | head -1 | grep -o '[0-9]\+' || true
}

schema_preflight() {
    local required current pending

    required=$(read_required_schema_version)
    if [ -z "$required" ]; then
        warn "db/migrations/version.json not found — skipping schema preflight"
        return 0
    fi

    current=$(read_db_schema_version)
    if [ -z "$current" ]; then
        warn "the running release does not report the schema version — skipping preflight"
        return 0
    fi

    if [ "$current" -lt "$required" ]; then
        pending=$(pending_migration_files "$current" | tr '\n' ' ')
        if [[ "${AUTO_MIGRATE,,}" == "1" || "${AUTO_MIGRATE,,}" == "true" ]]; then
            # AUTO_MIGRATE is exactly for this case: the migration is applied
            # from the release that is already on its way, before the flip.
            warn "Database schema version is $current, this build needs $required."
            warn "AUTO_MIGRATE is on: the pending migration(s) will be applied before the release is flipped."
            if [ -n "$pending" ]; then
                warn "Pending: $pending"
            fi
            return 0
        fi
        err "Database schema version is $current, this build needs $required."
        err "Apply the pending migration(s) first: scripts/apply-migrations.sh"
        if [ -n "$pending" ]; then
            err "Pending: $pending"
        fi
        if [ "$DRY_RUN" == true ]; then
            warn "[dry-run] would stop here"
            return 0
        fi
        exit 1
    fi

    ok "Schema version $current >= required $required"
}

# AUTO_MIGRATE=1: apply the pending migrations before the release is flipped.
# The SQL comes from the release that was just shipped (i.e. from the merged
# repo) and is run through the deploy gate, one transaction per file.
auto_migrate() {
    local release_dir="$1"
    local required current pending file

    if [[ "${AUTO_MIGRATE,,}" != "1" && "${AUTO_MIGRATE,,}" != "true" ]]; then
        return 0
    fi

    if [ "$DRY_RUN" == true ]; then
        warn "[dry-run] AUTO_MIGRATE: would apply the pending migration(s)"
        return 0
    fi

    required=$(read_required_schema_version)
    current=$(read_db_schema_version)
    if [[ -z "$required" || -z "$current" ]]; then
        err "AUTO_MIGRATE is on but the schema version is unknown (required='$required', current='$current')."
        err "The running release must report schema.current — deploy it first, then re-run with AUTO_MIGRATE=1."
        exit 1
    fi

    pending=$(pending_migration_files "$current")
    if [[ -z "$pending" ]]; then
        ok "AUTO_MIGRATE: the database is already on version $current"
        return 0
    fi

    for file in $pending; do
        log "AUTO_MIGRATE: applying $file"
        if ! ssh "$DEPLOY_HOST" "sudo -n -u postgres psql -d postgres -v ON_ERROR_STOP=1 --single-transaction -f '$release_dir/migrations/$file'"; then
            err "AUTO_MIGRATE: $file failed — the release was NOT flipped, the previous release keeps serving"
            exit 1
        fi
    done

    # The migration ends with NOTIFY pgrst, 'reload schema' (delivered when its
    # transaction commits). PostgREST reloads asynchronously — wait for it, or
    # the first request after the flip hits a stale schema cache.
    sleep 3

    current=$(read_db_schema_version)
    if [[ -z "$current" || "$current" -lt "$required" ]]; then
        err "AUTO_MIGRATE: the database still reports schema version ${current:-unknown}, expected $required — the release was NOT flipped"
        exit 1
    fi

    ok "AUTO_MIGRATE: applied $(echo "$pending" | tr '\n' ' '), database is on version $current"
}

build_standalone() {
    log "Building standalone bundle (npm ci && npm run build)..."
    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would build: npm ci && npm run build"
        return 0
    fi
    npm ci
    npm run build

    if [[ ! -d ".next/standalone" ]]; then
        err "Standalone output not found at .next/standalone"
        err "Ensure next.config.mjs has: output: 'standalone'"
        exit 1
    fi
    ok "Standalone build complete at .next/standalone"
}

prepare_bundle() {
    log "Using prebuilt bundle: $BUNDLE_DIR"

    SRC_STANDALONE="$BUNDLE_DIR/standalone"
    SRC_STATIC="$BUNDLE_DIR/static"
    SRC_PUBLIC="$BUNDLE_DIR/public"
    SRC_MIGRATIONS="$BUNDLE_DIR/migrations"

    for d in "$SRC_STANDALONE" "$SRC_STATIC"; do
        if [[ ! -d "$d" ]]; then
            err "Bundle is missing $d"
            exit 1
        fi
    done
    if [[ ! -d "$SRC_PUBLIC" ]]; then
        warn "Bundle has no public/ directory — continuing"
    fi
    ok "Bundle ready: standalone + static$( [[ -d "$SRC_PUBLIC" ]] && echo ' + public')"
}

create_release_dir() {
    TIMESTAMP=$(date +%Y%m%d-%H%M%S)
    REMOTE_RELEASE="$RELEASE_DIR/$TIMESTAMP"

    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would create release dir: $REMOTE_RELEASE" >&2
        echo "$REMOTE_RELEASE"
        return 0
    fi

    log "Creating release directory on $DEPLOY_HOST: $REMOTE_RELEASE" >&2
    ssh "$DEPLOY_HOST" "mkdir -p '$REMOTE_RELEASE'"
    echo "$REMOTE_RELEASE"
}

rsync_release() {
    local release_dir="$1"

    log "Rsyncing standalone bundle to $DEPLOY_HOST:$release_dir"

    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would rsync:"
        info "  $SRC_STANDALONE/ -> $release_dir/"
        info "  $SRC_STATIC/     -> $release_dir/static/"
        info "  $SRC_PUBLIC/           -> $release_dir/public/"
        return 0
    fi

    rsync -az --delete \
        "$SRC_STANDALONE/" \
        "$DEPLOY_HOST:$release_dir/"

    rsync -az --delete \
        "$SRC_STATIC/" \
        "$DEPLOY_HOST:$release_dir/static/"

    if [[ -d "$SRC_PUBLIC" ]]; then
        rsync -az --delete \
            "$SRC_PUBLIC/" \
            "$DEPLOY_HOST:$release_dir/public/"
    fi

    # The migrations travel with the release: AUTO_MIGRATE applies them from
    # here, and a hand-applied migration can be run from the release too.
    if [[ -d "$SRC_MIGRATIONS" ]]; then
        rsync -az --delete \
            "$SRC_MIGRATIONS/" \
            "$DEPLOY_HOST:$release_dir/migrations/"
    else
        warn "No migrations directory found ($SRC_MIGRATIONS) — AUTO_MIGRATE would have nothing to apply"
    fi

    ok "Rsync complete"
}

symlink_env_local() {
    local release_dir="$1"

    log "Symlinking $ENV_SOURCE into release..."

    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would symlink: $ENV_SOURCE -> $release_dir/.env.local"
        return 0
    fi

    ssh "$DEPLOY_HOST" "ln -sfn '$ENV_SOURCE' '$release_dir/.env.local'"
    ok "Environment symlinked"
}

get_previous_release() {
    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would find previous release"
        echo "previous-release-placeholder"
        return 0
    fi

    ssh "$DEPLOY_HOST" "
        if [[ -L '$CURRENT_SYMLINK' ]]; then
            readlink -f '$CURRENT_SYMLINK' | xargs basename
        else
            echo ''
        fi
    "
}

flip_current() {
    local release_dir="$1"
    local release_name=$(basename "$release_dir")

    log "Flipping $CURRENT_SYMLINK -> $release_name"

    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would flip current symlink to: $release_name"
        return 0
    fi

    ssh "$DEPLOY_HOST" "ln -sfn '$release_dir' '$CURRENT_SYMLINK'"
    ok "Current symlink updated"
}

restart_service() {
    log "Restarting systemd service: $SERVICE"

    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would run: systemctl restart $SERVICE (on $DEPLOY_HOST)"
        return 0
    fi

    local restart_cmd="systemctl restart $SERVICE"
    if ssh "$DEPLOY_HOST" "$restart_cmd" 2>/dev/null; then
        ok "Service restarted"
    else
        warn "systemctl restart failed, trying with sudo..."
        if ssh "$DEPLOY_HOST" "sudo $restart_cmd"; then
            ok "Service restarted (via sudo)"
        else
            err "Failed to restart $SERVICE (tried with and without sudo). The service owner may need to run: systemctl restart $SERVICE"
            return 1
        fi
    fi
}

poll_health() {
    local url="$1"
    local timeout="${2:-90}"
    local interval=3
    local elapsed=0

    log "Polling health endpoint: $url (timeout: ${timeout}s)"

    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would poll health endpoint up to ${timeout}s"
        return 0
    fi

    while [[ $elapsed -lt $timeout ]]; do
        if ssh "$DEPLOY_HOST" "curl -fsS '$url'" >/dev/null 2>&1; then
            ok "Health check passed"
            return 0
        fi
        sleep $interval
        elapsed=$((elapsed + interval))
        echo -n "."
    done
    echo
    err "Health check failed after ${timeout}s"
    return 1
}

get_service_state() {
    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would check service state"
        echo "active (dry-run)"
        return 0
    fi

    ssh "$DEPLOY_HOST" "systemctl is-active $SERVICE 2>/dev/null || echo 'inactive'"
}

prune_old_releases() {
    log "Pruning old releases (keeping $KEEP_RELEASES most recent)..."

    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would prune releases older than $KEEP_RELEASES most recent"
        return 0
    fi

    ssh "$DEPLOY_HOST" "
        cd '$RELEASE_DIR' && ls -1dt */ 2>/dev/null | tail -n +$((KEEP_RELEASES + 1)) | xargs -r rm -rf
    "
    ok "Old releases pruned"
}

do_rollback() {
    local previous_release="$1"

    if [[ -z "$previous_release" ]]; then
        err "No previous release to rollback to"
        exit 1
    fi

    log "Rolling back to: $previous_release"

    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would rollback to: $previous_release"
        return 0
    fi

    flip_current "$RELEASE_DIR/$previous_release"
    restart_service

    if poll_health "$HEALTH_URL" 60; then
        ok "Rollback to $previous_release done"
    else
        err "Rollback health check failed — manual intervention required"
        exit 1
    fi
}

main() {
    parse_args "$@"

    echo -e "${CYAN}=================================================${NC}"
    echo -e "${CYAN}  SADHAN DEPLOY${NC}"
    echo -e "${CYAN}=================================================${NC}"
    echo
    info "Host: $DEPLOY_HOST | Service: $SERVICE | Health: $HEALTH_URL | Keep: $KEEP_RELEASES"

    if [[ "$DRY_RUN" == true ]]; then
        warn "DRY RUN MODE — no changes will be made"
    fi
    echo

    if [[ "$DO_ROLLBACK" == true ]]; then
        log "Rollback requested"
        previous=$(get_previous_release)
        do_rollback "$previous"
        exit 0
    fi

    if [[ "$CHECK_SCHEMA" == true ]]; then
        required=$(read_required_schema_version)
        current=$(read_db_schema_version)
        if [ -n "$current" ]; then
            pending=$(pending_migration_files "$current" | tr '\n' ' ')
        else
            pending=$(pending_migration_files 0 | tr '\n' ' ')
        fi
        echo "required schema version: ${required:-unknown}"
        echo "database schema version: ${current:-unknown}"
        echo "pending migrations: ${pending:-none}"
        exit 0
    fi

    check_git_clean
    check_env_local_not_tracked
    schema_preflight

    if [[ -n "$BUNDLE_DIR" ]]; then
        prepare_bundle
    else
        build_standalone
    fi

    release_dir=$(create_release_dir)
    rsync_release "$release_dir"
    symlink_env_local "$release_dir"

    previous_release=$(get_previous_release)

    auto_migrate "$release_dir"

    flip_current "$release_dir"

    if ! restart_service; then
        err "Service restart failed"
        if [[ -n "$previous_release" ]]; then
            warn "Attempting rollback to $previous_release..."
            do_rollback "$previous_release"
        fi
        exit 1
    fi

    if ! poll_health "$HEALTH_URL" 90; then
        err "Health check failed — initiating rollback"
        if [[ -n "$previous_release" ]]; then
            do_rollback "$previous_release"
        else
            err "No previous release to rollback to"
        fi
        exit 1
    fi

    prune_old_releases

    active_state=$(get_service_state)
    release_name=$(basename "$release_dir")

    echo
    echo -e "${CYAN}=================================================${NC}"
    echo -e "${CYAN}  DEPLOY SUCCESS${NC}"
    echo -e "${CYAN}=================================================${NC}"
    echo
    ok "Release: $release_name"
    ok "Service state: $active_state"
    ok "Health: passing"
    echo
    info "Frontend deploys separately via Cloudflare Pages (git push to sdachary/sadhan)"
    info "  Root: frontend | Build: npm ci && npm run build | Output: dist"
}

main "$@"