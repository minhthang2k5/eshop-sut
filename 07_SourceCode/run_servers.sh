#!/bin/bash
# Khởi động backend + 2 frontend. Chạy từ bất kỳ đâu: bash 07_SourceCode/run_servers.sh
ROOT="$(cd "$(dirname "$0")" && pwd)"
killall node 2>/dev/null
(cd "$ROOT/backend" && node server.js) &
(cd "$ROOT/frontend-web" && npm run dev) &
(cd "$ROOT/frontend-admin" && npm run dev) &
wait
