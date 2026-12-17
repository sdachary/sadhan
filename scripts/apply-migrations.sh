#!/usr/bin/env bash
# Apply pending DB migrations to the sadhan schema on oradb.
#
# The deploy pipeline ships code only — it never runs migrations (see
# docs/DEPLOYMENT.md). This script is the one deliberate step. Run it from a
# checkout of the repo:
#
#   scripts/apply-migrations.sh            # apply everything pending
#   scripts/apply-migrations.sh --check    # only report what is pending
#
# The laptop cannot reach oradb's public :22 (the OCI security list opens it
# to oradev only), so the DB hop goes through the oradev jump host. Both hosts
# are also on the tailnet; set JUMP_HOST= (empty) to connect straight to
# DB_HOST instead.
set -euo pipefail

JUMP_HOST="${JUMP_HOST:-oradev}"
DB_HOST="${DB_HOST:-140.245.227.176}"
DB_NAME="${DB_NAME:-postgres}"
MIGRATIONS_DIR="${MIGRATIONS_DIR:-db/migrations}"
MANIFEST="$MIGRATIONS_DIR/version.json"

CHECK_ONLY=false
if [ "${1:-}" = "--check" ]; then
    CHECK_ONLY=true
fi

log() { echo "[migrations] $*"; }
err() { echo "[migrations] ERROR: $*" >&2; }

required_version() {
    grep -o '"schemaVersion"[[:space:]]*:[[:space:]]*[0-9]\+' "$MANIFEST" | head -1 | grep -o '[0-9]\+' || true
}

# psql on oradb, reached through the jump host. The SQL arrives on stdin, so
# no quoting survives two hops.
remote_psql() {
    local extra="${1:-}"
    local cmd="sudo -n -u postgres psql -d $DB_NAME -v ON_ERROR_STOP=1 $extra -f -"
    if [ -n "$JUMP_HOST" ]; then
        ssh "$JUMP_HOST" "ssh ubuntu@$DB_HOST '$cmd'"
    else
        ssh "ubuntu@$DB_HOST" "$cmd"
    fi
}

current_version() {
    local exists out
    exists=$(printf '%s\n' "select to_regclass('sadhan.schema_meta') is not null;" | remote_psql "-tA" 2>/dev/null || echo "")
    if [ "$exists" != "t" ]; then
        echo 0
        return
    fi
    out=$(printf '%s\n' "select value from sadhan.schema_meta where key='schema_version';" | remote_psql "-tA" 2>/dev/null || echo "")
    echo "${out:-0}"
}

pending_files() {
    local current="$1" f n
    for f in "$MIGRATIONS_DIR"/*.sql; do
        [ -e "$f" ] || continue
        n=$(basename "$f" | cut -d- -f1)
        case "$n" in ''|*[!0-9]*) continue ;; esac
        if [ "$n" -gt "$current" ]; then
            echo "$f"
        fi
    done
    return 0
}

[ -f "$MANIFEST" ] || { err "missing $MANIFEST"; exit 1; }
required=$(required_version)
[ -n "$required" ] || { err "no schemaVersion in $MANIFEST"; exit 1; }

current=$(current_version)
log "database schema version: $current (this build requires $required)"

pending=$(pending_files "$current")
if [ -z "$pending" ]; then
    log "nothing pending — the database is on version $current"
    exit 0
fi

count=$(printf '%s\n' "$pending" | wc -l | tr -d ' ')
log "$count migration(s) pending: $(printf '%s ' $pending)"

if [ "$CHECK_ONLY" = true ]; then
    err "database is behind the required schema version ($current < $required)"
    exit 1
fi

for f in $pending; do
    name=$(basename "$f")
    expected=$(echo "$name" | cut -d- -f1)
    log "applying $name"
    remote_psql "--single-transaction" < "$f"
    stamped=$(current_version)
    if [ "$stamped" != "$expected" ]; then
        err "$name did not stamp schema_version=$expected (database reports $stamped)"
        err "every migration must end with the version stamp — see db/migrations/001-bootstrap-schema-meta.sql"
        exit 1
    fi
done

log "reloading the PostgREST schema cache"
printf '%s\n' "NOTIFY pgrst, 'reload schema';" | remote_psql "-tA" >/dev/null

final=$(current_version)
log "database schema version: $final"
if [ "$final" -lt "$required" ]; then
    err "still behind the required version ($final < $required)"
    exit 1
fi
log "done — the database is on version $final, this build requires $required"
