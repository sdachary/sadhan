#!/usr/bin/env bash
set -euo pipefail

# ============================================================
# SADHAN - HEALTH-GATED REPRODUCIBLE DEPLOY
# ============================================================
# Builds locally, rsyncs to oradb, health-gated flip, auto-rollback.
# Usage: scripts/deploy.sh [--dry-run] [--rollback] [--keep N]
# Env:   DEPLOY_HOST=oradb SERVICE=sadhan HEALTH_URL=http://127.0.0.1:4002/api/health
# ============================================================

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# Defaults
DEPLOY_HOST="${DEPLOY_HOST:-oradb}"
SERVICE="${SERVICE:-sadhan}"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:4002/api/health}"
KEEP_RELEASES="${KEEP_RELEASES:-5}"
DRY_RUN=false
DO_ROLLBACK=false
RELEASE_DIR="/opt/sadhan/releases"
CURRENT_SYMLINK="/opt/sadhan/current"
ENV_SOURCE="/opt/sadhan/.env.local"

log() { echo -e "${BLUE}▸${NC} $*"; }
ok() { echo -e "${GREEN}✓${NC} $*"; }
warn() { echo -e "${YELLOW}⚠${NC} $*"; }
err() { echo -e "${RED}✗${NC} $*" >&2; }
info() { echo -e "${CYAN}ℹ${NC} $*"; }

usage() {
    cat <<EOF
Usage: $0 [OPTIONS]

Options:
  --dry-run        Print plan only, do not execute
  --rollback       Rollback to previous release (exits after rollback)
  --keep N         Keep N most recent releases (default: 5)
  -h, --help       Show this help

Environment overrides:
  DEPLOY_HOST      SSH host alias (default: oradb)
  SERVICE          systemd service name (default: sadhan)
  HEALTH_URL       Health endpoint to poll (default: http://127.0.0.1:4002/api/health)
  KEEP_RELEASES    Number of releases to keep (default: 5)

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

build_standalone() {
    log "Building standalone bundle (npm ci && npm run build)..."
    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would run: npm ci && npm run build"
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

create_release_dir() {
    TIMESTAMP=$(date +%Y%m%d-%H%M%S)
    REMOTE_RELEASE="$RELEASE_DIR/$TIMESTAMP"

    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would create release dir: $REMOTE_RELEASE"
        echo "$REMOTE_RELEASE"
        return 0
    fi

    log "Creating release directory on $DEPLOY_HOST: $REMOTE_RELEASE"
    ssh "$DEPLOY_HOST" "mkdir -p '$REMOTE_RELEASE'"
    echo "$REMOTE_RELEASE"
}

rsync_release() {
    local release_dir="$1"

    log "Rsyncing standalone bundle to $DEPLOY_HOST:$release_dir"

    if [[ "$DRY_RUN" == true ]]; then
        info "[dry-run] Would rsync:"
        info "  .next/standalone/ -> $release_dir/"
        info "  .next/static/     -> $release_dir/static/"
        info "  public/           -> $release_dir/public/"
        return 0
    fi

    rsync -az --delete \
        .next/standalone/ \
        "$DEPLOY_HOST:$release_dir/"

    rsync -az --delete \
        .next/static/ \
        "$DEPLOY_HOST:$release_dir/static/"

    if [[ -d "public" ]]; then
        rsync -az --delete \
            public/ \
            "$DEPLOY_HOST:$release_dir/public/"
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
            err "Failed to restart $SERVICE (tried with and without sudo)"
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
        ok "Rollback to $previous_release completed successfully"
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

    # Rollback-only mode
    if [[ "$DO_ROLLBACK" == true ]]; then
        log "Rollback requested"
        previous=$(get_previous_release)
        do_rollback "$previous"
        exit 0
    fi

    # Pre-flight checks
    check_git_clean
    check_env_local_not_tracked

    # Build
    build_standalone

    # Deploy
    release_dir=$(create_release_dir)
    rsync_release "$release_dir"
    symlink_env_local "$release_dir"

    # Get previous release for potential rollback
    previous_release=$(get_previous_release)

    # Flip and restart
    flip_current "$release_dir"

    if ! restart_service; then
        err "Service restart failed"
        if [[ -n "$previous_release" ]]; then
            warn "Attempting rollback to $previous_release..."
            do_rollback "$previous_release"
        fi
        exit 1
    fi

    # Health gate
    if ! poll_health "$HEALTH_URL" 90; then
        err "Health check failed — initiating rollback"
        if [[ -n "$previous_release" ]]; then
            do_rollback "$previous_release"
        else
            err "No previous release to rollback to"
        fi
        exit 1
    fi

    # Success — prune old releases
    prune_old_releases

    # Final status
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