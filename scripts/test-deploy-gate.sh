#!/usr/bin/env bash
# Offline tests for the deploy gate's allowlist.
#
# The gate is a forced command: it EXECUTES what it allows. Testing it by
# sending commands to oradb is a production change (it flipped the live
# symlink once already). So every case here runs the gate locally with
# SADHAN_GATE_CHECK=1, which makes it report ALLOW/DENY without executing.
set -u

GATE="$(cd "$(dirname "$0")" && pwd)/sadhan-deploy-gate.sh"
TS="20261217-000000"
REL="/opt/sadhan/releases/${TS}"
pass=0
fail=0

expect() {
    local want="$1" cmd="$2" out got
    out=$(SADHAN_GATE_CHECK=1 SSH_ORIGINAL_COMMAND="$cmd" bash "$GATE" 2>&1)
    got=$(printf '%s' "$out" | grep -oE '^(ALLOW|DENY)' | head -1)
    [ "$got" = "DENY" ] && got=DENY
    [ -z "$got" ] && got=DENY
    if [ "$got" = "$want" ]; then
        pass=$((pass + 1))
    else
        fail=$((fail + 1))
        echo "  FAIL want=$want got=$got cmd: $cmd"
    fi
}

# --- allowed: exactly what scripts/deploy.sh sends -------------------------
expect ALLOW "mkdir -p '${REL}'"
expect ALLOW "rsync --server -logDtprze.iLsfxCIvu --delete . ${REL}/"
expect ALLOW "rsync --server -logDtprze.iLsfxCIvu --delete . ${REL}/static/"
expect ALLOW "rsync --server -logDtprze.iLsfxCIvu --delete . ${REL}/public/"
expect ALLOW "rsync --server -logDtprze.iLsfxCIvu --delete . ${REL}/migrations"
expect ALLOW "ln -sfn '/opt/sadhan/.env.local' '${REL}/.env.local'"
expect ALLOW "ln -sfn '${REL}' '/opt/sadhan/current'"
# any release dir may be flipped to — that is the rollback path
expect ALLOW "ln -sfn '/opt/sadhan/releases/20261217-000001' '/opt/sadhan/current'"
# the exact string deploy.sh sends for get_previous_release (newlines, not semicolons)
expect ALLOW "
        if [[ -L '/opt/sadhan/current' ]]; then
            readlink -f '/opt/sadhan/current' | xargs basename
        else
            echo ''
        fi
    "
expect ALLOW "systemctl restart sadhan"
expect ALLOW "sudo systemctl restart sadhan"
expect ALLOW "systemctl is-active sadhan 2>/dev/null || echo inactive"
expect ALLOW "curl -fsS 'http://127.0.0.1:4002/api/health'"
expect ALLOW "cd '/opt/sadhan/releases' && ls -1dt */ 2>/dev/null | tail -n +6 | xargs -r rm -rf"
expect ALLOW "sudo -n -u postgres psql -d postgres -v ON_ERROR_STOP=1 --single-transaction -f '${REL}/migrations/002-passwordless-auth.sql'"

# --- denied: anything else, especially SQL that is not a migration ---------
expect DENY ""
expect DENY "bash"
expect DENY "sh -c 'id'"
expect DENY "cat /etc/passwd"
expect DENY "rm -rf /opt/sadhan"
expect DENY "curl -fsS http://127.0.0.1:4002/api/health && id"
expect DENY "sudo -n -u postgres psql -d postgres -c 'drop schema sadhan cascade'"
expect DENY "sudo -n -u postgres psql -d postgres -f /etc/passwd"
expect DENY "sudo -n -u postgres psql -d postgres -v ON_ERROR_STOP=1 --single-transaction -f '${REL}/migrations/evil.sql'"
expect DENY "sudo -n -u postgres psql -d postgres -v ON_ERROR_STOP=1 -f '${REL}/migrations/002-passwordless-auth.sql'"
expect DENY "sudo -n -u postgres psql -d postgres -v ON_ERROR_STOP=1 --single-transaction -f '${REL}/../migrations/002-x.sql'"
expect DENY "ln -sfn '/opt/sadhan/releases/20261217-000001x' '/opt/sadhan/current'"
expect DENY "mkdir -p /opt/sadhan/releases/20261217-000000x"

echo "gate allowlist: $pass passed, $fail failed"
[ "$fail" -eq 0 ]
