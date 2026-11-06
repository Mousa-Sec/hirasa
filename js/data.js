window.HIRASA_DATA = {
 "tracks": [
  {
   "id": "net",
   "eyebrow": "FOUNDATION",
   "name": "Networking",
   "icon": "net",
   "blurb": "See a network clearly: the boxes, the addresses, and the path a packet takes.",
   "topics": "switches · routing · subnets · ports · DNS · packet capture",
   "helps": "CompTIA Network+ · Cisco CCNA",
   "roles": [
    "Every blue-team role builds on this"
   ],
   "intro": "Networking is the bedrock. Every alert you'll ever triage is traffic between machines, so learn to read the path first.",
   "levels": {
    "Foundations": [
     {
      "id": "net-1",
      "title": "What is a network?",
      "mins": 6
     },
     {
      "id": "net-2",
      "title": "The three boxes: switch, router, subnet",
      "mins": 10
     },
     {
      "id": "net-3",
      "title": "Build & ping: drive a live network",
      "mins": 12
     },
     {
      "id": "net-4",
      "title": "IP addresses & subnets, for real",
      "mins": 10
     },
     {
      "id": "net-4b",
      "title": "Ports, protocols & the OSI model",
      "mins": 9
     }
    ],
    "Core": [
     {
      "id": "net-5",
      "title": "VLANs & network segmentation",
      "mins": 10
     },
     {
      "id": "net-6",
      "title": "NAT, firewalls & the network edge",
      "mins": 10
     },
     {
      "id": "net-7",
      "title": "Reading packets",
      "mins": 12
     },
     {
      "id": "net-8",
      "title": "DNS, DHCP & ARP: the glue",
      "mins": 12
     }
    ]
   }
  },
  {
   "id": "linux",
   "eyebrow": "FOUNDATION",
   "name": "Linux & the shell",
   "icon": "linux",
   "blurb": "Live on the command line: the ground every investigation stands on.",
   "topics": "filesystem · shell · grep & find · permissions · systemd · logs",
   "helps": "CompTIA Linux+ · LPI Linux Essentials",
   "roles": [
    "Core skill for SOC & DFIR work"
   ],
   "intro": "Servers, security tools and most attacker activity live on Linux. Comfort at the shell is expected in every blue-team interview.",
   "levels": {
    "Foundations": [
     {
      "id": "lx-1",
      "title": "The Linux filesystem (FHS)",
      "mins": 15
     },
     {
      "id": "lx-2",
      "title": "The shell & your first commands",
      "mins": 18
     }
    ],
    "Core": [
     {
      "id": "lx-3",
      "title": "Finding things: grep, find & pipes",
      "mins": 20
     },
     {
      "id": "lx-4",
      "title": "Users, permissions & sudo",
      "mins": 22
     },
     {
      "id": "lx-5",
      "title": "Processes, services & systemd",
      "mins": 20
     }
    ],
    "Applied": [
     {
      "id": "lx-6",
      "title": "Logs & anti-forensics",
      "mins": 20
     }
    ]
   }
  },
  {
   "id": "web",
   "eyebrow": "FOUNDATION",
   "name": "Web & the internet",
   "icon": "web",
   "blurb": "How the web really works, and what attacks on it look like in your logs.",
   "topics": "HTTP · cookies & JWTs · TLS · DNS abuse · OWASP 2025 · access logs",
   "helps": "CompTIA Security+ · CySA+",
   "roles": [
    "Foundation for web & SOC analysis"
   ],
   "intro": "Web apps are the most attacked surface on the internet. Defenders who can read HTTP and access logs catch attacks others miss.",
   "levels": {
    "Foundations": [
     {
      "id": "web-1",
      "title": "How the web works: HTTP",
      "mins": 15
     },
     {
      "id": "web-2",
      "title": "Cookies, sessions & tokens",
      "mins": 15
     },
     {
      "id": "web-3",
      "title": "HTTPS & TLS without the mystery",
      "mins": 15
     }
    ],
    "Core": [
     {
      "id": "web-4",
      "title": "DNS for defenders",
      "mins": 15
     },
     {
      "id": "web-5",
      "title": "OWASP Top 10:2025, a defender's view",
      "mins": 20
     }
    ],
    "Applied": [
     {
      "id": "web-6",
      "title": "Reading web server logs",
      "mins": 20
     }
    ]
   }
  },
  {
   "id": "blue",
   "eyebrow": "DEFEND",
   "name": "Blue Team: SOC & DFIR",
   "icon": "blue",
   "blurb": "Triage alerts, read the telemetry, investigate incidents, and hunt what the alerts missed.",
   "topics": "SOC · incident response · Windows events · Sysmon · SIEM · Sigma · forensics",
   "helps": "BTL1 · CompTIA CySA+ · Security+",
   "roles": [
    "SOC Analyst",
    "Incident Responder",
    "Threat Hunter",
    "Forensics Analyst",
    "Detection Engineer"
   ],
   "intro": "The defender's craft, and the largest hiring area in cybersecurity. This track follows the work of a SOC from first alert to forensic finding.",
   "levels": {
    "Foundations": [
     {
      "id": "bt-1",
      "title": "What a SOC does",
      "mins": 15
     },
     {
      "id": "bt-2",
      "title": "The incident response lifecycle",
      "mins": 18
     }
    ],
    "Core": [
     {
      "id": "bt-3",
      "title": "Windows Event Logs",
      "mins": 22
     },
     {
      "id": "bt-4",
      "title": "Sysmon",
      "mins": 20
     },
     {
      "id": "bt-5",
      "title": "Linux logging & auditd",
      "mins": 18
     },
     {
      "id": "bt-6",
      "title": "SIEM fundamentals & searching",
      "mins": 22
     }
    ],
    "Applied": [
     {
      "id": "bt-7",
      "title": "Detection engineering with Sigma",
      "mins": 22
     },
     {
      "id": "bt-8",
      "title": "Network forensics with Wireshark",
      "mins": 20
     },
     {
      "id": "bt-9",
      "title": "Phishing analysis",
      "mins": 20
     },
     {
      "id": "bt-10",
      "title": "Forensics & threat-hunting basics",
      "mins": 22
     }
    ]
   }
  }
 ],
 "interview": [
  {
   "id": "fund",
   "icon": "◆",
   "cat": "Fundamentals",
   "qs": [
    {
     "q": "What is the CIA triad?",
     "a": "Confidentiality, integrity and availability. Give a threat to each: data theft (confidentiality), tampering (integrity), and DDoS or ransomware (availability). It's the lens for judging any security decision."
    },
    {
     "q": "What's the difference between an event, an alert and an incident?",
     "a": "An event is anything that happens. An alert is an event a rule flagged as interesting. An incident is a confirmed violation of security policy that needs a response."
    },
    {
     "q": "Explain true positive, false positive and false negative.",
     "a": "TP: malicious and alerted. FP: benign but alerted. FN: malicious but missed, the worst case. Mention benign true positives too: the rule worked, but the activity was authorised."
    },
    {
     "q": "What is the Pyramid of Pain?",
     "a": "A model of how costly indicators are for attackers to change: hashes and IPs are trivial, TTPs are hard. So mature detection focuses on behaviour, not just indicators."
    },
    {
     "q": "What is MITRE ATT&CK, and what changed recently?",
     "a": "A knowledge base of real adversary tactics and techniques. ATT&CK v19 (April 2026) split Defense Evasion into Stealth and Defense Impairment, and v20 (October 2026) is the current version with new AI-related techniques."
    },
    {
     "q": "Symmetric vs asymmetric encryption vs hashing?",
     "a": "Symmetric uses one shared key (AES). Asymmetric uses a key pair (RSA, ECC) for key exchange and signatures. Hashing is one-way and checks integrity (SHA-256)."
    },
    {
     "q": "Why do you want to work in cybersecurity?",
     "a": "They're testing motivation and self-awareness. Give a specific, honest reason (a project, a lab, an incident you studied) and tie it to the role. Avoid generic answers like 'I like hacking'."
    }
   ]
  },
  {
   "id": "siem",
   "icon": "▤",
   "cat": "SIEM & logs",
   "qs": [
    {
     "q": "What does a SIEM do?",
     "a": "Collects logs from many sources, normalises them to a common schema, correlates them, alerts on rules, and retains them for investigation and compliance."
    },
    {
     "q": "Which Windows Event IDs would you check for a suspected compromised account?",
     "a": "4624 and 4625 (with logon types), 4648 explicit credentials, 4672 admin logon, 4720 and 4732 account and group changes, 4688 or Sysmon 1 for processes, and 1102 for log clearing."
    },
    {
     "q": "What's the difference between logon type 3 and logon type 10?",
     "a": "Type 3 is a network logon (e.g. a file share). Type 10 is RemoteInteractive, which means RDP."
    },
    {
     "q": "Write an SPL search for failed logins by source IP.",
     "a": "index=wineventlog EventCode=4625 | stats count by Source_Network_Address | sort - count. Then add a threshold with | where count > 10."
    },
    {
     "q": "Why would you deploy Sysmon if Windows already logs events?",
     "a": "It adds detail native logs lack: full command lines with hashes and parent processes, per-process network connections and DNS queries, and LSASS access for spotting credential dumping."
    },
    {
     "q": "What is Sigma and why use it?",
     "a": "A vendor-neutral YAML format for detection rules. Write once, then convert with sigma-cli (pySigma) to SPL, Kusto, Elastic and others, so detections are portable and shareable."
    },
    {
     "q": "How do you reduce false positives without creating blind spots?",
     "a": "Narrow, documented exclusions (specific hash, path, parent process or user, not whole hosts), add context to rules, and review exclusions regularly."
    }
   ]
  },
  {
   "id": "ir",
   "icon": "⚑",
   "cat": "Incident response scenarios",
   "qs": [
    {
     "q": "You see 500 failed logins, then one success, on one account. What do you do?",
     "a": "Identify the source IP and logon type; use 4625 SubStatus codes to tell spraying from brute force; confirm the 4624 came from the same source; check what happened after login (4672, new processes, new accounts, lateral movement); disable or reset the account, revoke sessions, block the IP, check other accounts; escalate and recommend MFA and lockout policies."
    },
    {
     "q": "A user reports a suspicious email. Walk me through it.",
     "a": "Thank them and ask whether they clicked or entered anything. Get the original .eml. Analyse headers (Received chain, SPF/DKIM/DMARC, Return-Path vs From, Reply-To). Triage links and attachments safely (urlscan, hash lookups). Find other recipients, purge, block indicators. If credentials were entered: reset, revoke sessions, review sign-ins and mailbox rules. Document defanged IOCs."
    },
    {
     "q": "An alert shows WINWORD.EXE spawned powershell -enc. Next steps?",
     "a": "Decode the command (base64, UTF-16LE). Isolate the host. Collect the process tree, network connections and DNS queries. Find the source email and other recipients, then hunt for the C2 indicators across the fleet."
    },
    {
     "q": "A ransom note appears on a file server. What do you do first?",
     "a": "Network-isolate it rather than powering off (memory is evidence) and activate the IR plan. Identify patient zero, preserve evidence, verify backups are clean and offline, reset privileged credentials, and involve legal and communications."
    },
    {
     "q": "Event 1102 appears on a domain controller. How do you treat it?",
     "a": "High severity. Find who cleared the log, recover the events already forwarded to the SIEM, and look for privilege use and persistence. Clearing logs is classic covering-tracks behaviour."
    },
    {
     "q": "A host contacts the same external IP every 60 seconds. What is it and what do you do?",
     "a": "Likely beaconing to command and control. Identify the process (Sysmon 3 and 22), check the destination's reputation, compare with baseline, isolate the host, and hunt for the same destination across the environment."
    },
    {
     "q": "Walk me through the incident response lifecycle.",
     "a": "PICERL: Preparation, Identification, Containment, Eradication, Recovery, Lessons learned. Then show you're current: NIST SP 800-61 Rev. 3 (April 2025) maps incident response onto the six CSF 2.0 Functions."
    },
    {
     "q": "There's a 40 GB upload to cloud storage at 2 a.m. How do you investigate?",
     "a": "Identify the user, host, process and data. Check whether it was approved (change tickets, backup schedules). Review proxy and DLP logs. Contain if unauthorised, and consider an insider threat or compromised account."
    }
   ]
  },
  {
   "id": "net",
   "icon": "⌁",
   "cat": "Network & systems",
   "qs": [
    {
     "q": "Explain the TCP three-way handshake.",
     "a": "SYN, SYN-ACK, ACK. It sets up the connection and sequence numbers. A SYN scan sends the SYN but never completes the handshake."
    },
    {
     "q": "What does HTTPS not hide?",
     "a": "The destination IP, the SNI hostname (unless ECH is used), DNS lookups (unless DoH or DoT), and the timing and volume of traffic."
    },
    {
     "q": "How would you detect DNS tunnelling?",
     "a": "Long, high-entropy subdomain labels; high query volume to one domain; many unique subdomains; unusual numbers of TXT queries. Resolver logs are the best source."
    },
    {
     "q": "Name common ports and their services.",
     "a": "22 SSH, 25 SMTP, 53 DNS, 80/443 HTTP/HTTPS, 88 Kerberos, 135 RPC, 389/636 LDAP/LDAPS, 445 SMB, 3389 RDP."
    },
    {
     "q": "Where are authentication logs on Linux?",
     "a": "/var/log/auth.log on Debian and Ubuntu, /var/log/secure on RHEL and Fedora, or journalctl -u ssh (sshd on RHEL) on journald-only systems."
    },
    {
     "q": "How would you watch /etc/passwd for changes on Linux?",
     "a": "An auditd watch: auditctl -w /etc/passwd -p wa -k passwd_changes, then search with ausearch -k passwd_changes. Persist the rule in /etc/audit/rules.d/."
    },
    {
     "q": "Where does Windows persistence usually hide?",
     "a": "Run keys, services (7045), scheduled tasks (4698), the Startup folder, WMI event subscriptions (Sysmon 19 to 21) and newly created accounts."
    }
   ]
  },
  {
   "id": "beh",
   "icon": "◎",
   "cat": "Behavioural",
   "qs": [
    {
     "q": "You're unsure about an alert and your shift is ending. What do you do?",
     "a": "Don't close it on a guess. Document what you checked and what's open, hand it over or escalate, and flag the urgency to the next shift."
    },
    {
     "q": "Your containment step caused an outage. How do you handle it?",
     "a": "Own it immediately, help fix it, include it honestly in the post-incident review, and propose a process change (e.g. approval steps for disruptive actions)."
    },
    {
     "q": "Explain a security concept to a non-technical person.",
     "a": "They're testing communication. Pick one (phishing, MFA) and use an everyday analogy. Clear beats clever: explaining risk to non-experts is a big part of the job."
    },
    {
     "q": "Tell me about a time you made a mistake.",
     "a": "Use the STAR structure: situation, what went wrong, what you did, what you changed. Show ownership and learning rather than a flawless story."
    },
    {
     "q": "How do you keep your skills current?",
     "a": "Name concrete sources and a habit: a couple of newsletters or blogs, regular labs (e.g. CyberDefenders, KC7), reading incident write-ups, and a home lab you actually maintain."
    }
   ]
  }
 ],
 "tools": [
  {
   "name": "CyberChef",
   "url": "https://gchq.github.io/CyberChef/",
   "cat": "Analysis",
   "cost": "Free",
   "browser": true,
   "desc": "Decode, decrypt and transform data in the browser: base64, hex, JWTs, defanging and hundreds more operations.",
   "lessons": [
    "web-2",
    "web-4",
    "bt-3",
    "bt-9"
   ]
  },
  {
   "name": "LOLBAS Project",
   "url": "https://lolbas-project.github.io/",
   "cat": "Threat knowledge",
   "cost": "Free",
   "browser": true,
   "desc": "Catalogue of legitimate Windows binaries attackers abuse ('living off the land'), with detection ideas.",
   "lessons": [
    "bt-4",
    "bt-7"
   ]
  },
  {
   "name": "GTFOBins",
   "url": "https://gtfobins.github.io/",
   "cat": "Threat knowledge",
   "cost": "Free",
   "browser": true,
   "desc": "How Unix binaries can be abused for shells and privilege escalation; useful for writing Linux detections.",
   "lessons": [
    "lx-4",
    "bt-5"
   ]
  },
  {
   "name": "MITRE ATT&CK Navigator",
   "url": "https://mitre-attack.github.io/attack-navigator/",
   "cat": "Threat knowledge",
   "cost": "Free",
   "browser": true,
   "desc": "Map detections and threat groups onto the ATT&CK matrix to find coverage gaps.",
   "lessons": [
    "bt-7",
    "bt-10"
   ]
  },
  {
   "name": "VirusTotal",
   "url": "https://www.virustotal.com/",
   "cat": "Threat intelligence",
   "cost": "Free tier",
   "browser": true,
   "desc": "Reputation lookups for hashes, URLs, domains and IPs. Search by hash first: uploaded files are shared with others.",
   "lessons": [
    "bt-9",
    "bt-10"
   ],
   "warn": "Don't upload confidential files."
  },
  {
   "name": "urlscan.io",
   "url": "https://urlscan.io/",
   "cat": "Threat intelligence",
   "cost": "Free tier",
   "browser": true,
   "desc": "Safely see what a suspicious URL loads, without visiting it yourself.",
   "lessons": [
    "bt-9"
   ],
   "warn": "Set scans to Unlisted or Private."
  },
  {
   "name": "crt.sh",
   "url": "https://crt.sh/",
   "cat": "Threat intelligence",
   "cost": "Free",
   "browser": true,
   "desc": "Search Certificate Transparency logs to find new certificates for look-alike domains.",
   "lessons": [
    "web-3"
   ]
  },
  {
   "name": "MISP",
   "url": "https://www.misp-project.org/",
   "cat": "Threat intelligence",
   "cost": "Free",
   "browser": false,
   "desc": "Open-source platform for storing and sharing threat indicators between teams.",
   "lessons": [
    "bt-10"
   ]
  },
  {
   "name": "Sysmon",
   "url": "https://learn.microsoft.com/sysinternals/downloads/sysmon",
   "cat": "Monitoring",
   "cost": "Free",
   "browser": false,
   "desc": "Microsoft's free endpoint logger: process, network, DNS and registry detail for Windows.",
   "lessons": [
    "bt-4"
   ]
  },
  {
   "name": "sysmon-modular",
   "url": "https://github.com/olafhartong/sysmon-modular",
   "cat": "Monitoring",
   "cost": "Free",
   "browser": false,
   "desc": "Actively maintained, ATT&CK-mapped Sysmon configuration. A good baseline.",
   "lessons": [
    "bt-4"
   ]
  },
  {
   "name": "Wazuh",
   "url": "https://wazuh.com/",
   "cat": "Monitoring",
   "cost": "Free",
   "browser": false,
   "desc": "Open-source SIEM/XDR with file-integrity monitoring and active response; ideal for a home lab.",
   "lessons": [
    "bt-6"
   ]
  },
  {
   "name": "Security Onion",
   "url": "https://securityonionsolutions.com/",
   "cat": "Monitoring",
   "cost": "Free",
   "browser": false,
   "desc": "Free Linux distribution bundling network and host monitoring tools for a full lab SOC.",
   "lessons": [
    "bt-6",
    "bt-8"
   ]
  },
  {
   "name": "Splunk BOTS datasets",
   "url": "https://github.com/splunk/botsv3",
   "cat": "Practice data",
   "cost": "Free (CC0)",
   "browser": false,
   "desc": "Realistic attack datasets for hunting in a local Splunk install. Public domain.",
   "lessons": [
    "bt-6"
   ]
  },
  {
   "name": "Sigma",
   "url": "https://github.com/SigmaHQ/sigma",
   "cat": "Detection",
   "cost": "Free",
   "browser": true,
   "desc": "The open detection-rule format and thousands of community rules to learn from.",
   "lessons": [
    "bt-7"
   ]
  },
  {
   "name": "sigma-cli",
   "url": "https://github.com/SigmaHQ/sigma-cli",
   "cat": "Detection",
   "cost": "Free",
   "browser": false,
   "desc": "Convert Sigma rules into SPL, Kusto, Elastic and other query languages.",
   "lessons": [
    "bt-7"
   ]
  },
  {
   "name": "Chainsaw",
   "url": "https://github.com/WithSecureLabs/chainsaw",
   "cat": "Detection",
   "cost": "Free",
   "browser": false,
   "desc": "Hunt through Windows event log files fast, running Sigma rules locally.",
   "lessons": [
    "bt-3",
    "bt-7"
   ]
  },
  {
   "name": "YARA",
   "url": "https://virustotal.github.io/yara/",
   "cat": "Detection",
   "cost": "Free",
   "browser": false,
   "desc": "Write pattern rules that identify malware families in files and memory.",
   "lessons": [
    "bt-10"
   ]
  },
  {
   "name": "Wireshark",
   "url": "https://www.wireshark.org/",
   "cat": "Forensics",
   "cost": "Free",
   "browser": false,
   "desc": "The standard packet analyser for reading captures and following conversations.",
   "lessons": [
    "net-7",
    "bt-8"
   ]
  },
  {
   "name": "Volatility 3",
   "url": "https://github.com/volatilityfoundation/volatility3",
   "cat": "Forensics",
   "cost": "Free",
   "browser": false,
   "desc": "Memory forensics framework for finding processes, connections and injected code in RAM images.",
   "lessons": [
    "bt-10"
   ]
  },
  {
   "name": "Autopsy",
   "url": "https://www.autopsy.com/",
   "cat": "Forensics",
   "cost": "Free",
   "browser": false,
   "desc": "Graphical disk forensics built on The Sleuth Kit: timelines, file recovery, keyword search.",
   "lessons": [
    "bt-10"
   ]
  },
  {
   "name": "Velociraptor",
   "url": "https://docs.velociraptor.app/",
   "cat": "Forensics",
   "cost": "Free",
   "browser": false,
   "desc": "Endpoint collection and hunting across many machines at once.",
   "lessons": [
    "bt-10"
   ]
  },
  {
   "name": "Canarytokens",
   "url": "https://canarytokens.org/",
   "cat": "Deception",
   "cost": "Free",
   "browser": true,
   "desc": "Free tripwires (fake files, URLs, keys) that alert you when an intruder touches them.",
   "lessons": [
    "bt-1"
   ]
  },
  {
   "name": "CyberDefenders",
   "url": "https://cyberdefenders.org/",
   "cat": "Practice",
   "cost": "Free tier",
   "browser": true,
   "desc": "Blue-team investigation challenges using real artefacts.",
   "lessons": [
    "bt-10"
   ]
  },
  {
   "name": "KC7",
   "url": "https://kc7cyber.com/",
   "cat": "Practice",
   "cost": "Free",
   "browser": true,
   "desc": "Browser-based cyber investigation game that teaches Kusto (KQL) hunting.",
   "lessons": [
    "bt-6"
   ]
  },
  {
   "name": "Nmap",
   "url": "https://nmap.org/",
   "cat": "Network",
   "cost": "Free",
   "browser": false,
   "desc": "Network discovery and port scanning, useful for auditing your own lab.",
   "lessons": [
    "net-4b"
   ],
   "warn": "Active scanning: only scan networks you own or are authorised to test."
  },
  {
   "name": "malware-traffic-analysis.net",
   "url": "https://www.malware-traffic-analysis.net/",
   "cat": "Practice",
   "cost": "Free",
   "browser": false,
   "desc": "Real packet captures of malware infections, with exercises and answers.",
   "lessons": [
    "bt-8"
   ],
   "warn": "Contains live malware: isolated VM only."
  }
 ],
 "sources": [
  {
   "name": "MITRE ATT&CK",
   "use": "Technique names, IDs and descriptions used throughout the Blue Team track.",
   "lic": "MITRE ATT&CK Terms of Use: free reuse with attribution.",
   "attr": "© The MITRE Corporation. ATT&CK® is reproduced with the permission of The MITRE Corporation.",
   "url": "https://attack.mitre.org/",
   "status": "ok"
  },
  {
   "name": "Splunk Boss of the SOC (BOTS) v1–v3",
   "use": "Recommended 'go further' datasets for SIEM practice.",
   "lic": "CC0-1.0 (public domain dedication), per the splunk/botsv1–v3 repositories.",
   "attr": "Boss of the SOC datasets, Splunk Inc., CC0-1.0.",
   "url": "https://github.com/splunk/botsv3",
   "status": "ok"
  },
  {
   "name": "OTRF Security-Datasets",
   "use": "ATT&CK-mapped attack telemetry for future scenarios.",
   "lic": "MIT License (LICENSE file, Copyright (c) 2021 Open Threat Research Forge). Checked November 2026.",
   "attr": "Security Datasets, Copyright (c) 2021 Open Threat Research Forge, MIT License.",
   "url": "https://github.com/OTRF/Security-Datasets",
   "status": "ok"
  },
  {
   "name": "SigmaHQ",
   "use": "Sigma rule format and example detections.",
   "lic": "Rules: Detection Rule License (DRL) 1.1. Sigma specification and logo: public domain. Checked November 2026.",
   "attr": "Detections based on SigmaHQ rules; credit to the original rule authors under the DRL.",
   "url": "https://github.com/SigmaHQ/sigma",
   "status": "ok"
  },
  {
   "name": "Atomic Red Team",
   "use": "Reference for safe technique simulation in lab exercises.",
   "lic": "MIT License.",
   "attr": "Atomic Red Team © Red Canary, MIT License.",
   "url": "https://github.com/redcanaryco/atomic-red-team",
   "status": "ok"
  },
  {
   "name": "Standards & documentation",
   "use": "Facts in the Web and Blue Team tracks.",
   "lic": "Cited and paraphrased, not copied.",
   "attr": "NIST SP 800-61r3 & CSF 2.0; OWASP Top 10:2025; IETF RFCs 9110, 6265, 7519, 8725, 9846, 9989, 7208, 6376, 3227; Microsoft Learn; Wireshark, Apache, NGINX and Volatility 3 documentation; Filesystem Hierarchy Standard.",
   "url": "https://owasp.org/Top10/2025/",
   "status": "ok"
  },
  {
   "name": "Reem Kufi typeface",
   "use": "The Hirasa wordmark (حراسة) and icon letter; bundled in fonts/ so the logo works offline.",
   "lic": "SIL Open Font License 1.1 (fonts/OFL.txt). Bundled unmodified.",
   "attr": "Reem Kufi, Copyright 2015-2022 The Reem Kufi Project Authors (github.com/aliftype/reem-kufi).",
   "url": "https://github.com/aliftype/reem-kufi",
   "status": "ok"
  },
  {
   "name": "A-poc/BlueTeam-Tools",
   "use": "Inspiration for the Tools page.",
   "lic": "No licence published, so nothing is copied. Hirasa's Tools page is written independently and links to the original.",
   "attr": "Tools page inspired in part by A-poc/BlueTeam-Tools (linked, not reproduced).",
   "url": "https://github.com/A-poc/BlueTeam-Tools",
   "status": "ok"
  }
 ]
};
