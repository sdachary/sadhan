#!/usr/bin/env bash
set -euo pipefail

# ============================================================
# SADHAN - SMOKE TESTS
# ============================================================
# Validates API health, local endpoint, feed freshness.
# Usage: scripts/smoke.sh [--host HOST] [--nipio URL]
# Env:   DEPLOY_HOST=oradb NIP_IO_URL=http://sadhan.140.245.227.176.nip.io
# Exit:  non-zero if any check fails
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
NIP_IO_URL="${NIP_IO_URL:-http://sadhan.140.245.227.176.nip.io}"
LOCAL_HEALTH_URL="http://127.0.0.1:4002/api/health"
NIP_IO_HEALTH_URL="${NIP_IO_URL}/api/health"
JOBS_LISTINGS_URL="${NIP_IO_URL}/api/jobs/listings"

FAIL_COUNT=0

log() { echo -e "${BLUE}▸${NC} $*"; }
ok() { echo -e "${GREEN}PASS${NC} $*"; }
fail() { echo -e "${RED}FAIL${NC} $*"; ((FAIL_COUNT++)); }
warn() { echo -e "${YELLOW}⚠${NC} $*"; }
info() { echo -e "${CYAN}ℹ${NC} $*"; }

usage() {
    cat <<EOF
Usage: $0 [OPTIONS]

Options:
  --host HOST       SSH host alias (default: oradb)
  --nipio URL       nip.io base URL (default: http://sadhan.140.245.227.176.nip.io)
  -h, --help        Show this help

Environment overrides:
  DEPLOY_HOST       SSH host alias (default: oradb)
  NIP_IO_URL        nip.io base URL (default: http://sadhan.140.245.227.176.nip.io)

Checks performed:
  1. /api/health over nip.io URL -> 200 JSON with status ok
  2. :4002 local (via SSH) -> 200 JSON with status ok
  3. Feed freshness: GET /api/jobs/listings -> 200 (follows redirect if unauth)
  4. Prints scan round-trip command for post-Bite-4 verification

Exit code: 0 if all pass, non-zero if any fail
EOF
}

parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            --host) DEPLOY_HOST="$2"; shift 2 ;;
            --nipio) NIP_IO_URL="$2";
                NIP_IO_HEALTH_URL="${NIP_IO_URL}/api/health"
                JOBS_LISTINGS_URL="${NIP_IO_URL}/api/jobs/listings"
                shift 2 ;;
            -h|--help) usage; exit 0 ;;
            *) err "Unknown option: $1"; usage; exit 1 ;;
        esac
    done
}

check_nipio_health() {
    log "Checking nip.io health endpoint: $NIP_IO_HEALTH_URL"

    local response
    local http_code

    response=$(curl -fsS -w "\n%{http_code}" "$NIP_IO_HEALTH_URL" 2>/dev/null || true)
    http_code=$(echo "$response" | tail -1)
    local body=$(echo "$response" | head -n -1)

    if [[ "$http_code" == "200" ]]; then
        if echo "$body" | jq -e '.status == "ok"' >/dev/null 2>&1; then
            ok "nip.io /api/health -> 200 {status: ok}"
            return 0
        else
            fail "nip.io /api/health -> 200 but status not ok: $body"
            return 1
        fi
    else
        fail "nip.io /api/health -> HTTP $http_code"
        return 1
    fi
}

check_local_health() {
    log "Checking local health endpoint via SSH: $LOCAL_HEALTH_URL"

    local response
    local http_code

    response=$(ssh "$DEPLOY_HOST" "curl -fsS -w '\n%{http_code}' '$LOCAL_HEALTH_URL'" 2>/dev/null || true)
    http_code=$(echo "$response" | tail -1)
    local body=$(echo "$response" | head -n -1)

    if [[ "$http_code" == "200" ]]; then
        if echo "$body" | jq -e '.status == "ok"' >/dev/null 2>&1; then
            ok "Local :4002 /api/health -> 200 {status: ok}"
            return 0
        else
            fail "Local :4002 /api/health -> 200 but status not ok: $body"
            return 1
        fi
    else
        fail "Local :4002 /api/health -> HTTP $http_code"
        return 1
    fi
}

check_feed_freshness() {
    log "Checking feed freshness: $JOBS_LISTINGS_URL (follow redirects)"

    local response
    local http_code

    # Use -L to follow redirects (unauth may redirect to login)
    response=$(curl -fsSL -w "\n%{http_code}" "$JOBS_LISTINGS_URL" 2>/dev/null || true)
    http_code=$(echo "$response" | tail -1)
    local body=$(echo "$response" | head -n -1)

    if [[ "$http_code" == "200" ]]; then
        ok "GET /api/jobs/listings -> 200 (feed accessible)"
        return 0
    elif [[ "$http_code" == "302" ]] || [[ "$http_code" == "307" ]]; then
        ok "GET /api/jobs/listings -> $http_code (redirect, likely unauth — feed endpoint exists)"
        return 0
    else
        fail "GET /api/jobs/listings -> HTTP $http_code"
        return 1
    fi
}

print_scan_roundtrip_note() {
    echo
    info "================================================================"
    info "SCAN ROUND-TRIP (post-Bite-4)"
    info "================================================================"
    echo
    info "After Bite 4 deploys the BYOC scan engine to oradev, verify the"
    info "full scan->ingest round-trip with:"
    echo
    echo "  ssh oradev 'cd /opt/sadhan-engine && ./run-scan.sh --tenant=<tenant-id>'"
    echo
    info "This will:"
    info "  1. Run the scan engine against tracked portals"
    info "  2. POST results to \$SADHAN_API_URL/api/scan/results (oradev -> oradb)"
    info "  3. Verify job listings appear via GET /api/jobs/listings"
    echo
    info "The scan engine runs on oradev with its own systemd timer."
    info "Single-ingest rule: one scan per tenant per run (enforced by DB constraint)."
    echo
}

main() {
    parse_args "$@"

    echo -e "${CYAN}=================================================${NC}"
    echo -e "${CYAN}  SADHAN SMOKE TESTS${NC}"
    echo -e "${CYAN}=================================================${NC}"
    echo
    info "Deploy host: $DEPLOY_HOST"
    info "nip.io URL:  $NIP_IO_URL"
    echo

    # Check 1: nip.io health
    check_nipio_health || true

    # Check 2: local health via SSH
    check_local_health || true

    # Check 3: feed freshness
    check_feed_freshness || true

    # Print scan round-trip note
    print_scan_roundtrip_note

    # Summary
    echo -e "${CYAN}=================================================${NC}"
    if [[ $FAIL_COUNT -eq 0 ]]; then
        ok "ALL CHECKS PASSED"
        echo -e "${CYAN}=================================================${NC}"
        exit 0
    else
        fail "$FAIL_COUNT CHECK(S) FAILED"
        echo -e "${CYAN}=================================================${NC}"
        exit 1
    fi
}

main "$@"