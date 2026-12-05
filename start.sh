#!/usr/bin/env bash
# Devzard — one-click starter (opencode in background)
# chmod +x start.sh && ./start.sh
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"
echo ""
echo "=========================================="
echo " DEVZARD — Talent x Opportunity"
echo " Starting opencode + web..."
echo "=========================================="
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js not found. Install Node 20+ https://nodejs.org"
  exit 1
fi

if [ ! -f "web/node_modules/next/dist/bin/next" ]; then
  echo "[1/3] Installing web dependencies..."
  npm --prefix web install
fi

echo "[2/3] Starting opencode in background..."
# opencode runs as background daemon, logs to .opencode.log
nohup npx -y opencode > .opencode.log 2>&1 & echo $! > .opencode.pid
echo "  -> opencode pid $(cat .opencode.pid) (log: .opencode.log)"

echo "[3/3] Starting Devzard web on http://localhost:3000"
echo "  -> Press Ctrl+C to stop"
echo "  -> Web: http://localhost:3000"
echo ""

cleanup() {
  echo ""
  echo "Stopping opencode..."
  [ -f .opencode.pid ] && kill "$(cat .opencode.pid)" 2>/dev/null; rm -f .opencode.pid
  exit 0
}
trap cleanup INT TERM

npm --prefix web run dev -- -H 127.0.0.1 -p 3000

cleanup
