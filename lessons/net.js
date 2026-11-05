/* Hirasa lesson content. Each entry: { theory (markdown), practice, checkpoint[] }.
   checkpoint item: { q, o:[options], c:correctIndex, e:explanation }.
   Lessons without an entry here show an honest "not written yet" placeholder. */
window.LESSONS = Object.assign(window.LESSONS || {}, {

"net-1": {
  theory: `
## What a network actually is
A **network** is just two or more devices that can exchange data. That's the whole idea. Your laptop talking to your router is a network. A bank's thousands of servers talking to each other is a network. Same principle, different scale.

Think of it like people who can pass notes to each other. If two people can pass a note, they're a network. Everything else — the internet, the cloud, a company's systems — is that same act repeated billions of times with rules to keep it organised.

## Why networks exist
Networks exist to **share**: files, an internet connection, a printer, a database, messages. A computer on its own is an island. Connect it, and it can use resources that live somewhere else.

## The two building blocks
Every network is made of:
- **Nodes** — the things that send or receive: laptops, phones, servers, printers. Also called *hosts* or *endpoints*.
- **Links** — the connections between them: an Ethernet cable, Wi-Fi, fibre.

## How data moves: packets
Data doesn't travel as one big blob. It's chopped into small chunks called **packets**. Each packet carries a bit of the data plus a label saying where it came from and where it's going.

Imagine mailing a book one page at a time, each page in its own numbered envelope addressed to your friend. The envelopes might take different routes, arrive out of order, and get reassembled into a book at the other end. That's packet switching — and it's why the internet is so resilient. If one route fails, packets just take another.

## LAN, WAN, and the Internet
- **LAN** (Local Area Network) — a small network in one place: your home, an office floor.
- **WAN** (Wide Area Network) — networks spread over distance, linking multiple sites.
- **The Internet** — literally a *network of networks*: millions of LANs and WANs all able to reach each other.

Once you see a network as "devices passing labelled packets by address," everything else in this track is just detail on *how* that's made to work reliably and securely.
`,
  practice: { type: "recall" },
  checkpoint: [
    { q: "What's the minimum needed to have a network?", o: ["A router and a firewall","Two or more devices that can exchange data","An internet connection","A server"], c: 1, e: "A network is simply two or more devices that can exchange data — no internet or special hardware required." },
    { q: "Data travelling across a network is broken into…", o: ["Files","Packets","Streams","Frames only"], c: 1, e: "Data is split into packets, each labelled with source and destination, sent independently, and reassembled at the other end." },
    { q: "Your home network (laptop, phone, router in one place) is an example of a…", o: ["WAN","LAN","VPN","The Internet"], c: 1, e: "A LAN (Local Area Network) covers one location. A WAN spans distance between sites." },
    { q: "The Internet is best described as…", o: ["One giant computer","A single global cable","A network of networks","A type of Wi-Fi"], c: 2, e: "The Internet is millions of separate networks interconnected so they can all reach each other." },
  ],
},

"net-4": {
  theory: `
## The shape of an IPv4 address
An address like \`192.168.1.10\` is four numbers (**octets**) separated by dots. Each octet is **0–255**. Under the hood it's 32 bits (four 8-bit chunks) — which is why 255 is the max (that's 8 ones in binary).

## Public vs private addresses
Some ranges are reserved for **private** use — they work inside your own network but can't be routed across the internet:
- \`10.0.0.0 – 10.255.255.255\`
- \`172.16.0.0 – 172.31.255.255\`
- \`192.168.0.0 – 192.168.255.255\`

That's why your laptop at home is probably \`192.168.x.x\`. Everything in the house shares **one public address** to the outside world (we'll see how in the NAT lesson).

## Network part vs host part
An IP has two halves:
- the **network** part — which network you're on (the "street")
- the **host** part — which specific device (the "house")

The **subnet mask** / **CIDR** suffix tells you where the split is. \`/24\` means the first 24 bits (the first three octets) are the network, leaving the last octet for hosts.

So in \`192.168.1.10/24\`:
- network = \`192.168.1\`
- host = \`.10\`
- usable hosts = \`192.168.1.1\` to \`192.168.1.254\` (that's 254 devices)

## How a device decides "local or not"
Before sending, your device compares the destination's network part to its own. **Same network part → send directly** (via the switch). **Different → send to the default gateway** (the router), because it can't reach that network itself.

This one decision — *is the destination on my network?* — is the heart of how traffic is routed, and why subnets matter so much to both performance and security.

## IPv6 (the short version)
The world ran out of IPv4 addresses (only ~4.3 billion exist). **IPv6** uses 128-bit addresses like \`2001:db8::1\` — enough for every grain of sand to have billions. The concepts (network/host, routing) carry over; the notation just looks scarier.
`,
  practice: { type: "sim", label: "Open the packet simulator", url: "simulator.html", text: "Reinforce this by watching a packet decide 'local or remote' in the simulator — change a PC's subnet and see the path change." },
  checkpoint: [
    { q: "What's the valid range for a single octet in an IPv4 address?", o: ["0–127","1–256","0–255","0–999"], c: 2, e: "Each octet is 8 bits, giving 0–255 (256 values)." },
    { q: "Which of these is a private IP address?", o: ["8.8.8.8","192.168.0.50","172.33.1.1","203.0.113.5"], c: 1, e: "192.168.x.x is private. 172 is only private in 172.16–172.31, so 172.33 is public. 8.8.8.8 is Google's public DNS." },
    { q: "In 10.0.5.23/24, which is the host part?", o: ["10.0.5","the .23","10","the whole thing"], c: 1, e: "/24 = first three octets are the network (10.0.5), so .23 identifies the host." },
    { q: "A device sends to its default gateway when the destination is…", o: ["on the same subnet","on a different network","a printer","using HTTPS"], c: 1, e: "Same subnet goes direct via the switch; a different network must go through the gateway (router)." },
  ],
},

"net-4b": {
  theory: `
## Ports: doors on a host
An IP address gets you to the right *machine*. A **port** gets you to the right *service* on that machine. A port is just a number from **0 to 65535**.

Think of the IP as a building's street address and the port as the specific office inside. Your web server, mail server and SSH service all share one IP but listen on different ports.

**Well-known ports worth memorising:**
- **80** — HTTP (web, unencrypted)
- **443** — HTTPS (web, encrypted)
- **22** — SSH (remote shell)
- **53** — DNS (name lookups)
- **25 / 587** — SMTP (sending email)
- **3389** — RDP (Windows remote desktop)

When a pentester "scans ports," they're knocking on each door to see which services are running — because each open service is a potential way in.

## Protocols: the rules of conversation
A **protocol** is an agreed set of rules for how two devices talk. HTTP is the protocol browsers and web servers use. DNS is the protocol for turning names into IPs. SSH is the protocol for secure remote shells. Same packets underneath — different rules on top.

## TCP vs UDP
Two ways to deliver packets:
- **TCP** — reliable and ordered. It sets up a connection, confirms delivery, and resends lost packets. Used for web, email, file transfer. Slower, but nothing gets lost.
- **UDP** — fire-and-forget. No connection, no guarantees, no resending. Used for DNS, video calls, gaming — where speed matters more than perfection.

## The OSI model (why layering exists)
Networking is organised into **layers**, each handling one job and trusting the layer below. The classic model has 7 layers; the practical one (TCP/IP) has 4. You mostly care about these:
- **Layer 2 — Data Link:** MAC addresses, switches. Moves frames on the local network.
- **Layer 3 — Network:** IP addresses, routers. Moves packets *between* networks.
- **Layer 4 — Transport:** TCP/UDP, ports. Manages the conversation between services.
- **Layer 7 — Application:** HTTP, DNS, SSH. The stuff you actually use.

Why bother? Layering means each part can change independently. Wi-Fi vs cable is a Layer 1–2 difference — the website (Layer 7) doesn't care. When you troubleshoot or attack, naming the layer tells you *where* to look.
`,
  practice: { type: "recall" },
  checkpoint: [
    { q: "Which port does HTTPS use by default?", o: ["80","22","443","53"], c: 2, e: "443 is HTTPS (encrypted web). 80 is plain HTTP, 22 is SSH, 53 is DNS." },
    { q: "A port number identifies…", o: ["the machine","the specific service on a machine","the network","the country"], c: 1, e: "The IP finds the machine; the port picks the service (web, SSH, mail…) on it." },
    { q: "You need fast delivery and can tolerate a little loss (e.g. a video call). Which protocol?", o: ["TCP","UDP","HTTP","SSH"], c: 1, e: "UDP is fire-and-forget: fast, no resending. TCP guarantees delivery but is slower." },
    { q: "Routers and IP addresses operate at which OSI layer?", o: ["Layer 2 (Data Link)","Layer 3 (Network)","Layer 4 (Transport)","Layer 7 (Application)"], c: 1, e: "IP and routing live at Layer 3. Switches/MAC are Layer 2; ports/TCP are Layer 4." },
  ],
},

"net-5": {
  theory: `
## The problem with one big flat network
Imagine an office where every computer, printer, camera, and the CEO's laptop all sit on one network with no internal walls. It works — but it's a security nightmare. If an attacker compromises the receptionist's PC, nothing stops them reaching the finance server. One breach = access to everything. This is a **flat network**, and it's how lateral movement runs wild.

## VLANs: walls inside the switch
A **VLAN** (Virtual LAN) splits one physical switch into several logical networks. Devices on VLAN 10 can't directly talk to devices on VLAN 20, even though they're plugged into the same switch — unless a router/firewall between them explicitly allows it.

It's like turning one big open-plan room into separate offices with locked doors. Same building, controlled movement.

## Segmentation as a security control
**Network segmentation** is the deliberate practice of breaking a network into zones and controlling traffic between them. Typical zones:
- user workstations
- servers
- guest Wi-Fi
- cameras / IoT / printers
- sensitive systems (finance, HR, domain controllers)

The payoff: when (not if) something gets compromised, the damage is **contained** to one segment. The attacker hits a wall instead of the whole estate. This is the network-level version of *least privilege*.

## Broadcast domains (the performance bonus)
Some traffic is sent to *everyone* on a network (a **broadcast** — e.g. "who has this IP?"). On a huge flat network that's a lot of noise hitting every device. Each VLAN is its own **broadcast domain**, so segmentation also makes the network quieter and faster.

## Microsegmentation
The modern extreme: **microsegmentation** puts controls around individual workloads or even single machines, so that *nothing* talks to anything else unless explicitly permitted. It's the backbone of **zero-trust** networking — "never trust, always verify," even inside your own walls.

For a defender, "is this network segmented?" is one of the highest-value questions you can ask. For an attacker, segmentation is the thing that turns an easy day into a hard one.
`,
  practice: { type: "recall" },
  checkpoint: [
    { q: "What does a VLAN let you do?", o: ["Speed up the internet","Split one switch into separate logical networks","Encrypt all traffic","Assign IP addresses automatically"], c: 1, e: "A VLAN logically separates networks on the same physical switch, controlling who can talk to whom." },
    { q: "The main security benefit of segmentation is…", o: ["Faster downloads","Containing a breach to one zone","Hiding your IP","Cheaper hardware"], c: 1, e: "Segmentation limits blast radius — a compromise in one segment can't freely reach the rest." },
    { q: "A 'flat network' is risky mainly because…", o: ["It's slow","Lateral movement is unrestricted","It uses too many cables","It can't reach the internet"], c: 1, e: "With no internal boundaries, one compromised host can reach everything — attacker's dream." },
    { q: "Microsegmentation is most associated with which model?", o: ["Zero trust","Flat networking","Public Wi-Fi","Dial-up"], c: 0, e: "Microsegmentation enforces 'never trust, always verify' down to individual workloads — the essence of zero trust." },
  ],
},

"net-6": {
  theory: `
## The problem NAT solves
Private IPs (\`192.168.x.x\` etc.) can't travel across the internet. But every device in your home has one. So how do they all reach the web through a single public address from your ISP?

**NAT** (Network Address Translation) is the answer. Your router rewrites the "from" address on outgoing packets to its own public IP, remembers which internal device asked, and rewrites replies back to that device. Dozens of private devices hide behind **one** public address.

Think of a company switchboard: everyone inside has an extension, but the outside world only sees one phone number. The switchboard routes calls to the right extension. That's NAT.

A nice side effect: unsolicited inbound traffic has nowhere to go by default, since there's no mapping for it — a small, accidental layer of protection.

## Firewalls: traffic by the rules
A **firewall** decides which traffic is allowed, based on rules. Rules typically match on source/destination IP, port, and protocol. A good firewall runs **default-deny**: everything is blocked unless a rule explicitly permits it. (The opposite, default-allow, is how networks get owned.)

**Stateless vs stateful:**
- A **stateless** firewall checks each packet in isolation against the rules.
- A **stateful** firewall *remembers connections*. If you started an allowed outbound request, it automatically lets the reply back in — without a separate rule. Almost all modern firewalls are stateful.

## The network edge and the DMZ
The **edge** is the boundary between your network and the internet — usually a router + firewall. Anything you must expose to the public (a web server, a mail server) is risky to place inside your trusted network. So it goes in a **DMZ** (demilitarised zone): a separate segment that the internet can reach, but which has only tightly-controlled access *back into* the internal network.

That way, if the public web server is breached, the attacker is stuck in the DMZ — not sitting next to your databases.

## How this shapes attacks and defence
- Attackers probe the edge for exposed services and firewall holes.
- Defenders minimise what's exposed, default-deny everything else, and isolate public services in a DMZ.
Most "how did they get in?" stories start with one unnecessary open door at the edge.
`,
  practice: { type: "recall" },
  checkpoint: [
    { q: "What does NAT do?", o: ["Encrypts traffic","Lets many private IPs share one public IP","Assigns domain names","Blocks malware"], c: 1, e: "NAT translates private addresses to a shared public one (and back), so a whole network reaches the internet via one public IP." },
    { q: "A 'default-deny' firewall policy means…", o: ["Everything is allowed unless blocked","Everything is blocked unless explicitly allowed","Only the admin is blocked","Nothing is logged"], c: 1, e: "Default-deny blocks all traffic except what rules explicitly permit — far safer than default-allow." },
    { q: "What makes a firewall 'stateful'?", o: ["It has more rules","It remembers connections and allows their replies","It never blocks anything","It runs faster"], c: 1, e: "A stateful firewall tracks established connections and automatically permits their return traffic." },
    { q: "Why put a public web server in a DMZ?", o: ["It's faster","So a breach of it doesn't give direct access to the internal network","To save IP addresses","It's required by law"], c: 1, e: "The DMZ isolates public-facing services; if one is compromised, the attacker is contained there, not next to internal systems." },
  ],
},

"net-7": {
  theory: `
## What a packet capture is
A **packet capture** (a "pcap") is a recording of the actual network traffic flowing past a point — every packet, with all its headers and often its contents. Tools like **Wireshark** (graphical) and **tcpdump** (command line) capture and let you inspect it. It's the closest thing to a security camera for your network.

## Anatomy of a captured packet
Reading a packet is like peeling an onion — each layer wraps the one above:
- **Frame / Ethernet (Layer 2):** source & destination **MAC** addresses — the local hop.
- **IP header (Layer 3):** source & destination **IP** — who's really talking, across networks.
- **TCP/UDP header (Layer 4):** source & destination **ports** — which services, plus TCP flags (SYN, ACK…).
- **Payload (Layer 7):** the actual data — an HTTP request, a DNS query, etc.

So to answer "where was this going?" you read the destination IP (Layer 3) and port (Layer 4). To answer "what was it doing?" you read the payload (Layer 7).

## What a defender looks for
Staring at thousands of packets, analysts hunt for things that don't fit:
- **Unexpected destinations** — a workstation talking to an IP in a country you don't do business with.
- **Plaintext secrets** — credentials or data sent over unencrypted protocols (HTTP, FTP, Telnet). If it's not encrypted, the capture shows it in the clear.
- **Odd ports** — a service running where it shouldn't, or traffic on a high random port.
- **Beaconing** — a host "phoning home" to the same destination at regular intervals, a classic sign of malware command-and-control.

## Filtering: finding the needle
Nobody reads captures packet by packet. You **filter**. In Wireshark you might type \`ip.addr == 10.0.12.37\` to see one host, or \`dns\` to see only DNS, or \`http.request\` for web requests. Filtering is the entire skill — it turns an ocean into the three packets that matter.

## Why this matters
Half of the DFIR cases in Hirasa's Blue Team track are, at heart, "read the evidence and find what doesn't belong." Packet captures are one of the richest forms of that evidence. Learn to read them and a huge amount of defensive work opens up.
`,
  practice: { type: "recall", text: "Lock in the layers: explain to Sentinel where you'd look in a packet to find (a) where it's going and (b) what it's carrying. Then go deeper in the Blue Team lesson Network forensics with Wireshark." },
  checkpoint: [
    { q: "A packet capture (pcap) is…", o: ["A type of firewall","A recording of actual network traffic","A malware scanner","A password list"], c: 1, e: "A pcap records real packets flowing past a point — headers and often contents — for inspection." },
    { q: "To find where a packet was going, you read the…", o: ["MAC address","destination IP and port","payload only","frame checksum"], c: 1, e: "Destination IP (Layer 3) + port (Layer 4) tell you the target machine and service." },
    { q: "Why is traffic over HTTP or Telnet a red flag in a capture?", o: ["It's too fast","It's unencrypted, so data and credentials are visible in the clear","It uses too much bandwidth","It only works on Linux"], c: 1, e: "Unencrypted protocols expose their contents in the capture — including any passwords sent." },
    { q: "A host contacting the same external IP at regular fixed intervals suggests…", o: ["Normal web browsing","Beaconing / command-and-control","A software update","A DNS lookup"], c: 1, e: "Regular, periodic 'phone-home' traffic is classic malware beaconing to a C2 server." },
  ],
},

"net-8": {
  theory: `
## Three quiet protocols that make networks usable
You rarely think about DNS, DHCP and ARP — but nothing works without them, and each is a favourite target for attackers. They're the plumbing.

## DNS — names to numbers
Humans remember \`google.com\`; computers need \`142.250.x.x\`. **DNS** (Domain Name System) is the internet's phone book: it translates names into IP addresses. When you type a web address, your device asks a **resolver**, which walks the DNS hierarchy and returns the IP. The most common record is an **A record** (name → IPv4).

**Attack angle:** **DNS spoofing / poisoning** feeds you a *wrong* answer, sending you to an attacker's server while the address bar looks right. DNS is also abused as a covert channel to sneak data out (DNS exfiltration — you'll see a case on this).

## DHCP — addresses on arrival
When a device joins a network, it doesn't magically know its IP, gateway or DNS server. **DHCP** (Dynamic Host Configuration Protocol) hands all of that out automatically. Your phone joins the Wi-Fi, says "I need an address," and the DHCP server leases it one plus the settings it needs.

**Attack angle:** a **rogue DHCP server** can hand victims a malicious gateway or DNS server, quietly routing their traffic through the attacker.

## ARP — IP to hardware, on the local wire
Within a single network, devices actually deliver frames using **MAC** (hardware) addresses, not IPs. **ARP** (Address Resolution Protocol) is how a device asks "who has IP \`192.168.1.1\`? Tell me your MAC." The owner replies, and traffic can flow. ARP only works **inside the local network** — it never crosses a router.

**Attack angle:** **ARP spoofing** lets an attacker on the same network claim to be the gateway, so victims send their traffic *through the attacker* first — a classic **man-in-the-middle**. It's powerful precisely because ARP has no built-in authentication.

## The pattern
Notice the theme: these protocols were designed for a trusting world and mostly **don't verify who's answering**. That's why each one has a spoofing attack. Knowing how the glue works — and where it's weak — is exactly what separates someone who "uses networks" from someone who can secure them.
`,
  practice: { type: "recall" },
  checkpoint: [
    { q: "What does DNS do?", o: ["Assigns IP addresses to new devices","Translates domain names into IP addresses","Maps IPs to MAC addresses","Encrypts web traffic"], c: 1, e: "DNS resolves human-friendly names to IP addresses — the internet's phone book." },
    { q: "A device just joined the Wi-Fi and automatically got an IP, gateway and DNS. That was…", o: ["DNS","ARP","DHCP","NAT"], c: 2, e: "DHCP leases addresses and network settings to devices as they join." },
    { q: "ARP maps…", o: ["names to IPs","IPs to MAC addresses on the local network","ports to services","public to private IPs"], c: 1, e: "ARP resolves an IP to its hardware (MAC) address, and only works within the local network." },
    { q: "ARP spoofing enables which attack?", o: ["Ransomware","Man-in-the-middle","SQL injection","Password cracking"], c: 1, e: "By claiming to be the gateway, an attacker makes victims route traffic through them — a man-in-the-middle." },
  ],
},

});
