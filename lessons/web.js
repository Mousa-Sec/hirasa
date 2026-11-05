Object.assign(window.LESSONS, {
 "net-2": {
  "source": "Networking fundamentals (IEEE 802.1 / IETF RFC 791 concepts)",
  "theory": "## The three ideas almost every network is built from\nLearn these three and the rest of networking is detail: the **switch**, the **router**, and the **subnet**.\n\n## The switch: the room\nA **switch** connects devices inside **one** network, like people in a single room. It forwards frames using **MAC addresses** (the hardware address burned into each network card) and has no idea what an IP address is. A switch learns which MAC lives on which port by watching traffic, then sends each frame only where it needs to go.\n\nA switch **cannot** reach another network on its own.\n\n## The router: the doorway between rooms\nA **router** sits between two or more networks and forwards traffic from one to another, choosing the path by **IP address**. It has one interface (one \"foot\") in each network.\n\nThe router your device sends traffic to when the destination isn't local is called its **default gateway**.\n\n## The subnet: which network you're on\nAn IP address like `192.168.1.10/24` has two parts:\n- the **network** part, `192.168.1` (the street)\n- the **host** part, `.10` (the house number)\n\nThe `/24` marks where the split is: the first 24 bits (three octets) are the network.\n\n**The rule that ties it together:**\n- Same network part = same subnet = the switch delivers it directly.\n- Different network part = your device sends it to the default gateway (the router).\n\n## Why a defender cares\nAlmost every attack is traffic moving between these boxes. **Lateral movement** is an attacker hopping from subnet to subnet through routers. **Segmentation** (putting servers, users and guests in different subnets with rules between them) is one of the strongest controls you have, because it limits how far an attacker can go after the first compromise.",
  "commands": "## See your own network settings\n```\nip addr            # Linux: your IP address(es) and subnet (e.g. 192.168.1.10/24)\nip route           # Linux: your routes; 'default via X' is your gateway\nipconfig           # Windows: IP, subnet mask, default gateway\nip neigh           # Linux: the ARP table (IP -> MAC for local devices)\narp -a             # Windows/macOS: the ARP table\n```\n\n## Cheat-sheet\n```\nSwitch   Layer 2   forwards by MAC    one network\nRouter   Layer 3   forwards by IP     between networks\nSubnet   192.168.1.0/24 -> network 192.168.1, hosts .1-.254\nDefault gateway = the router you use for non-local destinations\nSame network part -> switch delivers it\nDifferent network part -> send to gateway\n```",
  "lab": "## Hands-on: read your own network\n1. Run `ip addr` (Linux) or `ipconfig` (Windows). Write down your IP address and its `/` prefix or subnet mask.\n2. Run `ip route` or `ipconfig` again and find your **default gateway**.\n3. Run `ip neigh` or `arp -a`. The gateway's IP should appear with a MAC address next to it. That is your router as seen by the switch.\n\n**Think it through:** if your laptop is `192.168.1.10/24`, which of these does it send straight through the switch, and which go to the gateway?\n- `192.168.1.50`\n- `192.168.2.50`\n- `8.8.8.8`\n\n*(Answer: only `192.168.1.50` is local. The other two go to the gateway.)*\n\nThen open the **Build & ping** lesson to watch a packet make this exact decision in the simulator.",
  "checkpoint": [
   {
    "q": "A switch forwards traffic inside one network using what?",
    "o": [
     "IP address",
     "MAC (hardware) address",
     "Domain name",
     "Port number"
    ],
    "c": 1,
    "e": "A switch works at Layer 2 and forwards frames by MAC address. It has no concept of IP."
   },
   {
    "q": "PC-A (192.168.1.10/24) and PC-B (192.168.1.11/24) want to talk. What do they need?",
    "o": [
     "A router between them",
     "Just the switch, because they share a subnet",
     "A DNS server",
     "An internet connection"
    ],
    "c": 1,
    "e": "Same network part (192.168.1) means the same subnet, so the switch delivers the traffic directly."
   },
   {
    "q": "A device needs to reach an IP on a different network. Where does it send the packet first?",
    "o": [
     "The nearest switch",
     "Its default gateway (the router)",
     "A broadcast to everyone",
     "The DNS server"
    ],
    "c": 1,
    "e": "Non-local destinations go to the default gateway, the router that connects networks."
   },
   {
    "q": "In 10.0.5.23/24, which part is the host portion?",
    "o": [
     "10.0.5",
     "The .23",
     "Just the 10",
     "The whole address"
    ],
    "c": 1,
    "e": "/24 puts the split after three octets. 10.0.5 is the network and .23 is the host."
   },
   {
    "q": "Why does a defender care about splitting a network into subnets?",
    "o": [
     "It makes the internet faster",
     "It limits how far an attacker can move laterally",
     "It encrypts stored data",
     "It hides every IP address"
    ],
    "c": 1,
    "e": "Segmentation contains the blast radius: a compromise in one segment can't freely reach the rest."
   }
  ]
 },
 "net-3": {
  "source": "IETF RFC 792 (ICMP), RFC 826 (ARP)",
  "theory": "## What actually happens when you ping\n`ping` sends an **ICMP Echo Request** to a host and waits for an **ICMP Echo Reply**. It's the simplest way to test whether one machine can reach another. Behind that one command, your computer makes the same decision you learned in the last lesson.\n\n## Step by step\n1. **Is the destination local?** Your device compares the destination's network part with its own, using the subnet mask.\n2. **If it's local:** your device needs the destination's MAC address. It sends an **ARP request** to everyone on the subnet (\"Who has 192.168.1.11?\"). The owner replies with its MAC, and the ping goes straight through the switch.\n3. **If it's remote:** your device ARPs for the **default gateway's** MAC instead, then hands the packet to the router. The router looks at the destination IP and forwards the packet into the other network.\n4. **The reply** comes back the same way in reverse.\n\n## Why ping sometimes \"fails\" when nothing is wrong\nMany firewalls block ICMP, so no reply doesn't always mean the host is down. Defenders also see ping used by attackers for **host discovery**: a sweep of pings across a subnet is a classic reconnaissance signal.\n\n## TTL: the hop counter\nEvery IP packet carries a **TTL (time to live)**. Each router that forwards the packet subtracts 1, and the packet is dropped at 0. That stops packets looping forever, and it's how `traceroute` maps the routers along a path.",
  "commands": "## Commands\n```\nping -c 4 192.168.1.1        # Linux/macOS: send 4 pings to your gateway\nping 192.168.1.1             # Windows (sends 4 by default)\ntraceroute 8.8.8.8           # Linux/macOS: list each router hop\ntracert 8.8.8.8              # Windows equivalent\nip neigh                     # see the ARP entries ping created\n```\n\n## Cheat-sheet\n```\nping      ICMP echo request / reply      reachability test\nARP       IP -> MAC, local subnet only   happens before the first local packet\nTTL       decremented by each router     drops at 0; used by traceroute\nNo reply  host down OR ICMP blocked      don't assume\nPing sweep across a subnet = recon signal for defenders\n```",
  "practice": {
   "type": "sim",
   "label": "Open the network simulator",
   "url": "simulator.html",
   "text": "Open the simulator, then try PC-A to PC-B (same network) and PC-A to PC-C (crosses the router). Watch where the router appears in the path and read the log explaining each decision."
  },
  "checkpoint": [
   {
    "q": "What does ping send?",
    "o": [
     "A TCP SYN",
     "An ICMP Echo Request",
     "A DNS query",
     "An ARP reply"
    ],
    "c": 1,
    "e": "ping uses ICMP Echo Request and waits for an Echo Reply."
   },
   {
    "q": "Before the first ping to a local host, what does your device need to find out?",
    "o": [
     "Its domain name",
     "Its MAC address, via ARP",
     "Its TTL",
     "Its open ports"
    ],
    "c": 1,
    "e": "Frames on a local network are delivered by MAC, so the device ARPs for the destination's MAC first."
   },
   {
    "q": "Pinging a host on another subnet, whose MAC does your device ARP for?",
    "o": [
     "The remote host",
     "The default gateway",
     "The DNS server",
     "Nobody"
    ],
    "c": 1,
    "e": "Remote traffic goes to the gateway, so your device needs the gateway's MAC, not the remote host's."
   },
   {
    "q": "No reply to a ping always means the host is down.",
    "o": [
     "True",
     "False, firewalls often block ICMP"
    ],
    "c": 1,
    "e": "Many networks drop ICMP. No reply proves nothing on its own."
   },
   {
    "q": "What does each router do to a packet's TTL?",
    "o": [
     "Doubles it",
     "Subtracts 1",
     "Resets it to 64",
     "Ignores it"
    ],
    "c": 1,
    "e": "Each hop decrements TTL by one; at zero the packet is dropped. traceroute uses this to map hops."
   }
  ]
 },
 "web-1": {
  "source": "RFC 9110, RFC 6265, RFC 9846, OWASP Top 10:2025, Apache & NGINX docs, MDN",
  "theory": "## HTTP is a conversation of requests and responses\nThe web runs on **HTTP**. Your browser sends a **request**, and the server sends back a **response**. HTTP is **stateless**: each request stands alone, which is why cookies and tokens exist (next lesson).\n\nA **request** has a method, a target (path + query), headers, and sometimes a body. A **response** has a status code, headers, and usually a body.\n\n## Anatomy of a URL\n`https://user@shop.example.com:8443/cart?id=42#reviews`\n- scheme `https`, userinfo `user@`, host `shop.example.com`, port `8443`, path `/cart`, query `?id=42`, fragment `#reviews`.\n- **Phishing trick:** `https://paypal.com@evil.example` goes to **evil.example**. Everything before the `@` is just a username.\n- The **fragment is never sent to the server**, so it never appears in server logs.\n\n## Methods\n- **GET** reads data. Safe and idempotent.\n- **POST** submits data. Not safe, not idempotent (repeating it can create two orders).\n- **PUT** replaces a resource. Idempotent.\n- **DELETE** removes a resource. Idempotent.\n\n## Status codes, and what they tell a defender\n- **2xx success:** 200 OK, 201 Created, 204 No Content.\n- **3xx redirect:** 301/308 permanent, 302/307 temporary, 304 Not Modified.\n- **4xx client error:** 400 Bad Request, **401** not authenticated, **403** authenticated but forbidden, 404 Not Found, 429 Too Many Requests.\n- **5xx server error:** 500, 502, 503, 504.\n\n**Defender heuristics:**\n- A burst of **404s** from one IP = someone scanning for files and paths.\n- Many **401s** then a **200** on a login = a brute force that worked.\n- **500s** right after unusual input = possible injection probing.\n\n## Headers worth knowing\nRequest: `Host`, `User-Agent`, `Referer`, `Cookie`, `Authorization`, `X-Forwarded-For`. Response: `Set-Cookie`, `Location`, `Content-Security-Policy`, `Strict-Transport-Security`.\n\n`X-Forwarded-For` can be set by anyone. Only trust it when **your own** proxy adds it.",
  "commands": "## curl: speak HTTP from the terminal\n```\ncurl -i https://example.com          # show response headers + body\ncurl -I https://example.com          # HEAD request: headers only\ncurl -v https://example.com          # verbose: request, TLS, response\ncurl -X POST -d 'u=a&p=b' https://example.com/login\ncurl -H 'User-Agent: test' https://example.com\n```\nIn a browser: **DevTools (F12) → Network** shows every request, its method, status and headers.\n\n## Cheat-sheet\n```\nGET read · POST submit · PUT replace · DELETE remove\n200 ok · 301/302 redirect · 401 not logged in · 403 forbidden\n404 not found · 429 rate limited · 500 server error\n404 burst = scanning   401s then 200 = brute force success\nFragment (#...) never reaches the server\nX-Forwarded-For is spoofable unless your proxy sets it\n```",
  "lab": "## Hands-on: read real traffic, then a suspicious burst\n**Part 1.** Open DevTools (F12) → **Network**, then load any website. For five requests, note the **method**, **status**, and whether the response has a `Set-Cookie` header.\n\n**Part 2.** Classify this sequence from one IP:\n```\nGET  /admin            403\nGET  /.git/config      404\nGET  /wp-login.php     404\nPOST /login            401   (x40)\nPOST /login            200\n```\n**What happened?**\n- Lines 1–3: content discovery (a scanner probing for sensitive paths).\n- Then 40 failed logins followed by a success: a **brute force that worked**.\n- **Action:** escalate, disable the account, block the IP, and check what the session did next.",
  "checkpoint": [
   {
    "q": "Which part of a URL is never sent to the server?",
    "o": [
     "The query",
     "The path",
     "The fragment (#...)",
     "The port"
    ],
    "c": 2,
    "e": "Fragments stay in the browser, so they never appear in server logs."
   },
   {
    "q": "What does status 403 mean?",
    "o": [
     "Not found",
     "Not authenticated",
     "Authenticated but forbidden",
     "Server crash"
    ],
    "c": 2,
    "e": "403 = the server knows who you are but you're not allowed. 401 = not authenticated."
   },
   {
    "q": "Which method is idempotent but not safe?",
    "o": [
     "GET",
     "PUT",
     "POST",
     "HEAD"
    ],
    "c": 1,
    "e": "PUT changes state, but repeating it gives the same result."
   },
   {
    "q": "A spike of 404s from one IP most likely means…",
    "o": [
     "A DDoS",
     "Content scanning",
     "A TLS failure",
     "Normal browsing"
    ],
    "c": 1,
    "e": "Scanners request many paths that don't exist, producing bursts of 404s."
   },
   {
    "q": "Which header can a client freely spoof?",
    "o": [
     "X-Forwarded-For",
     "The TCP source port of your proxy",
     "The TLS cipher",
     "None of them"
    ],
    "c": 0,
    "e": "Anyone can send X-Forwarded-For. Trust it only when your own proxy sets it."
   }
  ]
 },
 "web-2": {
  "source": "RFC 9110, RFC 6265, RFC 9846, OWASP Top 10:2025, Apache & NGINX docs, MDN",
  "theory": "## Remembering who you are\nBecause HTTP is stateless, websites need a way to remember you between requests. The two common approaches are **session cookies** and **tokens** (such as JWTs).\n\n## Session cookies\nAfter you log in, the server creates a session and sends you a random **session ID** in a cookie. Your browser sends that cookie with every request.\n\n**Whoever holds the session ID *is* the user.** That's why infostealer malware steals cookies: a stolen session cookie can bypass the password and often MFA, because the session is already authenticated.\n\n## Cookie flags that protect sessions\n- **`Secure`**: only sent over HTTPS.\n- **`HttpOnly`**: JavaScript can't read it, which limits theft through XSS.\n- **`SameSite=Strict | Lax | None`**: controls cross-site sending, defending against CSRF. `None` requires `Secure`. Browsers differ on the default, so set it explicitly.\n- **`__Host-` prefix**: forces `Secure`, `Path=/` and no `Domain` attribute.\n\n## JWTs (JSON Web Tokens)\nA JWT looks like `header.payload.signature`, each part **base64url-encoded**. Encoding is **not** encryption: anyone can decode and read the payload. JWTs usually start with `eyJ`.\n\n**Common JWT weaknesses:**\n- The server accepts `alg: none` (an unsigned token).\n- Algorithm confusion (RS256 swapped for HS256).\n- Weak signing secrets that can be cracked.\n- Not validating `exp` (expiry), `aud` or `iss`.\n- Sensitive data stored in the readable payload.\n- No way to revoke a stolen token.\n\nRFC 8725 (JWT best practices) says: allow-list algorithms and validate every claim.",
  "commands": "## Finding and decoding tokens\n```\n# Find JWTs in a log file\ngrep -oE 'eyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]*' app.log\n\n# Decode the payload (middle part) on Linux\necho 'eyJzdWIiOiJhbGljZSJ9' | base64 -d 2>/dev/null; echo\n```\nIn the browser: **DevTools → Application → Cookies** shows every cookie and its flags. **CyberChef** (gchq.github.io/CyberChef) has a \"JWT Decode\" operation.\n\n## Cheat-sheet\n```\nSession ID in a cookie = the user's identity\nSecure     HTTPS only\nHttpOnly   no JavaScript access (limits XSS theft)\nSameSite   CSRF defence; None requires Secure\nJWT = base64url(header).base64url(payload).signature  -> starts eyJ\nPayload is READABLE, not secret\nRed flags: alg:none, weak secret, exp not checked, no revocation\n```",
  "lab": "## Hands-on: audit a cookie and a token\n**1. Audit this cookie:**\n```\nSet-Cookie: sid=abc123; Path=/\n```\nWhat's missing? *(All three protections: `Secure`, `HttpOnly` and `SameSite`.)* Rewrite it safely:\n```\nSet-Cookie: __Host-sid=abc123; Path=/; Secure; HttpOnly; SameSite=Lax\n```\n\n**2. Decode this token** in CyberChef (JWT Decode) or by base64-decoding each part:\n```\neyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJhbGljZSIsInJvbGUiOiJhZG1pbiJ9.\n```\n- Header: `{\"alg\":\"none\",\"typ\":\"JWT\"}`\n- Payload: `{\"sub\":\"alice\",\"role\":\"admin\"}`\n- The signature is **empty**.\n\n**Verdict:** an unsigned token claiming admin. A correctly built server must reject it.\n\n**3. Look at your own cookies** in DevTools → Application → Cookies on a site you use. Which have `HttpOnly` and `Secure` ticked?",
  "checkpoint": [
   {
    "q": "Which cookie flag stops JavaScript from reading the cookie?",
    "o": [
     "Secure",
     "HttpOnly",
     "SameSite",
     "Path"
    ],
    "c": 1,
    "e": "HttpOnly hides the cookie from scripts, limiting theft through XSS."
   },
   {
    "q": "A JWT payload is…",
    "o": [
     "Encrypted",
     "Hashed",
     "base64url-encoded and readable by anyone",
     "Compressed"
    ],
    "c": 2,
    "e": "Encoding isn't encryption. Never put secrets in a JWT payload."
   },
   {
    "q": "SameSite=None requires which other flag?",
    "o": [
     "HttpOnly",
     "Secure",
     "Domain",
     "Max-Age"
    ],
    "c": 1,
    "e": "Browsers reject SameSite=None cookies that aren't also Secure."
   },
   {
    "q": "What does accepting alg: none allow?",
    "o": [
     "Faster logins",
     "Forged, unsigned tokens",
     "Only replay attacks",
     "Nothing"
    ],
    "c": 1,
    "e": "With no signature check, an attacker can write any claims they like, such as role=admin."
   },
   {
    "q": "Why do stolen session cookies often bypass MFA?",
    "o": [
     "MFA runs on every request",
     "The session is already authenticated",
     "The cookie contains the password",
     "TLS is broken"
    ],
    "c": 1,
    "e": "MFA happens at login. The cookie represents a session that already passed it."
   }
  ]
 },
 "web-3": {
  "source": "RFC 9110, RFC 6265, RFC 9846, OWASP Top 10:2025, Apache & NGINX docs, MDN",
  "theory": "## What HTTPS actually is\nHTTPS is HTTP running inside **TLS** (Transport Layer Security). TLS gives you three things:\n- **Confidentiality**: outsiders can't read the content.\n- **Integrity**: content can't be altered in transit without detection.\n- **Server authentication**: you're talking to the real owner of the domain.\n\n## Certificates and trust\nA **certificate** binds a domain name to a public key, and it's signed by a **certificate authority (CA)**. Your browser trusts a set of root CAs, and the chain runs **root → intermediate → the site's certificate**.\n\n**Certificate Transparency (CT)** logs publish every certificate that public CAs issue. Defenders search them (for example at crt.sh) to spot newly registered look-alike domains.\n\n## The TLS 1.3 handshake, simply\n1. **ClientHello**: supported versions, ciphers, a key share, and **SNI** (the hostname you want).\n2. **ServerHello** plus the server's key share. Everything after this is encrypted, including the server's certificate.\n3. Certificate, proof of the private key, Finished.\n4. Application data flows after just one round trip.\n\n**New in 2026:** RFC 9846 (July 2026) is now the TLS 1.3 standard, replacing RFC 8446. It's a minor, backward-compatible update and keeps the same version number.\n\nTLS 1.3 removed old weak options from TLS 1.2: static RSA key exchange, CBC mode, RC4 and SHA-1. It also makes **forward secrecy** mandatory, so stealing the server's key later can't decrypt past sessions.\n\n## What HTTPS does NOT protect\n- The destination **IP address**.\n- **DNS lookups**, unless DNS-over-HTTPS or DNS-over-TLS is used.\n- The **SNI hostname**, unless Encrypted Client Hello (ECH) is used.\n- Timing and traffic volume.\n- Whether the site is honest: **phishing sites have valid certificates too**.\n\n## Defender signals\nSNI hostnames, certificate issuer, self-signed certificates, brand-new certificates for look-alike domains, and client fingerprints (JA3/JA4).",
  "commands": "## Inspecting TLS\n```\nopenssl s_client -connect example.com:443 -servername example.com\nopenssl s_client -connect example.com:443 -tls1_3      # force TLS 1.3\nopenssl x509 -in cert.pem -noout -subject -issuer -dates\ncurl -v https://example.com 2>&1 | grep -i -E 'SSL|TLS|subject|issuer'\n```\nWireshark display filters: `tls.handshake.type == 1` (ClientHello) and `tls.handshake.extensions_server_name` (SNI).\n\n## Cheat-sheet\n```\nTLS = confidentiality + integrity + server authentication\nChain: root CA -> intermediate -> site certificate\nTLS 1.3: 1 round trip, forward secrecy mandatory, cert encrypted\nCurrent TLS 1.3 RFC: 9846 (July 2026), replacing 8446\nStill visible: destination IP, SNI (without ECH), DNS (without DoH)\nA padlock does NOT mean the site is trustworthy\ncrt.sh = search Certificate Transparency logs\n```",
  "lab": "## Hands-on: certificates and look-alikes\n**1.** Click the padlock on three websites you use. For each, note the **issuer** (the CA) and the **expiry date**.\n\n**2.** Go to **crt.sh** and search for a domain you know (e.g. your university's). Look at how many certificates exist and when they were issued.\n\n**3.** Judge this case:\n> \"A valid certificate from a public CA for `micros0ft-support.com`, issued yesterday.\"\n\n**Answer:** it's still phishing. A valid certificate proves only that someone controls that domain, not that they're honest. The **zero instead of an o** and the **brand-new issue date** are the red flags.",
  "checkpoint": [
   {
    "q": "In TLS 1.3 without ECH, which of these is still visible to observers?",
    "o": [
     "The URL path",
     "The server certificate",
     "The SNI hostname",
     "The cookies"
    ],
    "c": 2,
    "e": "SNI is sent in the clear in the ClientHello unless Encrypted Client Hello is used."
   },
   {
    "q": "Forward secrecy means…",
    "o": [
     "Certificates never expire",
     "A stolen server key can't decrypt past sessions",
     "Connections are faster",
     "No CA is needed"
    ],
    "c": 1,
    "e": "Each session uses temporary keys, so past traffic stays safe even if the long-term key leaks."
   },
   {
    "q": "Which RFC is the current TLS 1.3 standard (July 2026)?",
    "o": [
     "RFC 5246",
     "RFC 8446",
     "RFC 9846",
     "RFC 2818"
    ],
    "c": 2,
    "e": "RFC 9846 replaced RFC 8446 as the TLS 1.3 specification."
   },
   {
    "q": "A phishing site with a valid padlock is…",
    "o": [
     "Impossible",
     "Common",
     "Only possible with EV certificates",
     "Always blocked"
    ],
    "c": 1,
    "e": "Free CAs issue certificates to any domain owner, including attackers."
   },
   {
    "q": "Which of these did TLS 1.3 remove?",
    "o": [
     "AES-GCM",
     "Static RSA key exchange",
     "SNI",
     "Certificates"
    ],
    "c": 1,
    "e": "TLS 1.3 dropped static RSA key exchange in favour of ephemeral keys with forward secrecy."
   }
  ]
 },
 "web-4": {
  "source": "RFC 9110, RFC 6265, RFC 9846, OWASP Top 10:2025, Apache & NGINX docs, MDN, RFC 1034/1035, MITRE ATT&CK",
  "theory": "## DNS from a defender's chair\nYou met DNS in Networking as \"the internet's phone book\". For a defender, DNS is also one of the **richest and cheapest sources of telemetry** you have. Almost every connection starts with a lookup, so resolver logs show which machines tried to reach which domains.\n\n## Record types you'll see\n- **A** (IPv4 address) and **AAAA** (IPv6 address).\n- **CNAME**: an alias pointing to another name.\n- **MX**: the domain's mail servers.\n- **TXT**: free text, used for **SPF** (`v=spf1 ...`), **DKIM** keys, **DMARC** policy (at `_dmarc.domain`), and ownership checks.\n- **NS** (name servers), **SOA**, and **PTR** (reverse lookup: IP to name).\n\n## How attackers abuse DNS\n**DNS tunnelling.** Data is hidden inside long, random-looking subdomain labels or TXT records, and the attacker's own name server collects it. Signs: very long labels, high query volume to one domain, many unique subdomains, lots of TXT queries.\n\n**Typosquatting and look-alikes.** `rnicrosoft.com` (r+n looks like m), `micros0ft.com`, or international homoglyph domains that appear in punycode as `xn--...`. Newly registered domains are a strong risk signal.\n\n**Fast-flux.** A domain's A records rotate rapidly through many IPs with very low TTLs, hiding the real server. Double-flux also rotates the NS records.\n\n**DGA (domain generation algorithms).** Malware generates hundreds of random domains to find its command server. You'll see bursts of **NXDOMAIN** (domain doesn't exist) responses for random-looking names.",
  "commands": "## dig: query DNS directly\n```\ndig example.com A +short          # IPv4 address\ndig example.com MX                # mail servers\ndig example.com TXT               # SPF and other TXT records\ndig _dmarc.example.com TXT        # DMARC policy\ndig -x 8.8.8.8                    # reverse lookup (PTR)\ndig +trace example.com            # follow the delegation from the root\nnslookup example.com              # Windows-friendly alternative\n```\nWireshark filters: `dns`, `dns.flags.rcode == 3` (NXDOMAIN), `dns.qry.type == 16` (TXT), `dns.qry.name contains \"example\"`.\n\n## Cheat-sheet\n```\nA / AAAA  address      MX  mail     CNAME alias\nTXT       SPF, DKIM, DMARC (_dmarc.domain)    PTR reverse\nTunnelling: long high-entropy labels, many TXT queries, one domain\nTyposquat: look-alike spelling, xn-- punycode, newly registered\nFast-flux: rotating IPs, very low TTLs\nDGA: bursts of NXDOMAIN for random names\nBest telemetry: resolver query logs\n```",
  "lab": "## Hands-on: catch DNS exfiltration\n**1.** With `dig` (or an online dig tool), pull the **MX**, **TXT** and `_dmarc` records for a domain you know. Can you find its SPF record?\n\n**2.** Triage these resolver log entries:\n```\n4a6f686e446f65.c2.badcdn.example        TXT\n2053534e3a20313233.c2.badcdn.example    TXT\n```\nPaste each first label into **CyberChef** with the **From Hex** operation:\n- `4a6f686e446f65` → `JohnDoe`\n- `2053534e3a20313233` → ` SSN: 123`\n\n**Verdict:** someone is smuggling personal data out through DNS queries. Identify the source host, block the domain, and start an incident.",
  "checkpoint": [
   {
    "q": "Where does a domain publish its DMARC policy?",
    "o": [
     "In its MX record",
     "In a TXT record at _dmarc.domain",
     "In a CNAME",
     "In a PTR record"
    ],
    "c": 1,
    "e": "DMARC lives in a TXT record at the _dmarc subdomain."
   },
   {
    "q": "Many NXDOMAIN responses for random-looking names suggest…",
    "o": [
     "Fast-flux",
     "A domain generation algorithm (DGA)",
     "Typosquatting",
     "A CDN"
    ],
    "c": 1,
    "e": "DGA malware tries many generated domains until one resolves."
   },
   {
    "q": "Fast-flux is characterised by…",
    "o": [
     "Very long TTLs",
     "Rapidly rotating IPs with low TTLs",
     "Only TXT records",
     "DNSSEC signatures"
    ],
    "c": 1,
    "e": "Constantly changing A records with short TTLs hide the real infrastructure."
   },
   {
    "q": "A domain starting with xn-- is…",
    "o": [
     "DNSSEC-signed",
     "Punycode for an international name, worth checking for homoglyphs",
     "A wildcard",
     "A reverse zone"
    ],
    "c": 1,
    "e": "xn-- marks an internationalised domain, a common vehicle for look-alike characters."
   },
   {
    "q": "The best log source for spotting DNS tunnelling is…",
    "o": [
     "Firewall allow logs",
     "DNS resolver query logs",
     "DHCP logs",
     "Proxy error logs"
    ],
    "c": 1,
    "e": "Resolver logs show the full queried names, where tunnelled data hides."
   }
  ]
 },
 "web-5": {
  "source": "OWASP Top 10:2025 (owasp.org/Top10/2025)",
  "theory": "## The OWASP Top 10, from the defender's side\nThe **OWASP Top 10** is the most widely used list of critical web application risks. The **2025 edition** replaced the 2021 list. Developers use it to build safer apps. Defenders use it to know **what attacks look like in logs**.\n\n**What changed in 2025:**\n- **A03 Software Supply Chain Failures** is new.\n- **A10 Mishandling of Exceptional Conditions** is new.\n- **SSRF** was folded into **A01 Broken Access Control**.\n\n## The 2025 list, and what each looks like in your logs\n- **A01 Broken Access Control (now includes SSRF).** Sequential IDs (`/api/users/1001`, `1002`, `1003`…) all returning 200 to the same user; a normal user reaching `/admin`; requests carrying `169.254.169.254` (the cloud metadata address).\n- **A02 Security Misconfiguration.** `/.env`, `/.git/config`, `/server-status` returning 200; stack traces in responses.\n- **A03 Software Supply Chain Failures (new).** Unexpected package versions in builds; CI runners making odd outbound calls; requests to paths of known-vulnerable components.\n- **A04 Cryptographic Failures.** Logins over plain HTTP, old TLS versions, secrets in URLs.\n- **A05 Injection.** `' OR 1=1--`, `UNION SELECT`, `<script>`, `;cat /etc/passwd`, `sleep(5)`; 500 errors right after quote characters.\n- **A06 Insecure Design.** Business-logic abuse: a coupon used 500 times, an unthrottled password-reset flow.\n- **A07 Authentication Failures.** Many failures followed by a success; impossible travel between logins.\n- **A08 Software or Data Integrity Failures.** `rO0AB` (base64 of a Java serialized object) in parameters or cookies.\n- **A09 Security Logging and Alerting Failures.** Gaps in logs; a brute force that raised no alert.\n- **A10 Mishandling of Exceptional Conditions (new).** Bursts of 500s on malformed input; error pages leaking internals; authentication that \"fails open\".\n\n## The defender's takeaway\nYou don't need to be a developer to defend against these. You need to **recognise the fingerprints** in access logs and WAF alerts, and know which ones mean \"someone is probing\" versus \"someone got in\".",
  "commands": "## grep for OWASP fingerprints in access logs\n```\n# Injection attempts (URL-encoded and plain)\ngrep -Ei \"union(\\s|%20|\\+)select|or(\\+|%20| )1=1|sleep\\(|%27\" access.log\n\n# Exposed sensitive files (A02)\ngrep -E \"/\\.env|/\\.git/\" access.log\n\n# Cloud metadata SSRF attempts (A01)\ngrep \"169.254.169.254\" access.log\n\n# Count server errors (A10 / injection probing)\nawk '$9 ~ /^5/' access.log | wc -l\n```\n\n## Cheat-sheet\n```\nA01 Broken Access Control (+SSRF)   A06 Insecure Design\nA02 Security Misconfiguration       A07 Authentication Failures\nA03 Software Supply Chain (NEW)     A08 Software/Data Integrity\nA04 Cryptographic Failures          A09 Logging & Alerting Failures\nA05 Injection                       A10 Exceptional Conditions (NEW)\nrO0AB = Java serialized object      169.254.169.254 = cloud metadata\n```",
  "lab": "## Hands-on: map events to OWASP categories\nMatch each event to its 2025 category:\n\n1. User Bob can read Alice's order by changing `?order=1001` to `1002`.\n2. `GET /products?id=1 UNION SELECT username,password FROM users` returns 500.\n3. `GET /.env` returns 200 with 412 bytes.\n4. `POST /fetch` with `url=http://169.254.169.254/latest/meta-data/`.\n5. 300 failed logins for one account, then a 200.\n\n**Answers:**\n1. A01 Broken Access Control (an IDOR).\n2. A05 Injection (the 500 also hints at A10).\n3. A02 Security Misconfiguration. Rotate every secret in that file.\n4. A01 (SSRF, now part of Broken Access Control).\n5. A07 Authentication Failures.",
  "checkpoint": [
   {
    "q": "Where does SSRF sit in the 2025 list?",
    "o": [
     "A05 Injection",
     "A01 Broken Access Control",
     "A10",
     "It was removed"
    ],
    "c": 1,
    "e": "SSRF was merged into A01 Broken Access Control in 2025."
   },
   {
    "q": "Which category is new in 2025?",
    "o": [
     "Injection",
     "Mishandling of Exceptional Conditions",
     "Cryptographic Failures",
     "Insecure Design"
    ],
    "c": 1,
    "e": "A10 Mishandling of Exceptional Conditions (and A03 Software Supply Chain Failures) are new."
   },
   {
    "q": "Seeing rO0AB in a cookie suggests…",
    "o": [
     "A JWT",
     "A Java serialized object",
     "SQL injection",
     "XSS"
    ],
    "c": 1,
    "e": "rO0AB is the base64 form of Java serialization, linked to A08 integrity failures."
   },
   {
    "q": "What is #1 in the OWASP Top 10:2025?",
    "o": [
     "Injection",
     "Broken Access Control",
     "Security Misconfiguration",
     "Software Supply Chain Failures"
    ],
    "c": 1,
    "e": "Broken Access Control stays at the top in 2025."
   },
   {
    "q": "A09 is mainly spotted by…",
    "o": [
     "A specific attack signature",
     "Missing logs and alerts that should have fired",
     "404 bursts",
     "TLS errors"
    ],
    "c": 1,
    "e": "Logging failures show up as gaps: attacks that left no trace or raised no alert."
   }
  ]
 },
 "web-6": {
  "source": "Apache HTTP Server 2.4 docs (mod_log_config), NGINX docs",
  "theory": "## Access logs: the web server's diary\nEvery request a web server handles becomes one line in its **access log**. For a defender, that log answers: who asked for what, when, with which tool, and did it work?\n\n## The Apache \"combined\" format, field by field\nThe combined format is `%h %l %u %t \"%r\" %>s %b \"%{Referer}i\" \"%{User-agent}i\"`. NGINX's default looks almost identical.\n\nExample line:\n```\n203.0.113.7 - - [05/Nov/2026:10:15:32 +0000] \"GET /products.php?id=1%27 HTTP/1.1\" 500 512 \"-\" \"sqlmap/1.8#stable\"\n```\n- `%h` **client IP** (if a proxy sits in front, this may be the proxy's IP).\n- `%l` identd name, almost always `-`.\n- `%u` HTTP-auth user, usually `-`.\n- `%t` **timestamp**.\n- `\"%r\"` **request line**: method, path + query, protocol.\n- `%>s` **final status code**.\n- `%b` **bytes sent** (body only).\n- **Referer**: the page that linked here.\n- **User-Agent**: the client software. It's spoofable, but attack tools often announce themselves (`sqlmap`, `nikto`, `gobuster`, `python-requests`).\n\nWith `awk`'s default splitting: `$1` = IP, `$7` = URI, `$9` = status, `$10` = bytes.\n\n## Reading the example\n`id=1%27` is `id=1'`: a single quote, the classic first probe for SQL injection. The server answered **500**, and the User-Agent is **sqlmap**, an automated SQL injection tool. Someone is actively attacking this page.\n\n## Patterns to recognise\n- **Scanning:** many 404s from one IP, often with a tool User-Agent.\n- **SQL injection:** quotes, `UNION SELECT`, `sleep(`; a **200 with a large size** on a UNION request suggests it worked.\n- **Path traversal:** `../`, `..%2f`, `%2e%2e`, `/etc/passwd`, `win.ini`. A 200 with a file-sized response means it probably succeeded.\n- **Brute force:** many POSTs to a login page from one IP. On WordPress, a failed login returns **200** and a successful one returns **302** (redirect to the dashboard).",
  "commands": "## Log triage one-liners\n```\n# Top talkers (requests per IP)\nawk '{print $1}' access.log | sort | uniq -c | sort -rn | head\n\n# Who is generating 404s? (scanners)\nawk '$9==404 {print $1}' access.log | sort | uniq -c | sort -rn\n\n# Known attack tools in the User-Agent\ngrep -Ei \"sqlmap|nikto|gobuster|nuclei|wpscan\" access.log\n\n# Path traversal attempts\ngrep -Ei \"\\.\\./|\\.\\.%2f|%2e%2e|/etc/passwd|win\\.ini\" access.log\n\n# Login brute force: POSTs per IP\ngrep \"POST /wp-login.php\" access.log | awk '{print $1}' | sort | uniq -c | sort -rn\n\n# Status code breakdown\nawk '{print $9}' access.log | sort | uniq -c | sort -rn\n```\n\n## Cheat-sheet\n```\n$1 IP   $4 time   $6-$8 request   $9 status   $10 bytes\n404 burst = scanner            tool UA = sqlmap/nikto/gobuster\nUNION SELECT + 200 + big size = injection likely worked\n../ or ..%2f + 200 = traversal likely worked\nWordPress login: 200 = fail, 302 = success\n```",
  "lab": "## Hands-on: investigate a web log\nCopy these lines into a file called `access.log` (or just read them):\n```\n198.51.100.9 - - [05/Nov/2026:09:00:01 +0000] \"GET /backup.zip HTTP/1.1\" 404 196 \"-\" \"gobuster/3.6\"\n198.51.100.9 - - [05/Nov/2026:09:00:02 +0000] \"GET /.env HTTP/1.1\" 404 196 \"-\" \"gobuster/3.6\"\n203.0.113.7 - - [05/Nov/2026:10:15:32 +0000] \"GET /products.php?id=1%27 HTTP/1.1\" 500 512 \"-\" \"sqlmap/1.8#stable\"\n203.0.113.7 - - [05/Nov/2026:10:15:40 +0000] \"GET /products.php?id=1+UNION+SELECT+1,user(),3-- HTTP/1.1\" 200 2210 \"-\" \"Mozilla/5.0\"\n192.0.2.44 - - [05/Nov/2026:11:02:12 +0000] \"GET /download?file=../../../../etc/passwd HTTP/1.1\" 200 1842 \"-\" \"curl/8.5.0\"\n203.0.113.50 - - [05/Nov/2026:12:00:01 +0000] \"POST /wp-login.php HTTP/1.1\" 200 4521 \"-\" \"python-requests/2.32\"\n203.0.113.50 - - [05/Nov/2026:12:03:44 +0000] \"POST /wp-login.php HTTP/1.1\" 302 0 \"-\" \"python-requests/2.32\"\n```\n**Answer these:**\n1. Which IP is the scanner, and which tool? *(198.51.100.9, gobuster.)*\n2. Did the SQL injection work? *(Likely: the UNION request returned 200 with 2,210 bytes, much bigger than the error.)* Note the attacker changed the User-Agent to look like a browser.\n3. Did the path traversal work? *(Probably: 200 with 1,842 bytes, about the size of an /etc/passwd file.)*\n4. Did the brute force succeed? *(Yes: the last POST returned 302, a successful WordPress login.)*\n\n**Your report:** three separate incidents, two of them likely successful (SQLi and traversal), plus a compromised WordPress account. Escalate all three.",
  "checkpoint": [
   {
    "q": "In the combined log format, what does %>s hold?",
    "o": [
     "Bytes sent",
     "The final status code",
     "The port",
     "The session ID"
    ],
    "c": 1,
    "e": "%>s is the final HTTP status returned to the client."
   },
   {
    "q": "What is ..%2f?",
    "o": [
     "URL-encoded ../",
     "SQL injection",
     "XSS",
     "A JWT"
    ],
    "c": 0,
    "e": "%2f is an encoded slash, so ..%2f is ../ disguised to slip past simple filters."
   },
   {
    "q": "A traversal request for /etc/passwd returns 200 with about 1.8 KB. This means…",
    "o": [
     "It was blocked",
     "It likely succeeded",
     "It was a scan",
     "It was a redirect"
    ],
    "c": 1,
    "e": "A successful response with a file-sized body suggests the file was returned."
   },
   {
    "q": "Which awk field holds the status code in the combined format?",
    "o": [
     "$7",
     "$8",
     "$9",
     "$10"
    ],
    "c": 2,
    "e": "$9 is the status; $10 is the bytes; $7 is the requested URI."
   },
   {
    "q": "A WordPress login POST returns 302 after many 200s. What happened?",
    "o": [
     "More failures",
     "A successful login",
     "A server error",
     "A cache hit"
    ],
    "c": 1,
    "e": "WordPress redirects (302) after a successful login; failures return the login page (200)."
   }
  ]
 }
});
