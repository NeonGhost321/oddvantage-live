#!/bin/sh
set -e
cd "$(dirname "$0")"
if curl -sf -o /dev/null --max-time 1 http://127.0.0.1:8080/; then
  exit 0
fi
# Prefer the npm script (env wrapper + vite). Where /usr/bin/env is missing
# (this Android sandbox), the vite bin shebang cannot exec, so invoke the
# same wrapper and vite entry through node explicitly.
PAGES_BASE=/ node scripts/build-pages.mjs > odd-dev.log 2>&1
nohup node serve-static.mjs > odd-dev.log 2>&1 &
exit 0
