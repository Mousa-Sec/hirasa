<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-wordmark-dark.svg">
    <img src="assets/logo-wordmark-light.svg" alt="Hirasa · حراسة" width="340">
  </picture>
</p>

# Hirasa · حِراسة

**A free, local-first blue-team learning platform.** Learn defensive security from the
fundamentals to SOC and DFIR work, with an AI coach (Sentinel) that runs on your own
machine through Ollama. No accounts, no tracking: your progress
stays on your computer.

## Screenshots

| | |
|---|---|
| ![Home: your paths, streak and rank](assets/screenshots/home.png) | ![A lesson with the Next and Mark complete bar beside Ask Sentinel](assets/screenshots/lesson.png) |
| **Home:** your paths, streak, XP and chess rank | **Lessons:** theory, commands, lab and checkpoint, with Sentinel one click away |
| ![The Blue Team learning path roadmap](assets/screenshots/roadmap.png) | ![Analyst profile with the chess promotion path and training log](assets/screenshots/profile.png) |
| **Paths:** a step-by-step roadmap, from foundations to applied work | **Profile:** promotions from Pawn to Queen, streaks and a training log |

## What's inside
| Path | Lessons | Covers |
|---|---|---|
| Networking | 9 | switches, routers, subnets, ports, NAT, firewalls, packet capture, DNS/DHCP/ARP |
| Linux & the shell | 6 | filesystem, shell, grep/find, permissions & sudo, systemd, logs & anti-forensics |
| Web & the internet | 6 | HTTP, cookies & JWTs, TLS (RFC 9846), DNS abuse, OWASP Top 10:2025, access logs |
| Blue Team: SOC & DFIR | 10 | SOC triage, NIST 800-61r3, Windows events, Sysmon, auditd, SIEM (SPL/Kusto), Sigma, Wireshark, phishing, forensics |

Every lesson: **Theory → Commands & cheat-sheet → hands-on Lab → Checkpoint quiz**,
with a Next button and a Mark-complete checkbox beside the Ask Sentinel button.

Also: role finder onboarding, local model setup (download/switch Ollama models),
progress profile with XP, streaks, a training heatmap and **chess ranks** (start as a Pawn, earn promotions to Knight, Bishop, Rook and Queen), a daily challenge,
34 interview questions with model answers, a mock interview with Sentinel feedback,
a curated blue-team tools page, light/dark themes and accessibility settings.

## Run it
**Linux / macOS**
```bash
cd hirasa
./start-hirasa.sh            # start (or reopen if it's already running)
./start-hirasa.sh stop       # stop
./start-hirasa.sh status     # is it running? where's my progress?
```
**Windows:** double-click `start-hirasa.bat` and keep its window open while you learn.

Hirasa opens at **http://localhost:5400** and runs in the background, so you can close
the terminal. It needs only Python 3, nothing to install.

**Your progress is saved to a file on your computer:** `~/.hirasa/progress.json`
(`%APPDATA%\Hirasa\progress.json` on Windows). It doesn't matter which address or
browser you use, or whether the browser clears its data. Back it up like any file, or use
**Settings → Export progress** to move it to another computer.

The local server (`server.py`, standard library only) listens on your computer only,
refuses requests from other websites, and validates everything it saves.

### Sentinel (optional but recommended)
Install [Ollama](https://ollama.com), then pick a model inside Hirasa (it recommends one
for your RAM and can download it for you). If the browser can't reach Ollama:
```bash
sudo systemctl stop ollama
OLLAMA_ORIGINS='http://localhost:5400' ollama serve
```
Every lesson works without Sentinel; only the chat and mock-interview feedback need it.

## Project layout
```
index.html          app shell (nav, footer)
css/styles.css      design system (dark/light, accessibility)
js/app.js           router, views, progress, quizzes
js/data.js          paths, interview bank, tools, sources
js/sentinel.js      Ollama client (models, pull, chat)
js/assistant.js     Ask Sentinel chat panel
lessons/*.js        lesson content (markdown in JSON)
simulator.html      interactive network simulator
server.py           local server: serves the app, saves progress to ~/.hirasa
start-hirasa.sh     launcher (start/stop/status); start-hirasa.bat for Windows
assets/             logo files (wordmark, icon, favicon)
fonts/              Reem Kufi typeface for the wordmark (SIL OFL 1.1)
```

## Content & sources
Lessons are written for Hirasa and grounded in public standards (NIST, OWASP, IETF RFCs,
MITRE ATT&CK) and vendor documentation. No content from paid courses or proprietary
training platforms is used. See [CREDITS.md](CREDITS.md).

## Licence
Hirasa is open source under the **[Apache License 2.0](LICENSE)**. You're free to use,
study, modify and share it. If you redistribute it, modified or not, you must keep the
copyright notice and the [NOTICE](NOTICE) file, and state what you changed.

## The Hirasa name
The code is open; the identity is not. **"Hirasa", the Hirasa logo and the "Sentinel"
coach name are not covered by the licence** (Apache 2.0, Section 6). Forks and modified
versions are welcome but must use a different name and must not suggest they are the
original Hirasa or were made by its author.

## Security
Found a vulnerability? Please report it privately; see [SECURITY.md](SECURITY.md).

## Author
Created by **Mousa Abu Aitah** ([@Mousa-Sec](https://github.com/Mousa-Sec)) · © 2026
