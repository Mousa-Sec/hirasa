# Security policy

Hirasa is a security-learning platform, so it should be secure itself. Thank you for
helping keep it that way.

## Reporting a vulnerability

**Please report vulnerabilities privately, not in a public issue.**

Use GitHub's private reporting: open the **Security** tab of this repository and choose
**Report a vulnerability**. Please include:

- what you found and where (file, line, or feature);
- steps to reproduce, or a proof of concept;
- the impact as you understand it.

You can expect an acknowledgement within a week. Once a fix is ready, you'll be credited
in the release notes unless you'd prefer not to be.

## Supported versions

Only the latest version on the `master` branch receives security fixes.

## How Hirasa is designed to be safe

Hirasa runs entirely on the learner's own computer. There are no accounts, no telemetry
and no cloud services.

**The local server (`server.py`)**
- listens on `127.0.0.1` only, so other devices on the network can't connect;
- answers only to `Host: localhost`, `127.0.0.1` or `0.0.0.0` on its own port, which blocks
  DNS-rebinding attacks from malicious websites;
- accepts writes only with a same-origin `Origin` header and a JSON content type, and never
  sends CORS headers, so other websites can't read or change a learner's progress;
- never serves dotfiles (such as `.git`) or directory listings;
- limits request size, validates saved data against an allow-list of keys, writes
  atomically, keeps the previous save as a backup, and stores files with owner-only
  permissions (`~/.hirasa`, mode `700`; `progress.json`, mode `600`).

**The app**
- escapes all lesson text and user input before displaying it;
- validates imported backup files before using them;
- talks to Ollama only on `localhost:11434`; Sentinel's model runs on the learner's machine.

## In scope

The Hirasa app, `server.py`, and the launch scripts in this repository.

## Out of scope

- Vulnerabilities in Ollama, Python, or the learner's browser (please report those upstream).
- Attacks that require an attacker who already controls the learner's computer or user
  account.
- External tools and websites linked from the Tools page.
