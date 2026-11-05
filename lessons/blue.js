Object.assign(window.LESSONS, {
 "bt-1": {
  "source": "NIST SP 800-61r3; MITRE '11 Strategies of a World-Class SOC'",
  "theory": "## What a SOC is for\nA **Security Operations Center (SOC)** watches an organisation's systems around the clock, decides which alerts are real, and responds before an intrusion becomes a breach. Most entry-level blue-team jobs start here.\n\n## The tiers\n- **L1 (triage):** reviews incoming alerts, gathers context, closes false positives, escalates real ones. This is where most analysts start.\n- **L2 (investigation):** digs into escalated alerts, scopes what's affected, and contains it.\n- **L3 (hunting and engineering):** proactively hunts for threats, analyses malware, and writes and tunes detections.\n\nMany SOCs are flattening these tiers through automation, but the skills stay the same.\n\n## How triage works\n1. **Understand the rule.** What exactly made it fire?\n2. **Gather context.** Which asset and user? How critical are they? What's the IP's reputation? What does the process tree show?\n3. **Decide.** Real or benign?\n4. **Document** what you checked and why.\n5. **Escalate or close**, and feed what you learned back into tuning.\n\n## Verdicts\n- **True positive (TP):** malicious, and it alerted. Good.\n- **False positive (FP):** benign, but it alerted. Noise; tune the rule.\n- **False negative (FN):** malicious, and **nothing** alerted. The most dangerous outcome.\n- **True negative (TN):** benign, no alert.\n- **Benign true positive:** the rule worked correctly, but the activity was authorised (e.g. an approved admin script).\n\n## The alert lifecycle and metrics\nNew → Triaged → Escalated / Incident → Contained → Closed → Review → Tuning.\n\nSOCs measure **MTTD** (mean time to detect), **MTTA** (to acknowledge), **MTTR** (to respond), and the false-positive rate.",
  "commands": "## The L1 triage note template\n```\nAlert:        <rule name>\nTime (UTC):   2026-11-05 10:04\nHost:         WS-FIN-07         User: j.smith\nObservables:  198.51.100[.]23, hxxps://login-portal[.]example\nChecks done:  IP reputation, process tree, user's recent logons\nVerdict:      True positive / False positive / Benign TP\nRationale:    <one or two sentences>\nAction:       Escalated to L2 / closed / tuning ticket raised\n```\nAlways **defang** indicators in notes (`[.]`, `hxxp`) so nobody clicks them by accident.\n\n## Cheat-sheet\n```\nL1 triage -> L2 investigate/contain -> L3 hunt/engineer\nTP real+alerted  FP benign+alerted  FN real+missed (worst)\nBenign TP = rule correct, activity authorised -> tune\nTriage: understand rule -> context -> decide -> document -> escalate/close\nMTTD detect · MTTA acknowledge · MTTR respond\n```",
  "lab": "## Hands-on: triage five alerts\nClassify each as **TP**, **FP**, or **Benign TP**, and say what you'd do.\n\n1. *\"Encoded PowerShell executed\"*, run by `svc_ci` every night at 02:00 for six months, from the build server.\n2. *\"800 failed logons (4625) followed by a successful logon (4624)\"* on the VPN, from a foreign IP, for one account.\n3. *\"Possible data exfiltration\"*: a 40 GB upload from the backup server to the company's own backup provider, during the scheduled window.\n4. *\"Office spawned PowerShell\"*: `WINWORD.EXE` launched `powershell -nop -w hidden -enc ...` on an HR laptop.\n5. *\"New admin account created\"*, matching an approved change ticket.\n\n**Suggested answers:**\n1. Benign TP. Add a narrow allow-list (this account, this host, this script hash) and document it.\n2. TP. Escalate, disable the account, revoke its sessions, block the IP.\n3. Benign TP (verify the destination first).\n4. TP. Isolate the host and escalate. This is a classic malicious macro.\n5. Benign TP, verified against the change ticket.\n\nThen write a full triage note for alert 4 using the template.",
  "checkpoint": [
   {
    "q": "A rule fires on an approved nightly backup script. This is…",
    "o": [
     "A false negative",
     "A true positive",
     "A benign true positive, so tune the rule",
     "A true negative"
    ],
    "c": 2,
    "e": "The rule worked, but the activity is authorised: tune it narrowly and document why."
   },
   {
    "q": "Which outcome is the most dangerous?",
    "o": [
     "False positive",
     "False negative",
     "True positive",
     "True negative"
    ],
    "c": 1,
    "e": "A false negative is an attack nobody saw."
   },
   {
    "q": "Who typically writes and tunes detections?",
    "o": [
     "L1 analysts",
     "L3 / detection engineers",
     "The helpdesk",
     "HR"
    ],
    "c": 1,
    "e": "Detection engineering usually sits at L3 or a dedicated team."
   },
   {
    "q": "MTTD measures…",
    "o": [
     "Time to contain",
     "Time to detect",
     "Time to document",
     "Time to deploy"
    ],
    "c": 1,
    "e": "Mean time to detect: how long an intrusion goes unnoticed."
   },
   {
    "q": "What is the first step of triage?",
    "o": [
     "Reimage the host",
     "Understand the rule and gather context",
     "Close the alert",
     "Call the CEO"
    ],
    "c": 1,
    "e": "You can't judge an alert until you know why it fired and what it's about."
   }
  ]
 },
 "bt-2": {
  "source": "NIST SP 800-61r3 (April 2025); NIST CSF 2.0; SANS Incident Handler's Handbook",
  "theory": "## How organisations respond to incidents\nIncident response (IR) is the structured way an organisation handles a security incident: preparing, detecting it, limiting the damage, removing the attacker, recovering, and learning.\n\n## The classic models\n- **NIST SP 800-61 Rev. 2 (2012):** Preparation → Detection & Analysis → Containment, Eradication & Recovery → Post-Incident Activity.\n- **SANS PICERL:** **P**reparation, **I**dentification, **C**ontainment, **E**radication, **R**ecovery, **L**essons learned.\n\nPICERL is still the best **operational checklist**: it tells you what to do next during an incident.\n\n## What changed: NIST SP 800-61 Revision 3\nNIST published **Rev. 3 on 3 April 2025**, replacing Rev. 2. The changes:\n1. **IR is part of risk management**, not a standalone process.\n2. It's organised as a **Community Profile of the NIST Cybersecurity Framework (CSF) 2.0**, and all **six** CSF Functions play a role: **Govern, Identify, Protect, Detect, Respond, Recover**. (Some articles say five; Govern is the sixth, added in CSF 2.0.)\n3. Recommendations carry **priorities** (High / Medium / Low).\n4. Fast-changing technical detail moved to NIST's online IR resources.\n\n**How the old phases map to CSF 2.0:**\n- Preparation → Govern, Identify, Protect.\n- Detection & Analysis → Detect.\n- Containment, Eradication, Recovery → Respond and Recover.\n- Lessons Learned → Identify (Improvement).\n\n## What each phase means in practice\n- **Preparation:** an IR plan, contacts, tools, logging, backups, and practice exercises.\n- **Identification:** confirm it's an incident, gauge severity, start a timeline.\n- **Containment:** stop the spread. Isolate hosts, disable accounts, block indicators. **Preserve evidence first** where you can (e.g. capture memory before shutting down).\n- **Eradication:** remove malware, persistence and attacker accounts; fix the root cause.\n- **Recovery:** restore from clean backups, monitor closely for re-infection.\n- **Lessons learned:** a blameless review that improves detections and processes.",
  "commands": "## The first-hour incident checklist\n```\n[ ] Confirm: is this an incident? Record the UTC time you were told\n[ ] Assign an incident lead and open an incident ticket / channel\n[ ] Severity: what's affected, how critical, is data at risk?\n[ ] Preserve: memory capture / snapshot BEFORE powering anything off\n[ ] Contain: network-isolate hosts, disable accounts, block IOCs\n[ ] Timeline: every action, who did it, and when (UTC)\n[ ] Notify per the IR plan (management, legal, comms as required)\n```\n\n## Cheat-sheet\n```\nPICERL: Preparation, Identification, Containment, Eradication, Recovery, Lessons\nNIST 800-61r3 (Apr 2025) = CSF 2.0 Community Profile\nCSF 2.0 Functions (6): Govern, Identify, Protect, Detect, Respond, Recover\nPreserve evidence before containment destroys it\nIsolate, don't power off (memory is evidence)\n```",
  "lab": "## Hands-on: run a ransomware incident\n**Scenario:** at 08:40 a user reports that files on a shared drive have strange extensions and there's a `README_RESTORE.txt` in every folder.\n\nPut these twelve actions into **PICERL order**:\n- Restore the file server from the last clean backup\n- Network-isolate the infected hosts\n- Hold a blameless post-incident review\n- Capture memory from an infected host\n- Identify \"patient zero\" from logs\n- Reset all privileged account passwords\n- Remove the attacker's persistence (scheduled tasks, new accounts)\n- Confirm it's ransomware and assess scope\n- Tune email filtering to block the delivery method\n- Monitor restored systems for reinfection\n- Verify backups are offline and untouched\n- Notify management and legal per the IR plan\n\n**Then** tag each one with its CSF 2.0 Function (Detect, Respond, Recover, Identify…).\n\nStuck on the ordering? Ask Sentinel why memory capture comes before isolation.",
  "checkpoint": [
   {
    "q": "When was NIST SP 800-61 Rev. 3 published?",
    "o": [
     "2012",
     "April 2025",
     "2018",
     "2026"
    ],
    "c": 1,
    "e": "Rev. 3 was finalised on 3 April 2025, replacing the 2012 Rev. 2."
   },
   {
    "q": "How is 800-61r3 organised?",
    "o": [
     "Four phases",
     "As a NIST CSF 2.0 Community Profile",
     "As an ISO standard",
     "As a SANS checklist"
    ],
    "c": 1,
    "e": "Rev. 3 maps IR recommendations onto CSF 2.0."
   },
   {
    "q": "How many Functions does CSF 2.0 have?",
    "o": [
     "4",
     "5",
     "6",
     "7"
    ],
    "c": 2,
    "e": "Govern, Identify, Protect, Detect, Respond, Recover. Govern was added in 2.0."
   },
   {
    "q": "Disabling a compromised account belongs to which phase?",
    "o": [
     "Preparation",
     "Containment",
     "Recovery",
     "Lessons learned"
    ],
    "c": 1,
    "e": "It limits the attacker's ability to keep operating: containment."
   },
   {
    "q": "Why capture memory before powering a host off?",
    "o": [
     "It's faster",
     "Memory holds evidence that is lost at shutdown",
     "It's required by law",
     "To free disk space"
    ],
    "c": 1,
    "e": "Running processes, network connections and decrypted data live only in RAM."
   }
  ]
 },
 "bt-3": {
  "source": "Microsoft Learn: Windows security audit events",
  "theory": "## Windows tells you a lot, if you know the Event IDs\nWindows records security activity in the **Security** log (and some in the **System** log). Each record has an **Event ID**. Learning the important ones is the single fastest way to become useful in a SOC.\n\n## The Event IDs to know\n| ID | Meaning | Why it matters |\n|---|---|---|\n| 4624 | Successful logon | Who logged on, from where, and how (logon type) |\n| 4625 | Failed logon | Brute force and password spraying |\n| 4634 | Logoff | Session length (match on Logon ID) |\n| 4648 | Logon with explicit credentials | runas, lateral movement |\n| 4672 | Special privileges assigned | An admin-level logon |\n| 4688 | Process created | Includes the command line only if that audit setting is on |\n| 4697 | Service installed (Security log) | Persistence, PsExec |\n| 4720 | User account created | Backdoor accounts |\n| 4732 | Member added to a security group | e.g. added to Administrators |\n| 1102 | Security log cleared | Covering tracks |\n| 7045 | Service installed (System log) | PsExec or malware services |\n| 4104 | PowerShell script block logged | The actual script content, de-obfuscated |\n\n## Logon types (inside 4624/4625)\n- **2** Interactive (at the keyboard)\n- **3** Network (e.g. accessing a file share)\n- **4** Batch (scheduled task) · **5** Service\n- **7** Unlock · **8** NetworkCleartext · **9** NewCredentials\n- **10** RemoteInteractive (**RDP**) · **11** CachedInteractive\n\n## 4625 failure reasons (SubStatus)\n- `0xC000006A` wrong password\n- `0xC0000064` the username doesn't exist (a sign of password spraying)\n- `0xC0000234` account locked out\n\n## Patterns that should make you sit up\n- Many 4625s, then a **4624 from the same IP**: a brute force succeeded.\n- A **4720 then a 4732** within minutes: a new account added straight to admins.\n- A **7045** with a random service name and `cmd /c` in the path: lateral movement.\n- A **1102** outside maintenance: treat as hostile until proven otherwise.",
  "commands": "## Querying events (PowerShell, as admin)\n```powershell\n# Last 50 failed logons\nGet-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 50\n\n# New services\nGet-WinEvent -FilterHashtable @{LogName='System'; Id=7045}\n\n# Accounts created or added to groups\nGet-WinEvent -FilterHashtable @{LogName='Security'; Id=4720,4732}\n\n# PowerShell script blocks\nGet-WinEvent -LogName 'Microsoft-Windows-PowerShell/Operational' |\n  Where-Object Id -eq 4104 | Select-Object -First 10\n```\nWith the built-in `wevtutil`:\n```\nwevtutil qe Security /q:\"*[System[(EventID=4720)]]\" /f:text /c:10\n```\n\n## Cheat-sheet\n```\n4624 logon ok   4625 logon fail   4634 logoff   4648 explicit creds\n4672 admin logon   4688 process   4697/7045 service installed\n4720 user created   4732 added to group   1102 log cleared\n4104 PowerShell script block\nLogon types: 2 local · 3 network · 10 RDP\n4625 SubStatus: 0xC000006A bad pw · 0xC0000064 no user · 0xC0000234 locked\n```",
  "lab": "## Hands-on: reconstruct an intrusion from events\n```\n09:58:01  4625  Account: admin      SrcIP: 203.0.113.9  Type: 3  SubStatus: 0xC0000064\n09:58:02  4625  Account: test       SrcIP: 203.0.113.9  Type: 3  SubStatus: 0xC0000064\n09:58:04  4625  Account: j.smith    SrcIP: 203.0.113.9  Type: 3  SubStatus: 0xC000006A\n...       (412 more 4625s from 203.0.113.9)\n10:04:40  4624  Account: j.smith    SrcIP: 203.0.113.9  Type: 10\n10:04:41  4672  Account: j.smith\n10:06:10  4720  New account: backup2\n10:06:15  4732  backup2 added to Administrators\n10:09:02  7045  Service: xYzQ1   ImagePath: cmd.exe /c \\\\10.0.0.5\\share\\p.exe\n10:31:55  1102  Security log cleared by j.smith\n```\n**Answer these:**\n1. What kind of attack started it, and how do the SubStatus codes help? *(Spraying invalid usernames, then guessing j.smith's password.)*\n2. When and how did the attacker get in? *(10:04:40, over RDP: type 10.)*\n3. What persistence did they create? *(The backup2 admin account and the xYzQ1 service.)*\n4. What did they do last, and why does it matter? *(Cleared the log. Your SIEM copy is now the only evidence.)*\n\n**Bonus:** decode a `powershell -enc` payload in CyberChef with **From Base64**, then **Decode text (UTF-16LE)**.",
  "checkpoint": [
   {
    "q": "Logon type 10 means…",
    "o": [
     "A file share",
     "RDP (remote interactive)",
     "A service",
     "An unlock"
    ],
    "c": 1,
    "e": "Type 10 is RemoteInteractive, i.e. Remote Desktop."
   },
   {
    "q": "SubStatus 0xC0000064 on a 4625 means…",
    "o": [
     "Wrong password",
     "The username doesn't exist",
     "Account locked",
     "Password expired"
    ],
    "c": 1,
    "e": "Many of these across different names suggests password spraying."
   },
   {
    "q": "Which event shows the Security log was cleared?",
    "o": [
     "4624",
     "1102",
     "7045",
     "4720"
    ],
    "c": 1,
    "e": "1102 = audit log cleared, a strong sign of covering tracks."
   },
   {
    "q": "When does 4688 include the full command line?",
    "o": [
     "When Sysmon is installed",
     "When the command-line auditing policy is enabled",
     "Always",
     "Never"
    ],
    "c": 1,
    "e": "Process creation command lines require a specific audit policy to be turned on."
   },
   {
    "q": "A 7045 for service 'xYzQ1' running cmd.exe /c suggests…",
    "o": [
     "Windows Update",
     "PsExec-style lateral movement or persistence",
     "A printer driver",
     "A logoff"
    ],
    "c": 1,
    "e": "Random service names launching cmd are typical of remote execution tools."
   }
  ]
 },
 "bt-4": {
  "source": "Microsoft Learn: Sysmon (Sysinternals); olafhartong/sysmon-modular",
  "theory": "## Sysmon: far better visibility on Windows\n**Sysmon** (System Monitor) is a free Microsoft Sysinternals tool that runs as a driver and service. It logs detailed activity to `Microsoft-Windows-Sysmon/Operational`, controlled by an **XML config** you choose. Native Windows logs tell you *that* things happened; Sysmon tells you *exactly what*, with parent processes, hashes and network detail.\n\n## The Sysmon Event IDs that matter most\n| ID | Event | Why it matters |\n|---|---|---|\n| 1 | Process create | Parent → child chains, full command line, file hashes |\n| 3 | Network connection | Which **process** connected where (must be enabled in config) |\n| 7 | Image loaded | DLL side-loading (noisy, use selectively) |\n| 8 | CreateRemoteThread | Code injection into another process |\n| 10 | ProcessAccess | Something opening **LSASS** = credential dumping |\n| 11 | FileCreate | Payloads being dropped |\n| 12/13 | Registry key create/delete, value set | Run-key persistence |\n| 22 | DNS query | Which **process** looked up which domain |\n| 4/16 | Sysmon state / config change | Someone tampering with Sysmon itself |\n\n## The power of ProcessGuid\nEvery Sysmon event for a process carries the same **ProcessGuid**. Find a suspicious Event 1, then pivot to Events 3, 11 and 22 with the same GUID to see everything that process did.\n\n## Choosing a config\n- **SwiftOnSecurity/sysmon-config** is well commented and great for learning, but hasn't been updated since 2021.\n- **olafhartong/sysmon-modular** is actively maintained, ATT&CK-mapped, and offers a \"balanced\" profile. Use it as your baseline. Its own README notes that ATT&CK mappings show useful telemetry, not guaranteed detection.",
  "commands": "## Managing Sysmon (admin command prompt)\n```\nsysmon64 -accepteula -i config.xml    # install with a config\nsysmon64 -c config.xml                # update the config\nsysmon64 -c                           # print the current config\nsysmon64 -u                           # uninstall\n```\nRead events in PowerShell:\n```powershell\nGet-WinEvent -LogName 'Microsoft-Windows-Sysmon/Operational' -MaxEvents 20\nGet-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=10} |\n  Where-Object { $_.Message -match 'lsass.exe' }\n```\n\n## Cheat-sheet\n```\n1 process   3 network   7 image load   8 remote thread\n10 process access (LSASS!)   11 file create   12/13 registry\n22 DNS query   4/16 Sysmon tampering\nPivot on ProcessGuid across event types\nConfig: sysmon-modular (maintained) > SwiftOnSecurity (2021, learning)\n```",
  "lab": "## Hands-on: spot the malicious process\nThree Sysmon Event 1 entries:\n```\nA) ParentImage: C:\\Windows\\explorer.exe\n   Image:       C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe\n\nB) ParentImage: C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE\n   Image:       C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe\n   CommandLine: powershell -nop -w hidden -enc SQBFAFgAIAAoAE4AZQB3AC0ATwBi...\n\nC) ParentImage: C:\\Windows\\System32\\services.exe\n   Image:       C:\\Windows\\System32\\svchost.exe\n```\n1. Which one is malicious, and why? *(B: Word should never launch a hidden, encoded PowerShell.)*\n2. Which Event IDs would you pivot to next with the same ProcessGuid? *(3 for network connections and 22 for DNS, to find where it called home; 11 for dropped files.)*\n3. Interpret this:\n```\nEvent 10  SourceImage: C:\\Users\\Public\\a.exe  TargetImage: C:\\Windows\\System32\\lsass.exe\n```\n*(An unknown binary in a public folder reading LSASS memory: credential dumping, MITRE T1003.001. Isolate and escalate.)*",
  "checkpoint": [
   {
    "q": "Which Sysmon Event ID records DNS queries?",
    "o": [
     "3",
     "22",
     "11",
     "7"
    ],
    "c": 1,
    "e": "Event 22 records DNS queries along with the process that made them."
   },
   {
    "q": "Which Event ID reveals a process opening LSASS?",
    "o": [
     "1",
     "10",
     "13",
     "4"
    ],
    "c": 1,
    "e": "Event 10 (ProcessAccess) targeting lsass.exe is a classic credential-dumping signal."
   },
   {
    "q": "Which Event ID records a registry value being set (e.g. a Run key)?",
    "o": [
     "11",
     "12",
     "13",
     "8"
    ],
    "c": 2,
    "e": "Event 13 is registry value set; 12 is key create/delete."
   },
   {
    "q": "Which Sysmon config is actively maintained in 2026?",
    "o": [
     "SwiftOnSecurity",
     "sysmon-modular",
     "Both",
     "Neither"
    ],
    "c": 1,
    "e": "SwiftOnSecurity's config was last updated in 2021; sysmon-modular is maintained."
   },
   {
    "q": "Event 8 (CreateRemoteThread) suggests…",
    "o": [
     "A normal program launch",
     "Possible code injection",
     "A DNS lookup",
     "A logoff"
    ],
    "c": 1,
    "e": "Creating a thread inside another process is a common injection technique."
   }
  ]
 },
 "bt-5": {
  "source": "Linux man pages (sshd, journalctl, auditctl, ausearch); Red Hat audit documentation",
  "theory": "## Linux logging for defenders\nYou learned where Linux keeps its logs in the Linux track. Here we use them the way an analyst does: to answer *who got in, what did they do, and how do we catch it next time*.\n\n## Authentication logs\n- **Debian / Ubuntu:** `/var/log/auth.log`\n- **RHEL / Fedora:** `/var/log/secure`\n- **journald-only systems:** `journalctl -u ssh` (or `sshd` on RHEL)\n\n## Reading the story in auth logs\n```\nNov  5 10:01:12 web01 sshd[2211]: Failed password for invalid user admin from 203.0.113.9 port 51122 ssh2\nNov  5 10:04:40 web01 sshd[2299]: Accepted password for deploy from 203.0.113.9 port 51388 ssh2\nNov  5 10:05:02 web01 sudo:   deploy : TTY=pts/0 ; PWD=/home/deploy ; USER=root ; COMMAND=/usr/bin/bash\nNov  5 10:06:10 web01 useradd[2350]: new user: name=backup2, UID=0, GID=0, home=/root, shell=/bin/bash\n```\nLine by line: guessing usernames, then a successful password login as `deploy`, then a root shell via sudo, then a **new account with UID 0**, which is a root-equivalent backdoor.\n\n## auditd: the kernel-level recorder\n**auditd** records events you choose:\n- **File watches (`-w`)**, e.g. any write to `/etc/passwd`.\n- **System call rules (`-a`)**, e.g. every program executed.\n\nIt writes to `/var/log/audit/audit.log`. You search it with **`ausearch`** and summarise it with **`aureport`**. Each rule gets a **key (`-k`)** so you can find its events quickly.\n\nRules added with `auditctl` disappear at reboot. To keep them, put them in a file under `/etc/audit/rules.d/`.",
  "commands": "## Auth log triage\n```\n# Failed logins per source IP (Debian/Ubuntu)\ngrep \"Failed password\" /var/log/auth.log | awk '{print $(NF-3)}' | sort | uniq -c | sort -rn\n\n# Successful logins\ngrep \"Accepted\" /var/log/auth.log\n\n# journald equivalents\njournalctl -u ssh --since \"1 hour ago\"\njournalctl _COMM=sudo --since today\nlast -a ; lastb        # login history / failed logins\n```\n\n## auditd\n```\nauditctl -w /etc/passwd -p wa -k passwd_changes          # watch writes + attribute changes\nauditctl -a always,exit -F arch=b64 -S execve -k exec_log # log every execution\nauditctl -l                                               # list active rules\nausearch -k passwd_changes -i                             # search by key, readable\naureport --auth --summary                                 # authentication summary\n```\n\n## Cheat-sheet\n```\nauth.log (Debian/Ubuntu) · secure (RHEL) · journalctl -u ssh\nFailed password / Accepted password / sudo: ... COMMAND=\nUID=0 on a new account = root-equivalent backdoor\nauditctl -w FILE -p wa -k KEY    ausearch -k KEY -i    aureport\nPersist rules in /etc/audit/rules.d/\n```",
  "lab": "## Hands-on: find the backdoor\nUse the four log lines in the Theory tab (or put them in a file called `auth.log`).\n\n1. Count failed logins per IP:\n```\ngrep \"Failed password\" auth.log | awk '{print $(NF-3)}' | sort | uniq -c\n```\n2. Find the first successful login: who, and from where? *(deploy, from 203.0.113.9.)*\n3. Find the privilege escalation. *(sudo to /usr/bin/bash as root.)*\n4. Find the persistence. *(`backup2` with UID 0.)*\n5. Write the auditd rule that would have alerted on step 4:\n```\nauditctl -w /etc/passwd -p wa -k passwd_changes\n```\n\n**Think:** the attacker logged in with a *password*. What one SSH setting would have stopped this? *(Disable password authentication and use keys only: `PasswordAuthentication no`.)*",
  "checkpoint": [
   {
    "q": "On RHEL, the equivalent of auth.log is…",
    "o": [
     "/var/log/messages",
     "/var/log/secure",
     "/var/log/syslog",
     "/var/log/kern.log"
    ],
    "c": 1,
    "e": "The Red Hat family writes authentication events to /var/log/secure."
   },
   {
    "q": "In auditctl, -p wa watches for…",
    "o": [
     "Reads",
     "Writes and attribute changes",
     "Executions",
     "Nothing"
    ],
    "c": 1,
    "e": "w = write, a = attribute change."
   },
   {
    "q": "Which command searches audit logs by rule key?",
    "o": [
     "aureport -k",
     "ausearch -k",
     "journalctl -k",
     "grep -k"
    ],
    "c": 1,
    "e": "ausearch -k KEY finds events tagged by that rule."
   },
   {
    "q": "A newly created account with UID 0 is…",
    "o": [
     "Normal",
     "A root-equivalent backdoor",
     "A system service account",
     "A guest account"
    ],
    "c": 1,
    "e": "UID 0 has full root powers whatever the account is called."
   },
   {
    "q": "To read SSH logs on a journald-only Ubuntu system:",
    "o": [
     "cat auth.log",
     "journalctl -u ssh",
     "dmesg",
     "lastlog"
    ],
    "c": 1,
    "e": "Without rsyslog, the journal holds the logs; on RHEL the unit is sshd."
   }
  ]
 },
 "bt-6": {
  "source": "Splunk Search Reference; Microsoft Learn KQL; Elastic ECS docs",
  "theory": "## What a SIEM does\nA **SIEM** (Security Information and Event Management) collects logs from everywhere (endpoints, servers, firewalls, cloud, email), then **parses, normalises, indexes, correlates and alerts** on them, and gives analysts a search interface for investigations. Splunk, Microsoft Sentinel, Elastic Security, QRadar and Wazuh are common examples.\n\n## Normalisation: one language for all logs\nEvery vendor names fields differently. Windows calls the source IP `IpAddress`, a firewall calls it `src`. **Normalisation** maps them all to a common schema:\n- **Splunk:** CIM (Common Information Model)\n- **Elastic:** ECS (Elastic Common Schema), e.g. `source.ip`\n- **Microsoft Sentinel:** ASIM\n\nThat's what lets one search cover every data source.\n\n## Watch out: \"KQL\" means two different things\n- **Kusto Query Language** is Microsoft's (Sentinel, Defender, Azure Data Explorer).\n- **Kibana Query Language** is Elastic's.\nThey're unrelated, so always check which one a job ad means.\n\n## How to think about a search\n1. **Filter** to the data you need (index, event code, time).\n2. **Aggregate** (count by source, by user).\n3. **Threshold** (more than N).\n4. **Present** (table of the fields you need).\n\nThe queries in the Commands tab follow that exact shape. Field names depend on which add-ons or connectors are installed, so treat them as starting points for your environment.",
  "commands": "## Splunk SPL\n```\nindex=wineventlog EventCode=4625\n| stats count AS failures BY Source_Network_Address, Account_Name\n| where failures > 10 | sort - failures\n```\nBrute force that succeeded:\n```\nindex=wineventlog (EventCode=4625 OR EventCode=4624)\n| stats count(eval(EventCode=4625)) AS failures, count(eval(EventCode=4624)) AS successes BY Source_Network_Address\n| where failures > 20 AND successes > 0\n```\nNew accounts and group changes:\n```\nindex=wineventlog (EventCode=4720 OR EventCode=4732)\n| table _time, host, EventCode, Account_Name, Group_Name\n```\nOffice spawning a shell (Sysmon):\n```\nindex=sysmon EventCode=1 (ParentImage=\"*\\\\WINWORD.EXE\" OR ParentImage=\"*\\\\EXCEL.EXE\")\n  (Image=\"*\\\\powershell.exe\" OR Image=\"*\\\\cmd.exe\" OR Image=\"*\\\\mshta.exe\")\n| table _time, host, User, ParentImage, Image, CommandLine\n```\n\n## Kusto (Microsoft Sentinel / Defender)\n```kusto\nSecurityEvent\n| where EventID == 4625\n| summarize Failures = count() by IpAddress, TargetAccount\n| where Failures > 10\n\nDeviceProcessEvents\n| where InitiatingProcessFileName in~ (\"winword.exe\",\"excel.exe\")\n| where FileName in~ (\"powershell.exe\",\"cmd.exe\",\"mshta.exe\")\n```\n\n## Elastic (Kibana KQL, ECS fields)\n```\nevent.code:1 and process.parent.name:(\"WINWORD.EXE\" or \"EXCEL.EXE\") and process.name:(\"powershell.exe\" or \"cmd.exe\")\n```\n\n## Cheat-sheet\n```\nSPL:   search | stats count by X | where count>N | sort - count | table\nKusto: Table | where | summarize count() by X | project\nin~  = case-insensitive set match (Kusto)\nNormalise: CIM (Splunk) · ECS (Elastic) · ASIM (Sentinel)\nPattern: filter -> aggregate -> threshold -> present\n```",
  "lab": "## Hands-on: write the query\nFor each question, write a search in **SPL** and in **Kusto**, using the examples in the Commands tab as your guide.\n\n1. Which source IPs had more than 10 failed logons today?\n2. Did any of those IPs also log on successfully?\n3. Which accounts were created in the last 24 hours?\n4. Did any Office application start PowerShell, cmd or mshta?\n\n**Check yourself:** compare your answers with the Commands tab, then ask Sentinel to review one of your queries.\n\n**Go further (optional, local install):** Splunk's free **Boss of the SOC (BOTS)** datasets (CC0 public domain, github.com/splunk/botsv3) load into a free local Splunk instance and give you a full, realistic attack to hunt through.",
  "checkpoint": [
   {
    "q": "In a SIEM, normalisation means…",
    "o": [
     "Compressing logs",
     "Mapping different vendors' fields to a common schema",
     "Deleting duplicates",
     "Encrypting logs"
    ],
    "c": 1,
    "e": "Normalisation (CIM, ECS, ASIM) lets one search cover every data source."
   },
   {
    "q": "Which SPL command aggregates results?",
    "o": [
     "table",
     "stats",
     "rex",
     "eval"
    ],
    "c": 1,
    "e": "stats counts, sums and groups. table only displays fields."
   },
   {
    "q": "In Kusto, in~ means…",
    "o": [
     "A case-sensitive match",
     "A case-insensitive set match",
     "A regex",
     "Not in"
    ],
    "c": 1,
    "e": "The tilde makes the set match case-insensitive."
   },
   {
    "q": "In Microsoft Sentinel, 'KQL' means…",
    "o": [
     "Kibana Query Language",
     "Kusto Query Language",
     "Kafka Query Language",
     "Key Query Language"
    ],
    "c": 1,
    "e": "Sentinel uses Kusto. Kibana's KQL is a different, unrelated language."
   },
   {
    "q": "Excel spawning mshta.exe most likely indicates…",
    "o": [
     "Printing",
     "A malicious macro",
     "A software update",
     "Normal use"
    ],
    "c": 1,
    "e": "Office launching script hosts is a hallmark of malicious documents."
   }
  ]
 },
 "bt-7": {
  "source": "SigmaHQ Sigma specification & docs; pySigma; sigma-cli (Detection Rule License)",
  "theory": "## Detection engineering: write once, run anywhere\nEvery SIEM has its own query language. **Sigma** solves that: you write a detection once in a simple **YAML** format, then convert it into SPL, Kusto, Elastic or others. It's the standard way detection engineers share rules, and the public SigmaHQ repository holds thousands of them.\n\n## Anatomy of a Sigma rule\n- **title** (the only required field), plus optional `id`, `status`, `description`, `references`, `author`, `date`, `tags`.\n- **logsource:** which data the rule applies to (`category: process_creation`, `product: windows`).\n- **detection:** named **selections**, plus a **condition** that combines them.\n- **falsepositives:** known benign causes.\n- **level:** informational, low, medium, high or critical.\n\n## Value modifiers\n- `|endswith`, `|startswith`, `|contains`\n- `|all` (every listed value must match)\n- `|re` (regex), `|cidr` (IP ranges), `|base64offset`\n\n## Converting rules\n**sigma-cli** drives the **pySigma** library (which replaced the old `sigmac`). You pick:\n- a **backend** (the target: Splunk, Elasticsearch, Microsoft, QRadar…)\n- a **processing pipeline** that maps field names for your data (e.g. `sysmon`)\n\n## Tagging with MITRE ATT&CK\nTags like `attack.t1059.001` link a rule to a technique. **ATT&CK v19 (April 2026)** retired the \"Defense Evasion\" tactic and split it into **Stealth** and **Defense Impairment**, so old rules tagged `defense_evasion` need re-mapping. **v20 (October 2026)** is the current version. SigmaHQ is also moving from underscores to hyphens in tactic tags (`initial_access` → `initial-access`), so match the format of the release you use.",
  "commands": "## A complete Sigma rule\n```yaml\ntitle: Office Application Spawning a Script Interpreter\nid: 6f1a1b7e-3c1d-4a3e-9e8b-2b6c5d0a9f11\nstatus: experimental\ndescription: Detects Office apps launching shells or script hosts, typical of malicious macros.\nauthor: Hirasa Training\ndate: 2026-11-05\ntags:\n  - attack.initial-access\n  - attack.t1566.001\n  - attack.execution\n  - attack.t1059\nlogsource:\n  category: process_creation\n  product: windows\ndetection:\n  selection_parent:\n    ParentImage|endswith:\n      - '\\WINWORD.EXE'\n      - '\\EXCEL.EXE'\n      - '\\POWERPNT.EXE'\n      - '\\OUTLOOK.EXE'\n  selection_child:\n    Image|endswith:\n      - '\\powershell.exe'\n      - '\\cmd.exe'\n      - '\\wscript.exe'\n      - '\\mshta.exe'\n  condition: selection_parent and selection_child\nfalsepositives:\n  - Legitimate add-ins that call scripts\nlevel: high\n```\n\n## Converting with sigma-cli\n```\npipx install sigma-cli\nsigma plugin list -t backend\nsigma plugin install splunk\nsigma list pipelines splunk\nsigma convert -t splunk -p sysmon rule.yml\n```\n\n## Cheat-sheet\n```\nRequired: title          logsource: category / product / service\ndetection: selections + condition (and / or / not / 1 of selection_*)\nModifiers: |contains |endswith |startswith |all |re |cidr\nsigma convert -t <backend> -p <pipeline> rule.yml\nTags: attack.tXXXX ; re-map defense_evasion after ATT&CK v19\n```",
  "lab": "## Hands-on: write your own rule\n**Goal:** detect `certutil.exe` being used to download a file (a well-known \"living off the land\" trick).\n\nFill in the blanks:\n```yaml\ntitle: Certutil Used to Download a File\nlogsource:\n  category: process_creation\n  product: windows\ndetection:\n  selection:\n    Image|endswith: '\\certutil.exe'\n    CommandLine|contains|all:\n      - 'urlcache'\n      - 'http'\n  condition: selection\nlevel: high\n```\n1. Why `|contains|all` rather than `|contains`? *(Both strings must appear. Either alone would fire on harmless uses.)*\n2. Translate it by hand into SPL:\n```\nindex=sysmon EventCode=1 Image=\"*\\\\certutil.exe\" CommandLine=\"*urlcache*\" CommandLine=\"*http*\"\n```\n3. Look up `certutil` on **lolbas-project.github.io** and find its ATT&CK technique. Then check which tactic it belongs to in ATT&CK v20.\n4. Ask Sentinel to review your rule's false positives.",
  "checkpoint": [
   {
    "q": "Which Sigma field is mandatory?",
    "o": [
     "author",
     "title",
     "references",
     "falsepositives"
    ],
    "c": 1,
    "e": "title is the only required field; everything else is optional but recommended."
   },
   {
    "q": "Which tool converts Sigma rules using pySigma?",
    "o": [
     "sigmac",
     "sigma-cli",
     "yarGen",
     "Chainsaw"
    ],
    "c": 1,
    "e": "sigma-cli is the current converter; sigmac is legacy."
   },
   {
    "q": "In sigma convert, -p sysmon sets…",
    "o": [
     "The backend",
     "A processing pipeline",
     "The output format",
     "The level"
    ],
    "c": 1,
    "e": "Pipelines map Sigma's generic field names to your actual data."
   },
   {
    "q": "|contains|all means…",
    "o": [
     "Any value can match",
     "All listed values must match",
     "A regex",
     "An exact match"
    ],
    "c": 1,
    "e": "Every value in the list must appear in the field."
   },
   {
    "q": "After ATT&CK v19, a rule tagged with Defense Evasion should be…",
    "o": [
     "Deleted",
     "Re-mapped to Stealth or Defense Impairment",
     "Left alone",
     "Changed to Execution"
    ],
    "c": 1,
    "e": "v19 split Defense Evasion into two new tactics."
   }
  ]
 },
 "bt-8": {
  "source": "Wireshark User's Guide & Display Filter Reference; MITRE ATT&CK",
  "theory": "## Network forensics: what went over the wire\nA packet capture (**pcap**) records the actual traffic. When logs are missing or untrustworthy, the network tells the truth. **Wireshark** is the standard tool; `tshark` is its command-line version.\n\n## Capture filters vs display filters\n- **Capture filters** (BPF syntax, e.g. `host 10.0.0.5`) decide what gets *recorded*.\n- **Display filters** (Wireshark syntax) decide what you *see* in a capture you already have. These are what analysts use all day.\n\n## The display filters to know\n- `ip.addr == 10.0.0.5` (either direction)\n- `tcp.port == 443`\n- `http.request` and `http.request.method == \"POST\"`\n- `dns` and `dns.qry.name contains \"example\"`\n- `tcp.flags.syn == 1 && tcp.flags.ack == 0` (connection attempts or a SYN scan)\n- `frame contains \"password\"`\n\n## Wireshark features that do the heavy lifting\n- **Follow → TCP Stream:** reconstructs a whole conversation as readable text.\n- **Statistics → Conversations:** every pair of hosts with bytes sent each way. **Sort by bytes to find exfiltration.**\n- **Statistics → Endpoints** and **Protocol Hierarchy:** who's talking and with what.\n- **Statistics → I/O Graph:** regular spikes reveal **beaconing**.\n\n## What attacks look like on the wire\n- **Beaconing (command and control):** a host contacts the same destination at regular intervals (e.g. every 60 seconds, give or take some jitter), with similar small packet sizes, for a long time.\n- **Exfiltration:** large **outbound** transfers to unusual destinations, at odd hours, or over unusual protocols (DNS, ICMP).\n- **Scanning:** many SYNs to many ports or hosts, mostly unanswered or reset.",
  "commands": "## tshark (command-line Wireshark)\n```\n# All HTTP requests: source, host and URI\ntshark -r capture.pcap -Y \"http.request\" -T fields -e ip.src -e http.host -e http.request.uri\n\n# TCP conversation summary (find big talkers)\ntshark -r capture.pcap -q -z conv,tcp\n\n# Traffic per 60-second interval (spot beaconing)\ntshark -r capture.pcap -q -z io,stat,60\n\n# DNS queries\ntshark -r capture.pcap -Y dns -T fields -e dns.qry.name\n```\n\n## Cheat-sheet\n```\nip.addr == X   tcp.port == N   http.request   dns\ntcp.flags.syn==1 && tcp.flags.ack==0   -> scans / connection attempts\nframe contains \"text\"\nFollow TCP Stream = read the conversation\nStatistics > Conversations, sorted by bytes = exfiltration\nI/O Graph regular spikes = beaconing\nCapture filter (BPF) != display filter\n```",
  "lab": "## Hands-on: read three exhibits\n**Exhibit 1: packet times to one destination**\n```\n10.0.0.12 -> 198.51.100.23:443   10:00:00\n10.0.0.12 -> 198.51.100.23:443   10:00:59.8\n10.0.0.12 -> 198.51.100.23:443   10:02:00.1\n10.0.0.12 -> 198.51.100.23:443   10:03:00.2\n```\nWhat is this? *(Beaconing every ~60 seconds: likely command and control.)*\n\n**Exhibit 2: Statistics → Conversations**\n```\nAddress A      Address B       Bytes A->B    Bytes B->A\n10.0.0.12      203.0.113.80    1.8 GB        12 KB\n10.0.0.15      10.0.0.1        4 MB          9 MB\n```\nWhat stands out? *(1.8 GB out and almost nothing back: exfiltration.)*\n\n**Exhibit 3: Follow TCP Stream**\n```\nPOST /upload.php HTTP/1.1\nHost: 203.0.113.80\nContent-Disposition: form-data; name=\"f\"; filename=\"finance_q3.zip\"\n```\nWhat was taken? *(finance_q3.zip, sent to 203.0.113.80.)*\n\n**Go further (isolated VM only):** malware-traffic-analysis.net publishes real pcaps with written answers. Some contain live malware, so never open them on your main machine.",
  "checkpoint": [
   {
    "q": "Which display filter shows only HTTP requests?",
    "o": [
     "http.response",
     "http.request",
     "tcp.port==80",
     "http"
    ],
    "c": 1,
    "e": "http.request isolates client requests."
   },
   {
    "q": "tcp.flags.syn==1 && tcp.flags.ack==0 shows…",
    "o": [
     "Established sessions",
     "Connection attempts and scans",
     "Resets",
     "DNS"
    ],
    "c": 1,
    "e": "A SYN without ACK is the first packet of a connection attempt."
   },
   {
    "q": "The fastest way to find a 2 GB upload is…",
    "o": [
     "Follow TCP Stream",
     "Statistics → Conversations sorted by bytes",
     "Expert Info",
     "Colouring rules"
    ],
    "c": 1,
    "e": "Conversations shows bytes per host pair, so large outbound transfers stand out."
   },
   {
    "q": "Beaconing looks like…",
    "o": [
     "Random timing",
     "Regular intervals with similar sizes",
     "One huge transfer",
     "ARP traffic"
    ],
    "c": 1,
    "e": "Malware checks in on a schedule, producing a steady rhythm."
   },
   {
    "q": "The filter ip.addr == 10.0.0.5 matches…",
    "o": [
     "Source only",
     "Destination only",
     "Either direction",
     "The MAC address"
    ],
    "c": 2,
    "e": "ip.addr matches packets where the address is source or destination."
   }
  ]
 },
 "bt-9": {
  "source": "RFC 5322, RFC 7208 (SPF), RFC 6376 (DKIM), RFC 9989 (DMARC, May 2026); CyberChef",
  "theory": "## Phishing is still the number one way in\nMost intrusions begin with an email. A blue-team analyst needs to tell, quickly and safely, whether a reported email is malicious, who else got it, and whether anyone fell for it.\n\n## Reading the headers\n**Received headers:** each mail server that handles a message adds one **at the top**. So you read them **bottom-up** to follow the path from sender to you. Only the headers added by **your own** servers can be trusted; anything below could be forged.\n\n**Authentication-Results:** your mail server's verdict on three checks:\n- **SPF:** is the sending IP allowed to send for the *envelope* domain (the Return-Path)?\n- **DKIM:** does the cryptographic signature verify for the `d=` domain?\n- **DMARC:** did SPF or DKIM pass **and align** with the visible **From** domain?\n\nThat last word matters: SPF can pass for an attacker's own bulk-mail domain while the From line shows your bank. **DMARC fails** because the domains don't align.\n\n**New in 2026:** DMARC is now defined by **RFC 9989** (May 2026), replacing RFC 7489. Records still start `v=DMARC1`.\n\n## Other header red flags\n- **Return-Path differs from From:** common with legitimate mailing services, suspicious when DMARC also fails.\n- **Reply-To points to a free-mail address** (e.g. gmail.com) while From is a company: a classic business email compromise sign.\n- Urgency, threats or payment changes in the subject and body.\n\n## Links and attachments, safely\n- Never click from your own workstation. Expand shorteners and check for look-alike domains.\n- Use **urlscan.io** (set the scan to Unlisted or Private) to see the page without visiting it.\n- For attachments, look up the **hash** on VirusTotal first. Uploading a file shares it with other researchers, so don't upload confidential documents.\n- High-risk attachment types: `.pdf.exe` double extensions, `.iso`, `.lnk`, `.one`, `.html` (HTML smuggling), macro-enabled `.docm`.\n\n## Defang before you share\nWrite indicators so they can't be clicked: `hxxps://evil[.]example`, `198.51.100[.]23`. CyberChef has \"Defang URL\" and \"Defang IP Addresses\" operations.",
  "commands": "## Pulling the key headers from a saved email\n```\ngrep -iE \"^(Received|Return-Path|From|Reply-To|Authentication-Results|Message-ID|Subject):\" suspicious.eml\n```\n\n## Checking the sender's DNS records\n```\ndig TXT example.com              # SPF record (v=spf1 ...)\ndig TXT _dmarc.example.com       # DMARC policy (v=DMARC1; p=...)\ndig TXT selector._domainkey.example.com   # DKIM public key\n```\n\n## Hashing an attachment (look up the hash, don't upload)\n```\nsha256sum invoice.pdf            # Linux\nGet-FileHash invoice.pdf         # Windows PowerShell\n```\n\n## Cheat-sheet\n```\nRead Received headers BOTTOM-UP; trust only your own servers' lines\nSPF  = sending IP allowed for envelope domain\nDKIM = signature valid for d= domain\nDMARC = SPF or DKIM passes AND aligns with From   (RFC 9989, 2026)\nFree-mail Reply-To on corporate From = BEC sign\nHash lookup before upload · urlscan Unlisted · defang IOCs\n```",
  "lab": "## Hands-on: analyse a reported email\n```\nReceived: from mx.victim.example (10.1.1.5) by mail.victim.example ...\nReceived: from smtp.mailer-bulk.example (198.51.100.23) by mx.victim.example ...\nAuthentication-Results: mx.victim.example; spf=pass smtp.mailfrom=mailer-bulk.example; dkim=none; dmarc=fail (p=reject) header.from=victim-bank.com\nReturn-Path: <bounce@mailer-bulk.example>\nFrom: \"Victim Bank Security\" <security@victim-bank.com>\nReply-To: verify.victimbank@gmail.com\nSubject: Urgent: account locked\n```\n1. What is the originating IP? *(198.51.100.23, from the lowest Received line added by our own MX.)*\n2. SPF passed. Why did DMARC still fail? *(SPF passed for mailer-bulk.example, which doesn't align with victim-bank.com in the From, and there's no DKIM.)*\n3. What's the Reply-To trick? *(Replies go to a Gmail address the attacker controls.)*\n4. Defang the indicators. *(198.51.100[.]23, mailer-bulk[.]example, verify.victimbank[@]gmail[.]com.)*\n5. Write the L1 ticket: verdict, indicators, and actions (find other recipients, purge the message, block the sender, check whether anyone replied or clicked).",
  "checkpoint": [
   {
    "q": "How do you read Received headers?",
    "o": [
     "Top-down",
     "Bottom-up",
     "Alphabetically",
     "Only the first one"
    ],
    "c": 1,
    "e": "Each server adds a header on top, so the path starts at the bottom."
   },
   {
    "q": "SPF passes but DMARC fails. The most likely reason is…",
    "o": [
     "DKIM is broken",
     "The SPF domain doesn't align with the From domain",
     "A forged Received header",
     "A TLS error"
    ],
    "c": 1,
    "e": "DMARC needs alignment with the visible From domain, not just any pass."
   },
   {
    "q": "A free-mail Reply-To on a corporate From address suggests…",
    "o": [
     "A newsletter",
     "Business email compromise / phishing",
     "A mailing list",
     "DKIM signing"
    ],
    "c": 1,
    "e": "Attackers route replies to an inbox they control."
   },
   {
    "q": "Before uploading an attachment to VirusTotal you should…",
    "o": [
     "Rename it",
     "Look up its hash first and consider confidentiality",
     "Zip it",
     "Email IT"
    ],
    "c": 1,
    "e": "Uploads are shared with other users; a hash lookup reveals nothing."
   },
   {
    "q": "Which RFC now defines DMARC (2026)?",
    "o": [
     "RFC 7489",
     "RFC 7208",
     "RFC 9989",
     "RFC 6376"
    ],
    "c": 2,
    "e": "RFC 9989 replaced RFC 7489 in May 2026. 7208 is SPF and 6376 is DKIM."
   }
  ]
 },
 "bt-10": {
  "source": "RFC 3227; NIST SP 800-86; Volatility 3 documentation; David Bianco's Pyramid of Pain",
  "theory": "## Collecting evidence the right way\nDigital forensics means collecting and examining evidence in a way that stays **trustworthy**, whether for an internal report or a court.\n\n## Order of volatility (RFC 3227)\nCollect the evidence that disappears fastest **first**:\n1. CPU registers and cache\n2. Routing table, ARP cache, process table, kernel statistics, **memory (RAM)**\n3. Temporary file systems\n4. Disk\n5. Remote logging and monitoring data\n6. Physical configuration and network topology\n7. Archival media (backups)\n\nIn practice: **capture memory before you touch the disk or power anything off.**\n\n## Chain of custody and integrity\n- **Chain of custody:** a record of who had the evidence, what they did, when (UTC) and why, at every hand-off.\n- **Hashing:** hash evidence when you acquire it and again when you analyse it. Matching **SHA-256** hashes prove it hasn't changed. (MD5 and SHA-1 are broken for this purpose.)\n- Always work on **copies**, and use write-blockers for physical disks.\n\n## Memory forensics with Volatility 3\nRAM holds what disks don't: running processes, network connections, injected code and decrypted strings. **Volatility 3** analyses memory images. Key Windows plugins:\n- `windows.pslist` lists processes from the active process list.\n- `windows.psscan` finds hidden or exited processes.\n- `windows.pstree` shows parent → child relationships (where anomalies jump out).\n- `windows.cmdline` shows each process's command line.\n- `windows.netscan` lists network connections found in memory.\n- `windows.malware.malfind` finds memory regions that look like injected code. **Note:** this used to be called `windows.malfind`; the old name is deprecated in current Volatility 3.\n\n## Threat hunting\nHunting means **looking for attackers your alerts missed**, starting from a hypothesis:\n- *\"Attackers are using scheduled tasks for persistence on our servers.\"*\n- *\"A host is beaconing to a rare domain.\"*\n\nThen: gather the data → investigate → turn what you find into a **new detection**.\n\n## The Pyramid of Pain\nHow much it hurts an attacker when you detect each kind of indicator, from easiest to change to hardest:\n**hash values → IP addresses → domain names → network/host artifacts → tools → TTPs (tactics, techniques and procedures)**\n\nBlocking a hash costs the attacker seconds. Detecting their **behaviour** forces them to change how they operate. Aim high on the pyramid.",
  "commands": "## Integrity\n```\nsha256sum evidence.raw > evidence.sha256      # record the hash\nsha256sum -c evidence.sha256                  # verify later\nGet-FileHash evidence.raw -Algorithm SHA256   # Windows\n```\n\n## Volatility 3\n```\nvol -f mem.raw windows.info\nvol -f mem.raw windows.pslist\nvol -f mem.raw windows.psscan\nvol -f mem.raw windows.pstree\nvol -f mem.raw windows.cmdline\nvol -f mem.raw windows.netscan\nvol -f mem.raw windows.malware.malfind --pid 3390\n```\n\n## Cheat-sheet\n```\nOrder of volatility: registers -> memory -> temp FS -> disk -> remote logs -> archives\nCapture memory BEFORE shutdown\nSHA-256 at acquisition and analysis; work on copies\nChain of custody: who / what / when (UTC) / why\npslist · psscan (hidden) · pstree (parents) · cmdline · netscan · malware.malfind\nPyramid of Pain: hashes < IPs < domains < artifacts < tools < TTPs\n```",
  "lab": "## Hands-on: memory triage and a hunt\n**Part 1: order the evidence (most volatile first).** Disk image, RAM, backup tapes, ARP cache, SIEM logs, CPU cache, `/tmp` contents, network diagram.\n*(CPU cache → ARP cache / RAM → /tmp → disk image → SIEM logs → network diagram → backup tapes.)*\n\n**Part 2: read Volatility output.**\n```\nwindows.pstree:\n  WINWORD.EXE (2140)\n    powershell.exe (3312)\n      rundll32.exe (3390)\n\nwindows.netscan:\n  rundll32.exe  3390  10.0.0.12:50122 -> 203.0.113.80:443  ESTABLISHED\n\nwindows.malware.malfind:\n  PID 3390 rundll32.exe  Protection: PAGE_EXECUTE_READWRITE\n  4d 5a 90 00 03 00 00 00  MZ......\n```\nWrite a five-line finding. *(Word spawned PowerShell, which spawned rundll32; rundll32 holds an executable region beginning with an MZ header, which means injected code; and it has a live connection to 203.0.113.80:443. Likely a malicious document leading to an implant with C2.)*\n\n**Part 3: climb the pyramid.** Place these on the Pyramid of Pain: the file hash, 203.0.113.80, the domain it resolved from, \"Office spawning rundll32\". Then write one hunt hypothesis based on the **behaviour**, not the hash.",
  "checkpoint": [
   {
    "q": "What should you collect first?",
    "o": [
     "The disk",
     "Memory (RAM)",
     "Backup tapes",
     "Remote logs"
    ],
    "c": 1,
    "e": "Memory is far more volatile than disk and is lost at shutdown."
   },
   {
    "q": "Matching SHA-256 hashes prove the evidence is…",
    "o": [
     "Malicious",
     "Unaltered",
     "Fully documented",
     "Encrypted"
    ],
    "c": 1,
    "e": "Hashes prove integrity: the data hasn't changed since acquisition."
   },
   {
    "q": "Which Volatility plugin shows parent/child process relationships?",
    "o": [
     "windows.netscan",
     "windows.pstree",
     "windows.info",
     "windows.handles"
    ],
    "c": 1,
    "e": "pstree draws the process tree, where odd parents stand out."
   },
   {
    "q": "What is the current name of Volatility 3's malfind plugin?",
    "o": [
     "windows.malfind only",
     "windows.malware.malfind",
     "malfind.v3",
     "windows.inject"
    ],
    "c": 1,
    "e": "windows.malfind is deprecated in favour of windows.malware.malfind."
   },
   {
    "q": "What sits at the top of the Pyramid of Pain?",
    "o": [
     "Hash values",
     "IP addresses",
     "TTPs",
     "Domain names"
    ],
    "c": 2,
    "e": "Detecting behaviour (TTPs) forces attackers to change how they operate."
   }
  ]
 }
});
