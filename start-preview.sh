#!/usr/bin/env bash
# Serve Hirasa locally. Sentinel talks to your local Ollama.
cd "$(dirname "${BASH_SOURCE[0]}")"
echo "Hirasa running at http://localhost:5500  (Ctrl-C to stop)"
python3 -m http.server 5500
