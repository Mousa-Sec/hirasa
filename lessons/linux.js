Object.assign(window.LESSONS, {
 "lx-1": {
  "theory": "## Linux is a file-oriented system\nIn Linux, almost everything is represented as a file in a single tree that starts at `/` (the \"root\"). Your configuration, your hardware devices, even the state of running processes — all exposed as files you can read. Learn the map of that tree and you can find anything.\n\nThe layout is described by the **Filesystem Hierarchy Standard (FHS)**. The current version is FHS 3.0 (2015); in November 2025 stewardship moved to freedesktop.org. It's a *trailing* standard — it documents common practice, so real distros deviate slightly.\n\n## The directories that matter for security\n- `/etc` — system-wide **configuration** (text files): accounts (`passwd`, `shadow`), SSH config, `sudoers`, cron. **First stop in any investigation.**\n- `/home` — each user's home directory. Holds `.bash_history`, `.ssh/`, downloads — rich user artifacts.\n- `/root` — the root user's home (note: **not** inside `/home`).\n- `/var` — variable data. `/var/log` holds the logs; `/var/spool/cron` holds scheduled jobs (a persistence spot).\n- `/tmp` — world-writable temporary files, cleared periodically. A common **malware staging** location.\n- `/usr` — most programs live here: `/usr/bin` (binaries), `/usr/lib` (libraries). Watch for trojaned or unexpected SUID files.\n- `/opt` and `/usr/local` — third-party and manually-installed software (not from the package manager).\n- `/proc` — a **virtual** filesystem exposing live process + kernel info as files. `/proc/<pid>/` reveals a process's real executable, command line and open files **even if it's hidden from `ls`** — invaluable in live forensics.\n- `/sys`, `/dev`, `/boot`, `/run` — kernel/device state, device nodes, the kernel+bootloader, and volatile runtime data.\n\n## Modern changes you'll actually hit\n- **The /usr-merge:** on current Ubuntu, Debian, Fedora and Arch, `/bin`, `/sbin` and `/lib` are now just symlinks into `/usr`. Run `ls -l /bin` and you'll see it point to `usr/bin`.\n- **/tmp in RAM:** Debian 13 \"Trixie\" mounts `/tmp` as a `tmpfs` (memory) by default, auto-deleting files after ~10 days. **Consequence for responders: evidence in `/tmp` can vanish on reboot — capture it live.**\n\n## Why it matters\nEvery investigation navigates this tree: `/etc` for accounts and persistence config, `/var/log` for evidence, `/tmp` and `/dev/shm` for staging, and `/proc` for the live truth that a tampered `ls` might hide.",
  "commands": "## Exploring the hierarchy\n```\nls /                  # list the top-level tree\nman hier              # the manual page that describes the filesystem layout\ndf -hT                # mounted filesystems, their TYPE, and usage\nfindmnt /tmp          # what filesystem backs /tmp (tmpfs on Debian 13)\nls -l /bin            # observe the /usr-merge symlink\n```\n\n## Reading the live, virtual filesystems\n```\ncat /proc/cpuinfo             # CPU info exposed as a file\ncat /proc/mounts              # everything currently mounted\ncat /proc/$$/cmdline | tr '\\0' ' '; echo   # this shell's exact command line\nls -l /proc/$$/fd             # files this process has open\nls -l /proc/$$/exe            # the real binary behind the process\n```\n\n## Cheat-sheet\n```\nman hier        hierarchy described as a man page\nls /            list root tree\ndf -hT          filesystems + types\nfindmnt PATH    what backs a mount point\n\n/etc            configuration        /var/log      logs\n/home /root     user data            /proc /sys    live kernel/process state\n/tmp /var/tmp   temporary/staging    /usr/bin      most binaries\n/opt /usr/local third-party software  /boot         kernel + bootloader\n```",
  "lab": "## Hands-on (safe, read-only)\nRun these on any Linux machine or VM — nothing here changes your system.\n\n**1. See the /usr-merge.**\n```\nls -l /bin /sbin /lib\n```\nAre they real directories or symlinks into `/usr`? On a modern distro they'll be symlinks.\n\n**2. Check whether /tmp is in RAM.**\n```\nfindmnt /tmp\ndf -hT | grep -E 'tmp|Filesystem'\n```\nIf the type is `tmpfs`, files there live in memory and disappear on reboot.\n\n**3. Use /proc for live truth.**\n```\necho \"my shell PID is $$\"\ncat /proc/$$/cmdline | tr '\\0' ' '; echo\nls -l /proc/$$/exe\n```\nYou just read the *real* executable behind your shell — the technique that catches processes lying about their name.\n\n**4. Map the security-relevant dirs.** Open `/etc`, `/var/log`, and `/tmp` with `ls -la` and note what each holds. Where would you look first if a box were compromised?",
  "checkpoint": [
   {
    "q": "Which directory holds system-wide configuration like user accounts and sudoers?",
    "o": [
     "/var",
     "/etc",
     "/usr",
     "/proc"
    ],
    "c": 1,
    "e": "/etc holds text configuration — passwd, shadow, sudoers, SSH config. It's the first stop in an investigation."
   },
   {
    "q": "You suspect a process is hiding its real name. Where do you find the truth?",
    "o": [
     "/tmp",
     "/boot",
     "/proc/<pid>/",
     "/home"
    ],
    "c": 2,
    "e": "/proc/<pid>/ exposes a process's real exe, cmdline and open files even if it's hidden from normal tools."
   },
   {
    "q": "On Debian 13, why can evidence in /tmp disappear?",
    "o": [
     "It's encrypted",
     "/tmp is a tmpfs (in RAM), cleared on reboot",
     "It's owned by root",
     "It auto-uploads to the cloud"
    ],
    "c": 1,
    "e": "Debian 13 mounts /tmp as tmpfs by default, so its contents live in memory and are lost on reboot — capture live."
   },
   {
    "q": "The 'root user's' home directory is…",
    "o": [
     "/home/root",
     "/root",
     "/usr/root",
     "/etc/root"
    ],
    "c": 1,
    "e": "Root's home is /root, deliberately separate from the /home tree used by normal users."
   },
   {
    "q": "What does the '/usr-merge' mean on modern distros?",
    "o": [
     "/usr was deleted",
     "/bin, /sbin, /lib are now symlinks into /usr",
     "Users can't write to /usr",
     "/usr moved into /etc"
    ],
    "c": 1,
    "e": "Essential binary/library dirs are now symlinks under /usr, unifying the hierarchy."
   }
  ],
  "source": "MITRE ATT&CK, the Filesystem Hierarchy Standard & official distro docs (2026)"
 },
 "lx-2": {
  "theory": "## The shell is your control surface\nA **shell** is the program that reads your typed commands and runs them. **Bash** is the default on Ubuntu, Debian and Fedora; **Zsh** is the default interactive shell on **Kali Linux** (since 2020.4). For scripts, `/bin/sh` is a minimal POSIX shell (often `dash`) — *not* the same as bash, which trips people up.\n\nA command has a simple shape: **`command [options] [arguments]`**, e.g. `ls -l /etc`. Short options look like `-l`; long options like `--all`; many combine: `ls -la`.\n\n## Paths and shortcuts\n- **Absolute** paths start at `/`: `/var/log/auth.log`.\n- **Relative** paths are from where you are: `../logs/auth.log`.\n- Shortcuts: `.` = here, `..` = up one, `~` = your home, `-` (with `cd`) = previous directory.\n\n## Globbing (wildcards)\nThe *shell* expands these before the command runs:\n- `*` any characters, `?` exactly one, `[0-9]`/`[abc]` a character class, `{a,b}` brace expansion.\n- `ls *.log`, `cp file{,.bak}` (makes `file.bak`).\n\n## Security relevance\nThe shell is the universal interface for attackers and defenders alike. Shell history (`~/.bash_history`, `~/.zsh_history`) is a prime DFIR artifact — and attackers clear it (MITRE **T1070.003, Clear Command History**). Understanding globbing prevents you from accidentally destroying evidence and lets you read an adversary's one-liners correctly.",
  "commands": "## Navigate & look around\n```\npwd                   # where am I?\nls -lah               # long listing, all files (incl. hidden), human sizes\ncd /var/log           # change directory\ncd -                  # jump back to previous directory\n```\n\n## Read files\n```\ncat file              # dump the whole file\nless file             # page through it (q to quit, / to search)\nhead -n 20 file       # first 20 lines\ntail -n 50 file       # last 50 lines\ntail -f /var/log/syslog   # FOLLOW a log live as it grows\n```\n\n## Create, copy, move, delete  (destructive ones marked)\n```\nmkdir -p a/b/c        # create nested directories\ntouch file            # create empty file / update its timestamp\ncp -i src dst         # copy  (-i prompts before overwrite)\ncp -r dir/ dst/       # copy a directory recursively\nmv -i old new         # move / rename  (-i prompts)\nrm file               # DELETE — there is no recycle bin\nrm -i file            # prompt before each delete (use while learning)\nln -s /path/target lnk  # symbolic link\n```\n\n## Get help\n```\nman ls                # full manual\nls --help             # quick flag summary\napropos permission    # search man-page descriptions\ntldr tar              # simplified real-world examples (if installed)\n```\n\n## Cheat-sheet\n```\npwd  ls -lah  cd  cd -                 navigate\ncat  less  head -n  tail -n  tail -f   read / follow\nmkdir -p  touch  cp -i  mv -i  rm -i   create/copy/move/delete safely\nln -s TARGET LINK                      symlink\nman CMD   CMD --help   apropos  tldr   help\n*  ?  [..]  {a,b}   ~  .  ..  -         globbing & path shortcuts\n```",
  "lab": "## Hands-on — build a sandbox\nDo all of this inside a throwaway folder so nothing important is at risk.\n\n```\nmkdir -p ~/lab/shell && cd ~/lab/shell\ntouch a.log b.log c.txt\nls *.log          # glob: only .log files\nls ?.txt          # glob: single-char name + .txt\ncp c.txt{,.bak}   # brace expansion -> makes c.txt.bak\necho \"hello hirasa\" > note.txt\ncat note.txt ; head -n1 note.txt\nln -s note.txt link.txt ; ls -l link.txt\n```\n\n**Then:**\n1. Run `man ls`, find what `-S` does, and list the folder sorted by size.\n2. Run `tail -f note.txt` in one terminal; in another, `echo \"new line\" >> note.txt` and watch it appear live. Ctrl-C to stop.\n\n## ⚠️ Safety — read this once, remember forever\n- `rm` is permanent. **Never run `rm -rf /` or `rm -rf /*`.**\n- A classic disaster is `rm -rf \"$VAR\"/` when `$VAR` is empty → it becomes `rm -rf /`. Quote variables, and preview a glob with `ls *` before `rm *`.\n- Keep `rm -i`, `cp -i`, `mv -i` while you're learning.",
  "checkpoint": [
   {
    "q": "What is the default interactive shell on Kali Linux (2020.4+)?",
    "o": [
     "bash",
     "zsh",
     "dash",
     "fish"
    ],
    "c": 1,
    "e": "Kali switched its default interactive shell to Zsh in the 2020.4 release. Bash is default on Ubuntu/Debian/Fedora."
   },
   {
    "q": "Which command follows a log file live as new lines are written?",
    "o": [
     "cat -f",
     "tail -f",
     "head -f",
     "less -f"
    ],
    "c": 1,
    "e": "tail -f streams new lines as they're appended — the standard way to watch a log in real time."
   },
   {
    "q": "In the shell, who expands `*.log` into matching filenames?",
    "o": [
     "The ls command",
     "The shell, before the command runs",
     "The kernel",
     "The file itself"
    ],
    "c": 1,
    "e": "Globbing is done by the shell first; the command only ever sees the expanded list. That's why 'rm *' is dangerous."
   },
   {
    "q": "Why is `rm` especially dangerous for beginners?",
    "o": [
     "It's slow",
     "It permanently deletes — there is no recycle bin",
     "It needs sudo",
     "It only works on logs"
    ],
    "c": 1,
    "e": "Deletion is immediate and unrecoverable; a bad glob or empty variable can wipe far more than intended."
   },
   {
    "q": "Which shell-history file is a key DFIR artifact attackers try to clear?",
    "o": [
     "/etc/history",
     "~/.bash_history",
     "/var/log/history",
     "/proc/history"
    ],
    "c": 1,
    "e": "~/.bash_history (and ~/.zsh_history) records commands run; clearing it maps to MITRE T1070.003."
   }
  ],
  "source": "MITRE ATT&CK, the Filesystem Hierarchy Standard & official distro docs (2026)"
 },
 "lx-3": {
  "theory": "## Three skills that compound\nReal investigative power comes from combining three abilities: searching file **contents** (`grep`), searching the **filesystem** by metadata (`find`), and **composing** small tools with pipes. Add basic regular expressions and you can answer \"which IPs failed SSH most last night?\" in a single line.\n\n## grep — search inside text\nIt scans lines for a pattern. The flags do the heavy lifting: case-insensitive, recursive, show line numbers, invert the match, count, or show surrounding context.\n\n## Regular expressions, briefly\nA regex describes a *pattern*, not a literal string:\n- Anchors: `^` start of line, `$` end of line.\n- Any char `.`; classes `[0-9]`, `[a-z]`, `[^...]` (not these).\n- Quantifiers: `*` (0+), `+` (1+), `?` (0 or 1), `{n,m}` (counts).\n- Alternation/grouping: `(a|b)` — use `grep -E` (extended regex) so you don't have to escape.\n\n## find — search by metadata, then act\n`find` walks the tree matching on name, type, size, time, owner or **permissions**, and can run a command on each result with `-exec`.\n\n## Pipes & redirection — compose everything\n- `|` sends one command's output into the next.\n- `>` overwrite a file, `>>` append, `<` read input from a file.\n- `2>` redirects errors; `2>/dev/null` hides them; `&>` sends both output and errors.\n\n## Security relevance\n`find / -perm -4000 -type f` is the **first move** in Linux privilege-escalation enumeration (hunting SUID binaries, MITRE **T1548.001**) — and defenders run the exact same command to inventory and shrink that attack surface. grep/sort/uniq pipelines are the backbone of log triage on both sides.",
  "commands": "## grep essentials\n```\ngrep -i \"failed password\" /var/log/auth.log     # -i = ignore case\ngrep -rn \"api_key\" /etc/ 2>/dev/null             # -r recursive, -n line numbers\ngrep -c \"Accepted password\" /var/log/auth.log    # -c = count matches\ngrep -v \"^#\" /etc/ssh/sshd_config | grep -v \"^$\" # strip comments + blank lines\ngrep -A3 -B1 \"error\" app.log                     # context: 3 lines After, 1 Before\ngrep -oE '([0-9]{1,3}\\.){3}[0-9]{1,3}' auth.log  # -o print only match; -E extended regex -> extract IPs\n```\nKey flags: `-i -r -n -v -c -o -w -l` and context `-A -B -C`; `-E` extended, `-F` literal, `-P` Perl.\n\n## find essentials\n```\nfind /etc -name \"*.conf\"                 # by name\nfind / -type f -size +100M 2>/dev/null   # files over 100 MB\nfind /home -mtime -1                     # changed in the last 24h\nfind / -perm -4000 -type f 2>/dev/null   # SUID binaries (privesc hunt)\nfind / -perm -2000 -type f 2>/dev/null   # SGID binaries\nfind /tmp -user www-data                 # owned by a user\nfind . -name \"*.log\" -exec gzip {} \\;    # run a command per result\n```\n\n## Locate / which / type\n```\nlocate sshd_config     # fast, from a prebuilt index (may be stale/absent)\nwhich python3          # path of the binary that would run\nwhereis ls             # binary + source + man locations\ntype cd                # is it a builtin, alias, or a file?\n```\n\n## Pipes — the SOC one-liner\n```\ngrep \"Failed password\" /var/log/auth.log \\\n  | grep -oE '([0-9]{1,3}\\.){3}[0-9]{1,3}' \\\n  | sort | uniq -c | sort -nr | head\n```\nCounts failed-login source IPs, most frequent first. `uniq -c` needs sorted input; `sort -nr` = numeric, reverse; `wc -l` counts lines.\n\n## Cheat-sheet\n```\ngrep -i -r -n -v -c -o -w -E -A -B -C  PATTERN FILE\nregex: ^ $ . [..] * + ? {n,m} (a|b)      (use grep -E)\nfind PATH -name -type -size -mtime -perm -user -exec {} \\;\nfind / -perm -4000 -type f 2>/dev/null   # SUID hunt\nlocate | which | whereis | type\n|  >  >>  <  2>  &>  2>/dev/null\n... | sort | uniq -c | sort -nr | wc -l\n```",
  "lab": "## Hands-on — become a log hunter\nCreate a realistic sample log, then interrogate it. (No real system needed.)\n\n```\nmkdir -p ~/lab/hunt && cd ~/lab/hunt\ncat > auth.log <<'EOF'\nMar 14 03:07:01 web01 sshd[1001]: Failed password for root from 203.0.113.44 port 50001 ssh2\nMar 14 03:07:02 web01 sshd[1002]: Failed password for root from 203.0.113.44 port 50002 ssh2\nMar 14 03:07:03 web01 sshd[1003]: Failed password for admin from 198.51.100.7 port 50010 ssh2\nMar 14 03:14:55 web01 sshd[1600]: Accepted password for root from 203.0.113.44 port 51022 ssh2\nEOF\n```\n\n**Now answer these with commands:**\n1. How many failed passwords? `grep -c \"Failed password\" auth.log`\n2. Which IPs, ranked by failures?\n   `grep \"Failed password\" auth.log | grep -oE '([0-9]{1,3}\\.){3}[0-9]{1,3}' | sort | uniq -c | sort -nr`\n3. Did anyone succeed, and from where? `grep \"Accepted password\" auth.log`\n4. Find files you changed in the last hour anywhere in your home: `find ~ -type f -mmin -60`\n\n**Challenge:** enumerate SUID binaries on your own machine and think about why each one is SUID:\n```\nfind / -perm -4000 -type f 2>/dev/null\n```",
  "checkpoint": [
   {
    "q": "Which grep flag makes the search case-insensitive?",
    "o": [
     "-c",
     "-i",
     "-v",
     "-n"
    ],
    "c": 1,
    "e": "-i ignores case. (-c counts, -v inverts, -n shows line numbers.)"
   },
   {
    "q": "What does `find / -perm -4000 -type f` hunt for?",
    "o": [
     "Large files",
     "SUID binaries",
     "Hidden folders",
     "Recently deleted files"
    ],
    "c": 1,
    "e": "Permission bit 4000 is SUID — the top enumeration step for Linux privilege escalation (MITRE T1548.001)."
   },
   {
    "q": "In a pipeline, why must `uniq -c` be fed `sort` first?",
    "o": [
     "It runs faster",
     "uniq only collapses ADJACENT duplicate lines",
     "sort is required by grep",
     "To remove errors"
    ],
    "c": 1,
    "e": "uniq compares neighbouring lines, so input must be sorted for it to count all duplicates correctly."
   },
   {
    "q": "What does `2>/dev/null` do in a command?",
    "o": [
     "Deletes the file",
     "Discards error messages (stderr)",
     "Doubles the output",
     "Redirects to a log"
    ],
    "c": 1,
    "e": "2> redirects stderr; sending it to /dev/null silences permission-denied and similar noise."
   },
   {
    "q": "Which regex anchors match the start and end of a line?",
    "o": [
     "* and +",
     "^ and $",
     "( and )",
     "[ and ]"
    ],
    "c": 1,
    "e": "^ anchors the start of a line and $ the end — fundamental for precise matching."
   }
  ],
  "source": "MITRE ATT&CK, the Filesystem Hierarchy Standard & official distro docs (2026)"
 },
 "lx-4": {
  "theory": "## Linux is multi-user, and permissions are the boundary\nEvery user has a numeric **UID** (root = 0) and belongs to **groups** (GIDs). Every file has an owner, a group, and a permission set. Most Linux privilege-escalation bugs come down to these mechanics plus `sudo`.\n\n## /etc/passwd and /etc/shadow\n`/etc/passwd` is world-readable, seven colon-separated fields:\n`name : x : UID : GID : comment : home : shell`\nThe `x` means the real password hash lives in `/etc/shadow` (restricted). A shell of `/usr/sbin/nologin` or `/bin/false` denies interactive login.\n\n`/etc/shadow` holds the hashes + aging, nine fields beginning:\n`name : $id$salt$hash : lastchange : min : max : warn : ...`\nHash prefixes tell you the algorithm: `$1$` MD5 (obsolete), `$5$` SHA-256, `$6$` SHA-512, `$y$` **yescrypt** (the modern default on Debian 11+, Ubuntu 22.04+, Fedora 35+). Reading `/etc/shadow` lets an attacker crack passwords offline (MITRE **T1003.008**).\n\n## Reading `rwx`\n`ls -l` shows e.g. `-rwxr-xr--`: type, then three triads for **user / group / other**, each `r`(4) `w`(2) `x`(1). On a *file* `x` = execute; on a *directory* `x` = enter it and `r` = list its names.\nOctal: `644`=`rw-r--r--`, `755`=`rwxr-xr-x`, `600`=`rw-------`, `777`=`rwxrwxrwx` (world-writable — dangerous).\n\n## Special bits — the ones attackers love\n- **SUID (4000):** an executable runs as its **owner** (often root) no matter who starts it. Shows as `s`: `-rwsr-xr-x`. Legit: `passwd`, `sudo`.\n- **SGID (2000):** runs as the file's group; on a directory, new files inherit that group.\n- **Sticky bit (1000):** on a world-writable directory like `/tmp` (`drwxrwxrwt`), only a file's owner can delete it.\n\n## sudo — and two bugs you must know\n`sudo` runs a command as another user (default root) using *your* password, governed by `/etc/sudoers` (always edit with `visudo`). Over-broad rules like `(ALL) NOPASSWD: /usr/bin/vim` are classic escalation paths — many allowed binaries have shell escapes documented at **GTFOBins** (MITRE **T1548.003**).\n\nTwo recent, important items:\n- **sudo-rs:** Ubuntu 25.10+ (and 26.04 LTS) ships a Rust rewrite of sudo by default. Mostly invisible, but some options differ; the original is available as `sudo.ws`.\n- **CVE-2025-32463 (Critical, CVSS 9.3):** a local root escalation via sudo's `--chroot/-R` option affecting sudo 1.9.14–1.9.17, **fixed in 1.9.17p1** (the chroot feature is now deprecated). Lesson: keep sudo patched; check with `sudo -V`.\n\n## Security relevance\nEnumerating SUID/SGID binaries and running `sudo -l` are the two first things both attackers and defenders do on a Linux host. Minimising SUID binaries, auditing sudoers, and patching sudo are core hardening steps.",
  "commands": "## Who am I, and the account files\n```\nid ; whoami ; groups          # your UID/GID and group memberships\ncat /etc/passwd               # all accounts (world-readable)\nsudo cat /etc/shadow          # hashes + aging (needs root)\ngetent passwd alice           # look up one account\n```\n\n## Permissions\n```\nls -l file                    # view permissions\nchmod 640 secret.conf         # octal: rw-r-----\nchmod u+x,go-w script.sh      # symbolic: who(u/g/o/a) +/-/= perms(rwx)\nchmod -R 750 /opt/app         # recursive\nchown alice:devs file         # set owner:group\nchgrp devs file               # set group only\numask                         # current mask (022 -> new files 644, dirs 755)\n```\n\n## Special bits\n```\nchmod u+s file   # SUID (or: chmod 4755 file)\nchmod g+s dir    # SGID (or: chmod 2755 dir)\nchmod +t dir     # sticky (or: chmod 1777 dir)\nls -ld /tmp      # see the sticky bit: drwxrwxrwt\nfind / -perm -4000 -type f 2>/dev/null   # enumerate SUID\n```\n\n## sudo / su\n```\nsudo -l          # what am I allowed to run as sudo?\nsudo -V          # sudo version (check against CVE-2025-32463 -> need >= 1.9.17p1)\nsudo command     # run one command as root\nsu -             # switch to a full root login shell\nvisudo           # safely edit /etc/sudoers (syntax-checked)\n```\n\n## Cheat-sheet\n```\nid whoami groups\n/etc/passwd  name:x:UID:GID:comment:home:shell\n/etc/shadow  name:$id$salt$hash:lastchg:min:max:warn:...\nhash ids: $1 MD5  $5 SHA256  $6 SHA512  $y yescrypt\nls -l -> -rwxr-xr--  (type|user|group|other, r4 w2 x1)\nchmod 644 755 600 640 | chmod u+x,go-w | chmod -R\nchown user:group | chgrp group | umask 027\nSUID 4000(s)  SGID 2000(s)  sticky 1000(t, /tmp=1777)\nfind / -perm -4000 -type f 2>/dev/null\nsudo -l | sudo -V | visudo | su -\n```",
  "lab": "## Hands-on — permissions & privilege, safely\nEverything here uses *your own* files — never set SUID on a root-owned binary.\n\n**1. Inspect yourself and your hash type.**\n```\nid ; whoami ; groups\nsudo grep \"^$USER\" /etc/shadow\n```\nLook at the `$id$` prefix on the hash — is it `$6$` (SHA-512) or `$y$` (yescrypt)?\n\n**2. Translate permissions in your head.**\n```\ncd ~/lab && touch f\nchmod 600 f ; ls -l f      # what is 600 in rwx?\nchmod u+x,g+r f ; ls -l f  # now in octal?\n```\n\n**3. See the sticky bit.**\n```\nls -ld /tmp     # expect drwxrwxrwt — the trailing 't'\n```\n\n**4. Make (and remove) a harmless SUID demo you own.**\n```\ncp /bin/cat ~/mycat\nchmod u+s ~/mycat ; ls -l ~/mycat   # note the 's'\nchmod u-s ~/mycat                   # clean up\n```\n\n**5. Check your sudo rights and version.**\n```\nsudo -l\nsudo -V | head -1   # is it >= 1.9.17p1 (CVE-2025-32463 fix)?\n```\nThink: if `sudo -l` showed `NOPASSWD: /usr/bin/vim`, how could that become a root shell? (Look up \"vim GTFOBins\".)",
  "checkpoint": [
   {
    "q": "In /etc/passwd, what does an `x` in the password field mean?",
    "o": [
     "No password set",
     "The real hash is stored in /etc/shadow",
     "The account is root",
     "The password is 'x'"
    ],
    "c": 1,
    "e": "x is a placeholder; the actual hash lives in the restricted /etc/shadow file."
   },
   {
    "q": "A file shows `-rwsr-xr-x`. What is the `s`?",
    "o": [
     "A symlink",
     "The SUID bit — it runs as the file's owner",
     "A syntax error",
     "Sticky bit"
    ],
    "c": 1,
    "e": "s in the owner's execute slot is SUID: the program runs with the owner's privileges (often root) regardless of who launches it."
   },
   {
    "q": "Which octal mode is world-writable and considered dangerous?",
    "o": [
     "644",
     "600",
     "755",
     "777"
    ],
    "c": 3,
    "e": "777 = rwxrwxrwx grants everyone full access, a common source of tampering and escalation."
   },
   {
    "q": "What's the safe way to edit the sudoers file?",
    "o": [
     "nano /etc/sudoers",
     "visudo",
     "echo >> /etc/sudoers",
     "chmod 777 /etc/sudoers"
    ],
    "c": 1,
    "e": "visudo syntax-checks before saving, preventing a typo from locking everyone out of sudo."
   },
   {
    "q": "CVE-2025-32463 is a critical sudo bug. What's the fix?",
    "o": [
     "Delete sudo",
     "Upgrade to sudo 1.9.17p1 or later",
     "chmod 000 sudo",
     "Disable the network"
    ],
    "c": 1,
    "e": "The --chroot escalation was fixed in sudo 1.9.17p1; keep sudo patched and verify with sudo -V."
   }
  ],
  "source": "MITRE ATT&CK, the Filesystem Hierarchy Standard & official distro docs (2026)"
 },
 "lx-5": {
  "theory": "## Processes and the service manager\nA **process** is a running program with a PID, a parent (PPID), an owner and a state. Modern distros use **systemd** as PID 1 — the init system and service manager. It starts services (\"units\"), tracks them, and centralises logging in the **journal**. Scheduling is handled by **cron** (classic) and **systemd timers** (modern).\n\n## Process states (the STAT column)\n`R` running/runnable, `S` interruptible sleep, `D` uninterruptible sleep (usually disk I/O), `T` stopped, `Z` **zombie** (finished but not reaped). Suffix `+` = foreground.\n\n## Signals — how you talk to a process\n- **SIGTERM (15):** polite \"please stop\" (default of `kill`). Lets the process clean up.\n- **SIGKILL (9):** force-kill; cannot be caught. Last resort.\n- **SIGHUP (1):** often \"reload config\". **SIGINT (2):** Ctrl-C. **SIGSTOP/SIGCONT:** pause/resume.\nAlways try SIGTERM before SIGKILL.\n\n## Jobs\n`&` runs a command in the background; `jobs`, `fg %1`, `bg %1` manage them; `Ctrl-Z` suspends the foreground job; `nohup … &` lets it survive logout.\n\n## systemd & the journal\n`systemctl` controls services (`start/stop/restart/enable/disable/status`). Unit files live in `/etc/systemd/system/` (admin), `/usr/lib/systemd/system/` (packages), and `~/.config/systemd/user/`. A unit's `ExecStart=` line defines what runs. `journalctl` reads the systemd log.\n\n## Security relevance — persistence\nCron and systemd are the **two most common Linux persistence mechanisms**. MITRE ATT&CK tracks malicious cron as **T1053.003**, malicious services as **T1543.002**, and stealthier **systemd timers** as **T1053.006**. Real malware does exactly this — the RotaJakiro backdoor installed a `.service` unit with an `ExecStart=` pointing at its payload. DFIR workflow: list enabled units, **read every `ExecStart=`**, inspect all cron directories and `/var/spool/cron`, and correlate against journal timestamps. `/proc/<pid>/exe` reveals the real binary even if the process name is spoofed.",
  "commands": "## View processes\n```\nps aux                 # every process: user, %CPU/%MEM, STAT, START, COMMAND\nps -ef                 # alt format: UID, PID, PPID, CMD\nps aux --sort=-%mem | head    # top memory hogs\npstree -p              # the process TREE with PIDs (parent/child lineage)\npgrep -a sshd          # find PIDs by name, show their command line\ntop                    # live view (q quits)   |   htop  (nicer, if installed)\n```\n\n## Signals / killing\n```\nkill PID               # SIGTERM (15) — polite stop\nkill -9 PID            # SIGKILL (9) — force; last resort\nkill -HUP PID          # SIGHUP (1) — often 'reload config'\nkillall firefox        # by process name\npkill -u alice         # by attribute (all of a user's processes)\n```\n\n## Jobs\n```\nlong_task &            # run in background\njobs                   # list this shell's jobs\nfg %1 ; bg %1          # foreground / resume in background\nCtrl-Z                 # suspend the foreground job\nnohup long_task &      # survive terminal logout\n```\n\n## systemd / journal / cron\n```\nsystemctl status sshd              # state, PID, cgroup, recent logs\nsystemctl start|stop|restart sshd\nsystemctl enable --now sshd        # start now + at boot\nsystemctl list-unit-files --state=enabled      # what starts at boot (persistence!)\nsystemctl list-timers                           # scheduled timers\njournalctl -u sshd                  # one unit's logs\njournalctl -b | journalctl -k       # since boot | kernel\ncrontab -e ; crontab -l             # edit / list your cron jobs\n```\n\n## Cheat-sheet\n```\nps aux | ps -ef | pstree -p | pgrep -a NAME\ntop / htop            STAT: R run S sleep D iowait Z zombie T stop  +foreground\nkill(TERM) kill -9(KILL) kill -HUP  killall  pkill\n&  jobs  fg %n  bg %n  Ctrl-Z  nohup ... &\nsystemctl status|start|stop|restart|enable --now  list-unit-files  list-timers\njournalctl -u UNIT -b -k -f\ncrontab -e/-l   /etc/cron.d  /etc/cron.daily  /var/spool/cron\nPersistence: T1053.003 cron  T1543.002 service  T1053.006 timer\n```",
  "lab": "## Hands-on — processes, jobs & a (safe) persistence drill\n\n**1. Read the process table.**\n```\nps -p 1 -o comm=      # what is PID 1? (systemd)\nps aux | sort -k3 -nr | head   # top CPU users\npstree -p | head\n```\n\n**2. Drive the job controls.**\n```\nsleep 300 &           # background job\njobs                  # see it\nfg                    # bring to foreground\n# press Ctrl-Z to suspend, then:\nbg                    # resume in background\nkill %1               # stop it (SIGTERM)\n```\n\n**3. Inspect a real service.**\n```\nsystemctl status cron 2>/dev/null || systemctl status crond\njournalctl -u ssh -n 20 2>/dev/null || journalctl -n 20\n```\n\n**4. Persistence drill — create, detect, remove (all your own user).**\n```\ncrontab -e            # add:  * * * * * date >> ~/cron-test.log\n# wait ~1 min\ncat ~/cron-test.log   # proof it ran on a schedule\ncrontab -l            # this is exactly where you'd hunt for a malicious job\ncrontab -r            # remove it\n```\nNow you've built *and* found a scheduled-task persistence (MITRE T1053.003) — the defender's move is `crontab -l`, the cron directories, and reading every `ExecStart=` in enabled units.\n\n**5. Catch a 'lying' process.** Start `sleep 500 &`, get its PID with `pgrep sleep`, then `ls -l /proc/<pid>/exe` to reveal the real binary behind it.",
  "checkpoint": [
   {
    "q": "Which signal force-kills a process and cannot be caught?",
    "o": [
     "SIGTERM (15)",
     "SIGHUP (1)",
     "SIGKILL (9)",
     "SIGINT (2)"
    ],
    "c": 2,
    "e": "SIGKILL (9) terminates immediately and can't be handled — use it only after SIGTERM fails."
   },
   {
    "q": "What is PID 1 on a modern Linux system?",
    "o": [
     "bash",
     "the kernel",
     "systemd",
     "root"
    ],
    "c": 2,
    "e": "systemd runs as PID 1, the init system and service manager that everything else descends from."
   },
   {
    "q": "A malicious systemd service for persistence maps to which MITRE technique?",
    "o": [
     "T1053.003",
     "T1543.002",
     "T1070.003",
     "T1003.008"
    ],
    "c": 1,
    "e": "T1543.002 = Create or Modify System Process: Systemd Service. (T1053.003 is cron.)"
   },
   {
    "q": "Which command shows what services start at boot (a key persistence check)?",
    "o": [
     "ps aux",
     "systemctl list-unit-files --state=enabled",
     "top",
     "crontab -r"
    ],
    "c": 1,
    "e": "Listing enabled unit files reveals what auto-starts — where you hunt for malicious persistence."
   },
   {
    "q": "A process is hiding its name. How do you find the real executable?",
    "o": [
     "kill it",
     "ls -l /proc/<pid>/exe",
     "rename it",
     "reboot"
    ],
    "c": 1,
    "e": "/proc/<pid>/exe is a symlink to the actual binary, exposing spoofed process names."
   }
  ],
  "source": "MITRE ATT&CK, the Filesystem Hierarchy Standard & official distro docs (2026)"
 },
 "lx-6": {
  "theory": "## Logs are the story of what happened\nLogs are the primary evidence source in incident response. On modern Linux there are **two logging worlds**, and you must understand both:\n1. **The systemd journal** — structured, binary, read with `journalctl`. Always present on systemd distros.\n2. **Text files in `/var/log`** — written by **rsyslog**. Present only if rsyslog is installed.\n\nThis split is the #1 cause of \"my log file is missing\" in 2026.\n\n## Where the important logs live (watch the distro!)\n- **Authentication** (SSH, sudo, logins): `/var/log/auth.log` on **Debian/Ubuntu/Kali**, but `/var/log/secure` on **Red Hat/Fedora**.\n- **General system messages:** `/var/log/syslog` (Debian/Ubuntu) vs `/var/log/messages` (RHEL/Fedora).\n- **Kernel:** `dmesg` or `journalctl -k`.\n- **Logins/sessions:** `last`, `who`, `w` (read `wtmp`/`utmp`). **Note:** Debian 13 removed classic `last`/`lastlog`; replacements are `wtmpdb` and `lastlog2`.\n\nCrucial gotcha: **Debian 12+ and Fedora don't install rsyslog by default**, so those `/var/log/*.log` text files may not exist — you must use `journalctl`. Ubuntu and Kali still ship rsyslog, so the files are there.\n\n## Log rotation\n`logrotate` stops logs filling the disk by rotating, compressing and deleting old ones. Config: `/etc/logrotate.conf` + `/etc/logrotate.d/`. Rotated files look like `auth.log.1`, `auth.log.2.gz` — search them with `zgrep`/`zcat`. Journal limits live in `/etc/systemd/journald.conf`.\n\n## Anti-forensics — how attackers hide, how you catch them\nAfter gaining root, attackers attack the logs (covering tracks). In **MITRE ATT&CK v19 (April 2026)**, \"Clear Linux/Mac System Logs\" was **renumbered from T1070.002 to T1685.006**, and the Defense Evasion tactic was split into **Stealth** and **Defense Impairment** — detections written earlier use the old IDs, so know both. Common actions:\n- Delete or **truncate** logs: `rm /var/log/auth.log`, `truncate -s 0 /var/log/syslog`, `cat /dev/null > ~/.bash_history`. Truncation is sneaky — the file still *exists*, so presence-only checks miss it; size/inode monitoring catches it.\n- Clear the journal: deleting `/var/log/journal/*` or `journalctl --vacuum-time=1s`.\n- Clear shell history (T1070.003) and unset `HISTFILE`.\n\n## The decisive lesson\n**Logs that live only on a compromised host are not trustworthy after root compromise.** The countermeasures: forward logs off-host to a SIEM in real time, enable persistent journald with size limits, use file-integrity monitoring and `auditd` to alert on tampering, and restrict log permissions. Centralised, append-only logging is what makes evidence hold up.",
  "commands": "## Read logs — text-file world (Debian/Ubuntu/Kali)\n```\nsudo tail -f /var/log/auth.log                 # follow auth events live\nsudo grep -i \"failed password\" /var/log/auth.log | wc -l\nsudo zgrep \"sshd\" /var/log/auth.log.*.gz        # search ROTATED, compressed logs\n```\n\n## Read logs — journal world (all systemd distros)\n```\njournalctl -u ssh --since \"yesterday\"\njournalctl -p err                               # priority: errors and worse\njournalctl -k                                   # kernel (dmesg equivalent)\njournalctl -b -1                                # the PREVIOUS boot\njournalctl _UID=1000                            # filter by a field (a user)\njournalctl -f                                   # follow live\n```\n\n## Logins / sessions\n```\nlast            # recent logins   (Debian 13: 'wtmpdb last')\nwho ; w         # who's on now\nlastb           # failed logins (needs root)\n```\n\n## Rotation config\n```\ncat /etc/logrotate.conf ; ls /etc/logrotate.d/\ncat /etc/systemd/journald.conf     # SystemMaxUse=, MaxRetentionSec=\n```\n\n## Cheat-sheet\n```\nAUTH:  /var/log/auth.log (Deb/Ubu/Kali)   /var/log/secure (RHEL/Fedora)\nSYS:   /var/log/syslog   (Deb/Ubu)        /var/log/messages (RHEL/Fedora)\nKERNEL: dmesg | journalctl -k\njournalctl -u UNIT -b -k -p err -f --since/--until  _UID=\nlast / who / w   (Debian13 -> wtmpdb / lastlog2)\nzgrep / zcat     search rotated *.gz\nlogrotate: /etc/logrotate.conf + /etc/logrotate.d  (rotate N, compress)\nAnti-forensics: T1685.006 (was T1070.002) clear logs; T1070.003 clear history\nDefence: ship logs to a SIEM, persistent journald, auditd, file-integrity monitoring\n```",
  "lab": "## Hands-on — read logs & spot tampering\n\n**1. Find out which logging world you're in.**\n```\nls -l /var/log/auth.log /var/log/secure 2>/dev/null\n# nothing? you're journal-only:\njournalctl -u ssh -n 5 2>/dev/null || journalctl -n 5\n```\n\n**2. Generate and find a real auth event.** Mistype a sudo password once on purpose, then find it:\n```\nsudo -k ; sudo true        # (type a wrong password once, then the right one)\nsudo grep -i \"authentication failure\" /var/log/auth.log 2>/dev/null \\\n  || journalctl -g \"authentication failure\" -n 5\n```\n\n**3. Search rotated logs (if present).**\n```\nsudo zgrep -c sshd /var/log/auth.log.*.gz 2>/dev/null\n```\n\n**4. See anti-forensics without doing harm.** On a throwaway file, watch how truncation hides in plain sight:\n```\ncd ~/lab ; printf 'line1\\nline2\\nline3\\n' > fake.log\nls -l fake.log            # note the size\ntruncate -s 0 fake.log    # the attacker's move\nls -l fake.log            # file STILL EXISTS but size is 0 — presence checks miss this\n```\nThat's exactly why defenders monitor log **size/inode**, not just existence — and ship logs off-host so a local wipe can't erase the evidence.\n\n**5. Inspect rotation + journal limits.**\n```\nls /etc/logrotate.d/ ; cat /etc/systemd/journald.conf | grep -i max\n```",
  "checkpoint": [
   {
    "q": "On Fedora/RHEL, authentication events are logged to…",
    "o": [
     "/var/log/auth.log",
     "/var/log/secure",
     "/var/log/kern.log",
     "/etc/auth"
    ],
    "c": 1,
    "e": "Red Hat family uses /var/log/secure; Debian/Ubuntu/Kali use /var/log/auth.log."
   },
   {
    "q": "On a systemd distro with no rsyslog, how do you read logs?",
    "o": [
     "cat /var/log/syslog",
     "journalctl",
     "dmesg only",
     "You can't"
    ],
    "c": 1,
    "e": "The systemd journal (journalctl) is always present; text files in /var/log exist only if rsyslog is installed."
   },
   {
    "q": "Why is `truncate -s 0 auth.log` a sneaky anti-forensic move?",
    "o": [
     "It encrypts the log",
     "The file still exists (size 0), so presence-only checks miss it",
     "It reboots the system",
     "It needs no privileges"
    ],
    "c": 1,
    "e": "Truncation empties the file without deleting it, evading checks that only look for a missing file; size/inode monitoring catches it."
   },
   {
    "q": "In MITRE ATT&CK v19, clearing Linux system logs was renumbered to…",
    "o": [
     "T1053.003",
     "T1685.006",
     "T1003.008",
     "T1548.001"
    ],
    "c": 1,
    "e": "v19 (April 2026) moved it from T1070.002 to T1685.006 and split Defense Evasion into Stealth and Defense Impairment."
   },
   {
    "q": "What's the single best defence against an attacker wiping local logs?",
    "o": [
     "chmod 777 the logs",
     "Forward logs off-host to a SIEM in real time",
     "Disable logging",
     "Reboot often"
    ],
    "c": 1,
    "e": "Centralised, append-only logging means a local deletion on the compromised host can't destroy the evidence."
   }
  ],
  "source": "MITRE ATT&CK, the Filesystem Hierarchy Standard & official distro docs (2026)"
 }
});
