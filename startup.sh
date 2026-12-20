#!/bin/sh
set -e
cd "$(dirname "$0")"

# Idempotent: if the preview is already healthy, do nothing.
if curl -sf -o /dev/null --max-time 1 http://127.0.0.1:8080/; then
  exit 0
fi

# On this Android/arm64 sandbox, `vite dev` crashes with SIGSEGV
# (esbuild native binary incompatibility). Instead, build once and
# serve the built output with a small static HTTP server on 0.0.0.0:8080.
node scripts/with-app-env.mjs node node_modules/vite/bin/vite.js build > odd-dev.log 2>&1

# Start the static server in the background, detached so startup.sh returns fast.
nohup node serve-static.mjs > odd-dev.log 2>&1 &

exit 0
