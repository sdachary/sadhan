#!/usr/bin/env bash
# sadhan-deploy-gate.sh — ssh forced-command wrapper for the GH Actions deploy key.
# Restricts the CI-held key to exactly what scripts/deploy.sh sends to oradb.
#
# Install on oradb (root):
#   install -m 0755 scripts/sadhan-deploy-gate.sh /usr/local/bin/sadhan-deploy-gate.sh
# Then append an authorized_keys line for ubuntu:
#   command="/usr/local/bin/sadhan-deploy-gate.sh",restrict <CI_PUBKEY> gh-actions-sadhan-deploy
# (restrict = no tty / no agent / no port-forward / no X11; forced command = no shell).
#
# The gate normalizes the incoming command (strip single-quotes, collapse
# whitespace, trim) and requires an anchored full-string match. A non-matching
# command is rejected — including command-substitution and redirect exfil
# attempts, since those don't match any anchored rule.
set -u
CMD="${SSH_ORIGINAL_COMMAND:-}"
[ -n "$CMD" ] || { echo "sadhan deploy gate: interactive shell denied (forced-command key)" >&2; exit 1; }

# normalize: strip single quotes (deploy.sh quotes every arg), collapse whitespace
N="$(printf '%s' "$CMD" | tr -d "'" | tr -s ' \n\r\t' ' ' | sed 's/^ //; s/ $//')"

# empties because tr -d removed the quotes
[ -n "$N" ] || { echo "sadhan deploy gate: empty normalized command" >&2; exit 1; }

# R1  mkdir -p '/opt/sadhan/releases/<ts>'
# R2  rsync --server -<flags> . /opt/sadhan/releases/<ts>[/]=> allow any ts path directly
# R3  ln -sfn '/opt/sadhan/.env.local' '<release>/.env.local'
# R4  ln -sfn '<release>' '/opt/sadhan/current'
# R5  if [[ -L /opt/sadhan/current ]]; then readlink -f current | xargs basename; else echo ''; fi
# R6  systemctl restart sadhan   (optionally via sudo)
# R7  systemctl is-active sadhan 2>/dev/null || echo inactive
# R8  curl -fsS 'http://127.0.0.1:4002/api/health'
# R9  cd '/opt/sadhan/releases' && ls -1dt */ 2>/dev/null | tail -n +N | xargs -r rm -rf  (prune)
# R10 rsync --server -<flags> . /opt/sadhan/releases/<ts>/migrations
# R11 sudo -n -u postgres psql -d postgres ... -f /opt/sadhan/releases/<ts>/migrations/<file>.sql
#     (AUTO_MIGRATE only: the SQL is the merged repo's own migration file)
TS='[0-9]{8}-[0-9]{6}'
ALLOW=0

grep -qxE "mkdir -p /opt/sadhan/releases/${TS}"      <<< "$N" && ALLOW=1
RSYNC_RULE='rsync --server -[A-Za-z.]+ --delete . /opt/sadhan/releases/'"${TS}"'(/static|/public|/migrations)?/?$'
grep -qxE "$RSYNC_RULE" <<< "$N" && ALLOW=1
grep -qxE "ln -sfn /opt/sadhan/.env.local /opt/sadhan/releases/${TS}/.env.local" <<< "$N" && ALLOW=1
grep -qxE "ln -sfn /opt/sadhan/releases/${TS} /opt/sadhan/current" <<< "$N" && ALLOW=1
grep -qxE 'if \[\[ -L /opt/sadhan/current \]\]; then readlink -f /opt/sadhan/current \| xargs basename else echo fi' <<< "$N" && ALLOW=1
grep -qxE 'systemctl restart sadhan' <<< "$N" && ALLOW=1
grep -qxE 'sudo systemctl restart sadhan' <<< "$N" && ALLOW=1
grep -qxE 'systemctl is-active sadhan 2>/dev/null \|\| echo inactive' <<< "$N" && ALLOW=1
grep -qxE 'curl -fsS http://127.0.0.1:4002/api/health' <<< "$N" && ALLOW=1
# migrations: apply one numbered migration file from this release
PSQL_RULE='sudo -n -u postgres psql -d postgres -v ON_ERROR_STOP=1 --single-transaction -f /opt/sadhan/releases/'"${TS}"'/migrations/[0-9]{3}-[a-z0-9-]+\.sql'
grep -qxE "$PSQL_RULE" <<< "$N" && ALLOW=1
# prune: allow any tail -n +N (N = keep+1)
if grep -qE "^cd /opt/sadhan/releases && ls -1dt \*/ 2>/dev/null \| tail -n \+[0-9]+ \| xargs -r rm -rf$" <<< "$N"; then ALLOW=1; fi

if [ "$ALLOW" != 1 ]; then
  echo "sadhan deploy gate: command not in allowlist => DENIED" >&2
  printf '  normalized: %s\n' "$N" >&2
  exit 1
fi

# Offline check mode for scripts/test-deploy-gate.sh: report the decision
# without executing anything. The SSH client cannot set this variable.
if [ "${SADHAN_GATE_CHECK:-}" = "1" ]; then
  echo "ALLOW"
  exit 0
fi

exec bash -c "$CMD"