#!/usr/bin/env bash
# Serve the Hirasa preview locally. The assistant talks to your existing Ollama.
set -e
PORT=5500
cd "$(dirname "${BASH_SOURCE[0]}")"
echo "▶ Hirasa preview at  http://localhost:${PORT}"
echo "  (Ollama must be running — it usually starts on its own.)"
echo "  Ctrl-C to stop."
python3 -m http.server "$PORT"
