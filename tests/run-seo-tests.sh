#!/usr/bin/env bash
# Builds the site once, then runs tests/seo.test.mjs twice:
#   1. "coming soon" mode (NUXT_PUBLIC_SALES_OPEN=false), what is live now
#   2. "launched" mode     (NUXT_PUBLIC_SALES_OPEN=true),  what goes live when you announce
# Usage: bash tests/run-seo-tests.sh        (SKIP_BUILD=1 to reuse an existing .output)
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -z "${SKIP_BUILD:-}" ]; then
  echo "▶ Building…"
  npx nuxt build > /tmp/paper-museum-seo-build.log 2>&1 || { tail -30 /tmp/paper-museum-seo-build.log; exit 1; }
fi

pids=()
cleanup() { for p in "${pids[@]:-}"; do kill "$p" 2>/dev/null || true; done; }
trap cleanup EXIT

start() { # port salesOpen
  NUXT_PUBLIC_SITE_URL=https://papermuseum.in NUXT_PUBLIC_SALES_OPEN="$2" PORT="$1" NITRO_PORT="$1" \
    node .output/server/index.mjs > /dev/null 2>&1 &
  pids+=($!)
  for _ in $(seq 1 50); do curl -s -o /dev/null "http://localhost:$1/robots.txt" && return 0; sleep 0.2; done
  echo "server on $1 did not start"; exit 1
}

start 4310 false
start 4311 true

status=0
echo; echo "▶ Coming-soon mode (now)"
BASE_URL=http://localhost:4310 EXPECT_SALES_OPEN=false node --test tests/seo.test.mjs || status=1
echo; echo "▶ Launched mode (after you announce)"
BASE_URL=http://localhost:4311 EXPECT_SALES_OPEN=true node --test tests/seo.test.mjs || status=1
exit $status
