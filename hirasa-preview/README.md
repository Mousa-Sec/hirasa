# Hirasa — local preview (v4)

Runs on your machine; the AI coach (Sentinel) uses your local Ollama.

## Run it
    cd hirasa-preview
    python3 -m http.server 5500
Open http://localhost:5500  (use the URL, not the file).

## Content status
- COMPLETE, written lessons you can learn from today:
  - NETWORKING (full track)
  - LINUX & THE SHELL (full track) — each lesson now has:
    Theory, a Commands & cheat-sheet tab, a hands-on Lab, and a Checkpoint quiz.
    Content is researched & citation-backed (FHS, MITRE ATT&CK, distro docs; 2026-accurate).
- Other tracks (Red/Blue/Cloud/AI/GRC) show an honest "not written yet" box
  until each is researched and written.

## Features
Onboarding + model setup (download/switch local models), Ask-Sentinel on every page,
Progress tracker with streaks + heatmap, Interview prep, Settings (theme/a11y/about).

## If the assistant or model download can't connect
Ollama is blocking the browser (CORS). Allow it:
    sudo systemctl stop ollama
    OLLAMA_ORIGINS='*' ollama serve
