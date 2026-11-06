#!/usr/bin/env bash
# Hirasa launcher. Runs Hirasa in the background and opens it in your browser.
# Progress is saved to ~/.hirasa/progress.json, so it's there at any address, in any browser.
#
#   ./start-hirasa.sh            start (or reopen if already running)
#   ./start-hirasa.sh stop       stop Hirasa
#   ./start-hirasa.sh status     is it running? where is my progress?
#   ./start-hirasa.sh restart    stop, then start
#
#   HIRASA_PORT=5500 ./start-hirasa.sh   use another port (only if 5400 is taken)

set -u
cd "$(dirname "${BASH_SOURCE[0]}")"
PORT="${HIRASA_PORT:-5400}"
URL="http://localhost:${PORT}/"
DATA_DIR="${HIRASA_DATA_DIR:-$HOME/.hirasa}"
PID_FILE="$DATA_DIR/server-${PORT}.pid"
LOG_FILE="$DATA_DIR/server.log"
mkdir -p "$DATA_DIR" && chmod 700 "$DATA_DIR" 2>/dev/null

command -v python3 >/dev/null 2>&1 || { echo "Python 3 is required. Install it, then run this script again."; exit 1; }

open_browser() {
  if command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL" >/dev/null 2>&1 &
  elif command -v open >/dev/null 2>&1; then open "$URL"
  else echo "Open this address in your browser: $URL"; fi
}

# healthy | busy | free   (busy = something holds the port but isn't a working Hirasa)
port_state() {
  python3 - "$PORT" << 'PY'
import sys, socket, json, urllib.request
port = int(sys.argv[1])
s = socket.socket(); s.settimeout(0.5)
if s.connect_ex(("127.0.0.1", port)) != 0:
    print("free"); sys.exit()
s.close()
try:
    with urllib.request.urlopen(f"http://localhost:{port}/api/health", timeout=2) as r:
        print("healthy" if json.load(r).get("app") == "hirasa" else "busy")
except Exception:
    print("busy")
PY
}

# Hirasa servers for this port that we own: our recorded PID, plus older ways of
# running Hirasa (python3 -m http.server PORT) that may be paused with Ctrl+Z.
stale_pids() {
  { [ -f "$PID_FILE" ] && cat "$PID_FILE"
    pgrep -u "$(id -u)" -f "server\.py --port ${PORT}( |$)"
    pgrep -u "$(id -u)" -f "http\.server ${PORT}( |$)"
  } 2>/dev/null | sort -u | while read -r pid; do
    [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null && echo "$pid"
  done
}

stop_server() {
  local pids; pids="$(stale_pids)"
  if [ -z "$pids" ]; then rm -f "$PID_FILE"; return 1; fi
  for pid in $pids; do kill -CONT "$pid" 2>/dev/null; kill "$pid" 2>/dev/null; done
  sleep 0.7
  for pid in $pids; do kill -0 "$pid" 2>/dev/null && kill -9 "$pid" 2>/dev/null; done
  rm -f "$PID_FILE"; sleep 0.3
  return 0
}

start_server() {
  case "$(port_state)" in
    healthy) echo "Hirasa is already running. Opening $URL"; open_browser; return 0 ;;
    busy)
      if stop_server; then echo "Cleared an old Hirasa server that was stuck on port $PORT."; fi
      if [ "$(port_state)" != "free" ]; then
        echo "Port $PORT is being used by another program."
        echo "Close it, or run Hirasa on another port:  HIRASA_PORT=5500 ./start-hirasa.sh"
        return 1
      fi ;;
  esac
  HIRASA_QUIET=1 nohup python3 server.py --port "$PORT" --data-dir "$DATA_DIR" >> "$LOG_FILE" 2>&1 &
  echo $! > "$PID_FILE"; disown 2>/dev/null
  for _ in $(seq 1 30); do
    [ "$(port_state)" = "healthy" ] && break; sleep 0.2
  done
  if [ "$(port_state)" != "healthy" ]; then
    echo "Hirasa didn't start. Last lines of $LOG_FILE:"; tail -n 5 "$LOG_FILE"; return 1
  fi
  echo "Hirasa is running at $URL"
  echo "Progress is saved to ${DATA_DIR/#$HOME/~}/progress.json"
  echo "It keeps running in the background. Stop it with:  ./start-hirasa.sh stop"
  open_browser
}

case "${1:-start}" in
  start)   start_server ;;
  stop)    if stop_server; then echo "Hirasa stopped."; else echo "Hirasa isn't running."; fi ;;
  restart) stop_server >/dev/null; start_server ;;
  status)
    if [ "$(port_state)" = "healthy" ]; then
      echo "Hirasa is running at $URL"; echo "Progress file: ${DATA_DIR/#$HOME/~}/progress.json"
    else echo "Hirasa isn't running. Start it with: ./start-hirasa.sh"; fi ;;
  *) echo "Usage: ./start-hirasa.sh [start|stop|status|restart]"; exit 1 ;;
esac
