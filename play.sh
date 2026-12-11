#!/usr/bin/env bash
# Hockey Simulator launcher (Linux / macOS)
# Usage: ./play.sh            (or PORT=8081 ./play.sh)
cd "$(dirname "$0")" || exit 1
PORT="${PORT:-8080}"
export PORT

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "Node.js was not found."
  echo "Install Node.js LTS from https://nodejs.org (or your package manager,"
  echo "e.g. 'brew install node' / 'sudo apt install nodejs'), then run ./play.sh again."
  echo ""
  exit 1
fi

node scripts/game_server.mjs &
SERVER_PID=$!
trap 'kill $SERVER_PID 2>/dev/null' INT TERM EXIT

sleep 1.5
URL="http://localhost:${PORT}/?play=1"
if ! kill -0 "$SERVER_PID" 2>/dev/null; then
  echo "The server failed to start (see messages above)."
  exit 1
fi
if command -v open >/dev/null 2>&1 && [ "$(uname)" = "Darwin" ]; then
  open "$URL"
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL" >/dev/null 2>&1 &
else
  echo "Open $URL in your browser."
fi

wait "$SERVER_PID"
