// =========================
// THEME TOGGLE (GLOBAL)
// =========================
const themeIcon = document.querySelector('.theme-icon');
if (themeIcon) {
    const syncThemeIcon = (isLight) => {
        themeIcon.innerHTML = isLight
            ? '<i class="fas fa-sun"></i>'
            : '<i class="fas fa-moon"></i>';
        themeIcon.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
    };

    try {
        if (localStorage.getItem('theme') === 'light') {
            document.body.classList.add('light');
            syncThemeIcon(true);
        } else {
            syncThemeIcon(false);
        }
    } catch (e) { /* storage unavailable */ }

    const applyThemeToggle = () => {
        document.body.classList.toggle('light');
        const isLight = document.body.classList.contains('light');
        try { localStorage.setItem('theme', isLight ? 'light' : 'dark'); } catch (e) { /* storage unavailable */ }
        syncThemeIcon(isLight);
        themeIcon.classList.remove('is-toggling');
        void themeIcon.offsetWidth;
        themeIcon.classList.add('is-toggling');
    };

    themeIcon.addEventListener('click', () => {
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!document.startViewTransition || reducedMotion) {
            applyThemeToggle();
            return;
        }

        const rect = themeIcon.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const endRadius = Math.hypot(
            Math.max(x, window.innerWidth - x),
            Math.max(y, window.innerHeight - y)
        );

        const transition = document.startViewTransition(() => {
            applyThemeToggle();
        });

        transition.ready.then(() => {
            document.documentElement.animate(
                {
                    clipPath: [
                        `circle(0px at ${x}px ${y}px)`,
                        `circle(${endRadius}px at ${x}px ${y}px)`
                    ]
                },
                {
                    duration: 460,
                    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                    pseudoElement: '::view-transition-new(root)'
                }
            );
        }).catch(() => { /* ignore aborted transition */ });
    });
}

// =========================
// HOVER PREVIEW (HOME)
// =========================
const hoverPreview = document.getElementById('hoverPreview');
function show(text) {
    if (!hoverPreview) return;
    hoverPreview.textContent = text;
    hoverPreview.style.opacity = '1';
    hoverPreview.style.filter = 'blur(0px)';
}
function hide() {
    if (!hoverPreview) return;
    hoverPreview.style.opacity = '0';
    hoverPreview.style.filter = 'blur(10px)';
    hoverPreview.textContent = '';
}
if (hoverPreview) {
    hide();
    document.querySelectorAll('[data-hover]').forEach(el => {
        el.addEventListener('mouseenter', () => show(el.dataset.hover));
        el.addEventListener('mouseleave', hide);
    });
}

// =========================
// SOCIAL HOVER TEXT (HOME)
// =========================
document.querySelectorAll('.socials a').forEach(link => {
    const icon = link.querySelector('i');
    if (!icon) return;
    let text = '';
    if (icon.classList.contains('fa-github'))
        text = 'my code & repositories';
    else if (icon.classList.contains('fa-twitter'))
        text = 'random thoughts online';
    else if (icon.classList.contains('fa-instagram'))
        text = 'strictly non-professional';
    else if (icon.classList.contains('fa-medium'))
        text = 'long-form writing';
    else if (icon.classList.contains('fa-linkedin'))
        text = 'professional presence';
    link.addEventListener('mouseenter', () => show(text));
    link.addEventListener('mouseleave', hide);
});

// =========================
// HOME PAGE ENHANCEMENTS
// =========================
if (document.body.classList.contains('home-page')) {
    const siteHeader = document.getElementById('siteHeader');
    const updateHeader = () => {
        if (!siteHeader) return;
        siteHeader.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    const navLinks = Array.from(document.querySelectorAll('.home-nav a[href^="#"]'));
    const sections = Array.from(document.querySelectorAll('.home-section[id]'));
    if ('IntersectionObserver' in window) {
        const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reducedMotion) {
            const revealObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        revealObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
            sections.forEach(section => {
                section.classList.add('home-reveal-ready');
                revealObserver.observe(section);
            });
        }
        if (navLinks.length) {
            const navObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    const id = entry.target.getAttribute('id');
                    navLinks.forEach(link => {
                        link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
                    });
                });
            }, { rootMargin: '-35% 0px -55% 0px' });
            sections.forEach(section => navObserver.observe(section));
        }
    }
}

// =========================
// BLOG SEARCH & TAG FILTER
// =========================
const blogSearch = document.getElementById('blogSearch');
const blogList = document.getElementById('blogList');
if (blogSearch && blogList) {
    // Pre-indexed plain text for instant full-text search (works online & file://)
    const BLOG_FULLTEXT = {
        'protocols-explained/': "december 2026 5 min read protocols explained if networks are the roads, protocols are the rules of the road. they define how devices start a conversation, format messages, check for errors, and decide whether the traffic stays private. a protocol is simply an agreed-upon way for two systems to communicate. instead of cramming every job into one giant standard, the internet layers smaller protocols on top of each other. one layer handles addressing, another handles delivery, and another defines what the actual message means—such as a web page or an email. at the transport layer, most traffic uses either TCP or UDP. TCP is careful and reliable: before sending real data, both sides perform a three-way handshake (SYN, SYN-ACK, ACK) to agree on the connection. if a packet goes missing or arrives out of order, TCP asks for it again and puts everything back together. that makes it ideal for web pages, file transfers, and remote logins. UDP takes the opposite approach. it sends packets without setting up a connection or waiting for confirmation. because it has less overhead, UDP is faster—which is why video calls, online games, and standard DNS queries rely on it when speed matters more than retransmitting every dropped packet. every protocol trades something off—usually speed, reliability, or security. above TCP and UDP sit the application protocols you encounter every day. knowing what each one does—and its default port—helps you quickly read logs, firewall rules, and traffic captures: DNS (port 53) translates domain names into IP addresses so devices know where to connect HTTP and HTTPS (ports 80 and 443) carry web pages and APIs between browsers and servers SSH (port 22) provides an encrypted command-line connection to remote machines SMTP, IMAP, and POP3 handle sending and retrieving email across mail servers and clients FTP and SFTP transfer files, though SFTP secures the session inside SSH ARP and ICMP work lower down: ARP maps IP addresses to local MAC addresses, while ICMP powers diagnostics like ping from a security perspective, one of the most important differences between protocols is whether they send data in plaintext or encrypt it. older protocols like HTTP, FTP, and Telnet transmit usernames, passwords, and messages in a form anyone on the path can read or alter. modern equivalents wrap that conversation in encryption. HTTPS runs HTTP over TLS, which verifies the server\u0027s identity with a certificate and encrypts the traffic so eavesdroppers cannot read or quietly tamper with it. SSH does a similar job for remote administration, replacing unencrypted Telnet. a simple way to build intuition is to open your browser\u0027s developer tools, visit a page, and inspect the Network tab. you can watch individual HTTP requests, headers, and status codes move back and forth in real time. if any of the addressing or port terms feel fuzzy, revisit networking basics and pair the two guides together. #protocols #networking #cybersecurity #learning",
        'networking-basics/': "december 2026 5 min read networking basics every website you open, message you send, and security issue you investigate happens over a network. understanding how devices find each other and move data is one of the highest-value foundations in cybersecurity. at its simplest, a network is two or more devices connected so they can share data. your home Wi-Fi linking a phone, a laptop, and a router is a local area network (LAN). when your router connects that home network to the wider internet through your service provider, you are reaching across a wide area network (WAN). to send data to the right place, devices rely on two kinds of addresses. a MAC address is a hardware identifier used to reach devices sitting on the same local network. an IP address is a logical address that lets traffic travel across different networks. inside your home you usually have a private IP (such as 192.168.1.10), while your router shares one public IP with the outside world using a translation step called NAT. most networks today still use IPv4 (four numbers separated by dots), though IPv6 exists to provide a much larger pool of addresses. a subnet mask tells your device whether another IP lives right beside it on the local network or whether the message needs to be handed off to the default gateway—usually your router. reaching the right computer is only half the job. a single machine can run a browser, a chat app, and a remote login service all at once. ports (numbered 0 through 65535) tell the receiving system which program should handle incoming data. for example, port 80 is commonly used for HTTP, port 443 for HTTPS, and port 22 for SSH. an IP address gets traffic to the right device; a port gets it to the right conversation. because humans prefer names over strings of numbers, DNS acts like the internet\u0027s phonebook. when you type a domain name into a browser, your device asks a DNS server for the matching IP address before opening a connection. data does not travel as one giant block. it gets split into small packets, each wrapped with headers containing source and destination information so routers know where to forward it. the whole sequence for loading a web page looks roughly like this: your browser uses DNS to look up the server\u0027s IP address your device checks whether that IP is local or sends packets to the router the router forwards those packets across the internet toward the destination the server receives the packets on the right port and sends a response back your device reassembles the incoming packets and renders the page you do not need a complex lab to see these ideas in action. on your own computer, built-in commands like ip a (or ipconfig on Windows) show your local address and gateway, ping checks basic reachability, nslookup or dig reveals DNS lookups, and traceroute (or tracert) lists the hops packets take across networks. once you can picture addresses, ports, DNS, and packets, network security stops feeling abstract. seeing what normal traffic looks like makes unusual connections, open ports, and misconfigurations much easier to spot. when this mental map feels comfortable, the next natural step is reading protocols explained to see the rules devices follow while talking. #networking #cybersecurity #beginners #fundamentals",
        'malware-explained/': "malware, explained Malware is any software built to harm a device or the people using it. Here are 24 common types, each with a picture, an example and a defence. The labels overlap: one program can be a Trojan, an infostealer and a dropper at once. words used here patch: an update that fixes a flaw. phishing: fake messages that trick you. payload: the harmful part. admin: full control of a device. macro: a mini program inside a document. boot: starting up a device. Virus Worm Macro virus Trojan Remote access Trojan Scareware Dropper and downloader Rootkit Bootkit Backdoor Fileless malware Polymorphic malware Spyware Keylogger Infostealer Banking Trojan Stalkerware Ransomware Wiper Adware Browser hijacker Botnet Cryptojacking Logic bomb spreading 1. Virus think of it as a cold germ that needs a body to live in. what it does A virus hides inside another program or file. It does nothing until that host is run, then copies itself into other files. how it gets in infected downloads, USB drives, shared files. warning signs crashes, damaged or oddly changed files. example CIH, also called Chernobyl (1998), could overwrite disk data and damage a computer\u0027s firmware. stay safe Scan downloads and keep antivirus on. back to list spreading 2. Worm think of it as a chain letter that posts itself. what it does A worm copies itself across networks without a host file, often with no click needed. how it gets in unpatched computers on a network. warning signs slow network, many devices affected at once. example SQL Slammer (2003) spread worldwide within minutes through an unpatched Microsoft database server flaw. stay safe Install updates and use a firewall. back to list spreading 3. Macro virus think of it as a note in a form that orders whoever opens it to act. what it does Office documents can contain small programs called macros. Malicious ones run when you allow them. how it gets in email attachments asking you to enable content. warning signs a document insisting you turn on macros; contacts get mail you didn\u0027t send. example Melissa (1999) arrived as a Word document and emailed itself to the victim\u0027s contacts. stay safe Leave macros off for files from others. back to list disguise 4. Trojan think of it as a gift box with a burglar inside. what it does A Trojan pretends to be something you want. It relies on you to let it in and does not copy itself. how it gets in cracked software, fake apps, attachments. warning signs new unknown programs, odd pop-ups, security tool switched off. example A cracked game or fake app that secretly steals data after installation. stay safe Use official stores and vendor sites. back to list disguise 5. Remote access Trojan think of it as a stranger holding a remote for your computer. what it does A RAT gives an attacker control: screen, files, and sometimes camera and microphone. how it gets in fake downloads and attachments. warning signs cursor moving by itself, camera light on unexpectedly. example DarkComet was a widely abused RAT in the early 2010s. stay safe Avoid unofficial downloads and watch for unknown programs. back to list disguise 6. Scareware think of it as a fake fire alarm that sells you extinguishers. what it does Scareware shows alarming false warnings to push you into paying or installing something. how it gets in adverts and pop-ups on websites. warning signs urgent countdowns, demands to pay or call. example WinFixer showed bogus error reports and sold a useless fix. stay safe Close the tab. Never call numbers shown in pop-ups. back to list disguise 7. Dropper and downloader think of it as a delivery van bringing in more intruders. what it does A dropper carries other malware inside it. A downloader fetches it from the internet. how it gets in attachments, links, fake installers. warning signs new programs you never installed. example Emotet began as a banking Trojan and became a major delivery service for other malware. stay safe Treat unexpected attachments with suspicion. back to list stealth 8. Rootkit think of it as a burglar living inside your walls. what it does A rootkit uses high privileges to hide files and processes, sometimes from security tools too. how it gets in another infection that gains admin rights. warning signs often none; security tools failing is a clue. example In 2005, copy protection on some Sony BMG music CDs installed a rootkit on Windows PCs. stay safe Run offline scans; a clean reinstall may be needed. back to list stealth 9. Bootkit think of it as someone who gets to the building before the guards. what it does A bootkit infects the boot process, so it runs before the operating system and its defences. how it gets in admin access or tampered USB and boot files. warning signs very hard to spot; boot settings changed. example BlackLotus (2023) could get past UEFI Secure Boot on unprotected Windows systems. stay safe Keep firmware and OS updated, with Secure Boot on. back to list stealth 10. Backdoor think of it as a spare key hidden under the mat. what it does A backdoor is a secret way into a system that skips the usual checks. how it gets in planted by attackers, tampered updates, or left by developers. warning signs unknown accounts, strange outgoing connections. example SUNBURST (2020) was slipped into SolarWinds Orion software updates. stay safe Monitor unusual outgoing connections. back to list stealth 11. Fileless malware think of it as a con artist using your own tools. what it does It abuses trusted tools such as PowerShell and lives mostly in memory or the registry. how it gets in phishing and exploited software. warning signs system tools running at odd times. example Poweliks (2014) stored itself in the Windows registry instead of an ordinary file. stay safe Use behaviour-based security and script logging. back to list stealth 12. Polymorphic malware think of it as a thief who changes disguise at every visit. what it does It changes its appearance each time it copies, so fixed signatures miss it. how it gets in the same routes as other malware. warning signs files that scanners flag under varying names. example Virut is a polymorphic file-infecting virus. stay safe Use security tools that judge behaviour. back to list theft 13. Spyware think of it as someone reading over your shoulder. what it does Spyware collects messages, location or activity without your informed consent. how it gets in bundled apps, malicious links, software flaws. warning signs battery drain, data use, unfamiliar permissions. example Pegasus, sold by NSO Group, has been found on phones of journalists and activists. stay safe Update your phone and review permissions. back to list theft 14. Keylogger think of it as a hidden camera above your keyboard. what it does A keylogger records keystrokes, including passwords. how it gets in attachments, downloads, sometimes a plug-in device. warning signs logins from places you don\u0027t know. example Agent Tesla is a common keylogging and data-stealing tool sent through phishing email. stay safe Turn on multi-factor authentication. back to list theft 15. Infostealer think of it as a pickpocket who empties your whole wallet at once. what it does It quickly grabs saved passwords, cookies and wallet data. how it gets in cracked software, game cheats, fake adverts. warning signs account takeovers, unexpected sign-in alerts. example RedLine is a well-known infostealer rented to criminals. stay safe Clean the device, then change passwords and end all sessions. back to list theft 16. Banking Trojan think of it as a fake cash machine front. what it does It targets bank logins, often by overlaying fake screens or altering web pages. how it gets in fake banking or utility apps, SMS links. warning signs unknown transactions, odd extra login screens. example Zeus, first seen around 2007, stole banking details from Windows PCs. stay safe Never give an unknown app accessibility access. back to list theft 17. Stalkerware think of it as a secret tracker slipped into your bag. what it does Monitoring software used to secretly follow a particular person, often a partner. how it gets in someone with access to your unlocked phone. warning signs they know things you never told them; unfamiliar admin apps. example Hidden apps that forward location and messages to another person. stay safe Get support first: removal can alert whoever installed it. back to list extortion 18. Ransomware think of it as someone changing your locks and selling you the key. what it does It locks data and demands money. Many groups also threaten to publish stolen files. how it gets in phishing, weak remote logins, unpatched systems. warning signs files won\u0027t open, new extensions, a ransom note. example WannaCry (2017) hit organisations worldwide, including Britain\u0027s health service. stay safe Keep offline backups and patch quickly. back to list extortion 19. Wiper think of it as an arsonist, not a thief. what it does A wiper aims to destroy. It may pretend to be ransomware. how it gets in compromised networks or poisoned updates. warning signs mass file damage, machines that won\u0027t start. example NotPetya (2017) looked like ransomware but was built so recovery was effectively impossible. stay safe Keep offline backups and test restoring them. back to list abuse 20. Adware think of it as a shop that keeps pushing leaflets in your hand. what it does Adware pushes unwanted adverts and may track what you do. how it gets in free apps and bundled installers. warning signs pop-ups everywhere, slow browsing. example Fireball (2017) took over browsers to generate advertising revenue. stay safe Remove unknown apps and extensions. back to list abuse 21. Browser hijacker think of it as a taxi driver who takes you where he\u0027s paid to. what it does It changes your homepage, search engine or new tab page without proper consent. how it gets in bundled installers and extensions. warning signs homepage or search engine changed. example Toolbars bundled with free installers, such as Conduit search, were widely reported as hijackers. stay safe Untick extras during installs; reset the browser. back to list abuse 22. Botnet think of it as a puppet army with one puppeteer. what it does Infected devices are controlled together to send spam or flood websites. how it gets in weak passwords, unpatched smart devices. warning signs hot or slow router, unexplained traffic. example Mirai (2016) took over cameras and routers that used default passwords. stay safe Change default passwords and update devices. back to list abuse 23. Cryptojacking think of it as someone plugging their machine into your electricity. what it does It mines cryptocurrency on your device without permission. how it gets in hacked websites, apps, extensions. warning signs loud fan, heat, high processor use. example Coinhive\u0027s web mining script (2017) was often planted on hacked sites. stay safe Watch for heat, battery drain and slowness. back to list abuse 24. Logic bomb think of it as a timed trap. what it does Code that stays quiet until a date or event sets it off. how it gets in usually planted by someone with inside access. warning signs often nothing until it goes off. example A UBS PaineWebber system administrator planted one that deleted files in 2002. stay safe Review code changes and limit admin access. back to list if you think you\u0027re infected Disconnect from the network, scan with trusted security software, and change important passwords from a clean device. For work machines, tell your IT team straight away. If you suspect stalkerware, seek support before changing anything.",
        'cybersecurity-basics/': "december 2026 6 min read how to get started with cybersecurity cybersecurity can look like a huge collection of tools and specialisms. you do not need to learn all of it at once. start with the fundamentals, practise in safe environments, and build from there. cybersecurity is about understanding how systems work, where they can go wrong, and how to make them safer. a good starting point is learning the basics behind the technology before relying on tools. begin with networking concepts such as IP addresses, DNS, ports, and how HTTP and HTTPS move information between a browser and a server. these ideas show up in many areas of security. get comfortable using a computer from the command line too. learn how files, permissions, processes, and basic networking commands work in Linux. you do not need to memorize every command; focus on knowing what you are asking the system to do. learn the concept first; use the tool to explore it. once the foundations feel familiar, choose one area to explore. cybersecurity includes many paths, and you can change direction later. for example, you might try: web and application security defensive security and security operations network security digital forensics and incident response practise only in environments made for learning, on systems you own, or where you have explicit permission. beginner-friendly resources such as PortSwigger Web Security Academy provide guided, legal web security labs. the OWASP Top 10 is also a useful overview of common web application risks. as you learn, keep short notes about what a concept means, how you tested it, and how it can be prevented. explaining an idea in your own words is a better check of understanding than collecting a list of tools or copying steps from a tutorial. a simple routine is enough: study one concept, practise it in a safe lab, write down what you learned, and then move to the next one. steady progress matters more than trying to master everything at once. #cybersecurity #beginners #learning"
    };

    const blogCards = Array.from(blogList.querySelectorAll('.blog-card'));
    const blogTagsEl = document.getElementById('blogTags');
    const blogTagSelect = document.getElementById('blogTagSelect');
    const blogCountEl = document.getElementById('blogCount');
    const blogEmptyEl = document.getElementById('blogEmpty');
    const blogClearBtn = document.getElementById('blogSearchClear');
    const blogResetBtn = document.getElementById('blogReset');
    let activeTag = 'all';

    const getTags = (card) => (card.dataset.tags || '')
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(Boolean);

    const cardData = blogCards.map(card => {
        const href = card.getAttribute('href') || '';
        const snippet = document.createElement('p');
        snippet.className = 'blog-match-snippet';
        snippet.hidden = true;
        card.appendChild(snippet);

        const bodyText = BLOG_FULLTEXT[href] || '';
        const metaText = [
            card.querySelector('h2')?.textContent || '',
            card.querySelector('p')?.textContent || '',
            card.querySelector('.blog-date')?.textContent || '',
            card.dataset.tags || ''
        ].join(' ').toLowerCase();

        return {
            el: card,
            href,
            tags: getTags(card),
            metaText,
            bodyRaw: bodyText,
            bodyLower: bodyText.toLowerCase(),
            snippetEl: snippet
        };
    });

    const renderSnippet = (snippetEl, rawBody, term) => {
        snippetEl.textContent = '';
        if (!rawBody || !term) {
            snippetEl.hidden = true;
            return;
        }
        const idx = rawBody.toLowerCase().indexOf(term);
        if (idx === -1) {
            snippetEl.hidden = true;
            return;
        }
        const radius = 64;
        const start = Math.max(0, idx - radius);
        const end = Math.min(rawBody.length, idx + term.length + radius);
        const prefix = (start > 0 ? '…' : '') + rawBody.slice(start, idx);
        const match = rawBody.slice(idx, idx + term.length);
        const suffix = rawBody.slice(idx + term.length, end) + (end < rawBody.length ? '…' : '');

        snippetEl.appendChild(document.createTextNode('in post: "' + prefix));
        const mark = document.createElement('mark');
        mark.textContent = match;
        snippetEl.appendChild(mark);
        snippetEl.appendChild(document.createTextNode(suffix + '"'));
        snippetEl.hidden = false;
    };

    const applyFilter = () => {
        const raw = blogSearch.value.trim().toLowerCase();
        const terms = raw.split(/\s+/).filter(Boolean).map(t => t.replace(/^#/, ''));
        let visible = 0;

        cardData.forEach(item => {
            const matchesTag = activeTag === 'all' || item.tags.includes(activeTag);
            const matchesTerms = terms.every(term =>
                item.metaText.includes(term) ||
                item.tags.some(t => t.includes(term)) ||
                item.bodyLower.includes(term)
            );
            const showCard = matchesTag && matchesTerms;
            item.el.hidden = !showCard;
            if (showCard) visible++;

            // Show contextual snippet when a term matches inside the post body (not just title/desc/tags)
            const bodyOnlyTerm = showCard && terms.find(term => !item.metaText.includes(term) && item.bodyLower.includes(term));
            if (bodyOnlyTerm) {
                renderSnippet(item.snippetEl, item.bodyRaw, bodyOnlyTerm);
            } else {
                item.snippetEl.hidden = true;
                item.snippetEl.textContent = '';
            }
        });

        if (blogTagSelect && blogTagSelect.value !== activeTag) {
            blogTagSelect.value = activeTag;
        }
        if (blogTagsEl) {
            blogTagsEl.querySelectorAll('.blog-tag-btn').forEach(btn => {
                const isActive = btn.dataset.tag === activeTag;
                btn.classList.toggle('is-active', isActive);
                btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
            });
        }
        if (blogClearBtn) blogClearBtn.hidden = raw.length === 0;
        if (blogEmptyEl) blogEmptyEl.hidden = visible > 0;
        if (blogCountEl) {
            const label = visible === 1 ? 'post' : 'posts';
            blogCountEl.textContent = (raw || activeTag !== 'all')
                ? `${visible} of ${cardData.length} ${label}`
                : `${cardData.length} ${label}`;
        }
    };

    // Build tag filter (dropdown or chips)
    const counts = new Map();
    cardData.forEach(item => item.tags.forEach(tag => counts.set(tag, (counts.get(tag) || 0) + 1)));
    const sortedEntries = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

    if (blogTagSelect) {
        const allOpt = document.createElement('option');
        allOpt.value = 'all';
        allOpt.textContent = `all tags (${cardData.length})`;
        blogTagSelect.appendChild(allOpt);
        sortedEntries.forEach(([tag, count]) => {
            const opt = document.createElement('option');
            opt.value = tag;
            opt.textContent = `#${tag} (${count})`;
            blogTagSelect.appendChild(opt);
        });
        blogTagSelect.addEventListener('change', () => {
            activeTag = blogTagSelect.value || 'all';
            applyFilter();
        });
    }

    if (blogTagsEl) {
        const makeChip = (label, value) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'blog-tag-btn' + (value === activeTag ? ' is-active' : '');
            btn.dataset.tag = value;
            btn.setAttribute('aria-pressed', value === activeTag ? 'true' : 'false');
            btn.textContent = label;
            btn.addEventListener('click', () => {
                activeTag = (value !== 'all' && activeTag === value) ? 'all' : value;
                applyFilter();
            });
            return btn;
        };

        blogTagsEl.appendChild(makeChip('all', 'all'));
        sortedEntries.forEach(([tag]) => blogTagsEl.appendChild(makeChip(`#${tag}`, tag)));
    }

    const urlTag = (new URLSearchParams(window.location.search).get('tag') || '')
        .trim()
        .toLowerCase()
        .replace(/^#/, '');
    if (urlTag) {
        if (counts.has(urlTag)) {
            activeTag = urlTag;
        } else {
            blogSearch.value = urlTag;
        }
    }

    // Live-index any future post cards automatically when served over http(s)
    if (location.protocol === 'http:' || location.protocol === 'https:') {
        cardData.forEach(item => {
            if (item.bodyRaw || !item.href) return;
            fetch(item.href)
                .then(r => r.ok ? r.text() : '')
                .then(html => {
                    if (!html) return;
                    const doc = new DOMParser().parseFromString(html, 'text/html');
                    const content = doc.querySelector('article.post-wrapper, main.malware-main, main, article');
                    if (!content) return;
                    content.querySelectorAll('svg, script, style').forEach(el => el.remove());
                    const text = (content.textContent || '').replace(/\s+/g, ' ').trim();
                    item.bodyRaw = text;
                    item.bodyLower = text.toLowerCase();
                    if (blogSearch.value.trim()) applyFilter();
                })
                .catch(() => { /* offline or blocked */ });
        });
    }

    const resetAll = () => {
        blogSearch.value = '';
        activeTag = 'all';
        applyFilter();
        blogSearch.focus();
    };

    blogSearch.addEventListener('input', applyFilter);
    if (blogClearBtn) blogClearBtn.addEventListener('click', () => {
        blogSearch.value = '';
        applyFilter();
        blogSearch.focus();
    });
    if (blogResetBtn) blogResetBtn.addEventListener('click', resetAll);

    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement?.tagName;
        if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
            e.preventDefault();
            blogSearch.focus();
        } else if (e.key === 'Escape' && document.activeElement === blogSearch && blogSearch.value) {
            blogSearch.value = '';
            applyFilter();
        }
    });

    applyFilter();
}

// =========================
// POST FOOTER TAGS -> BLOG SEARCH
// =========================
document.querySelectorAll('.post-tags span').forEach(span => {
    const raw = (span.textContent || '').trim();
    const tag = raw.replace(/^#/, '').toLowerCase();
    if (!tag) return;
    const link = document.createElement('a');
    link.href = `/blog/?tag=${encodeURIComponent(tag)}`;
    link.textContent = raw;
    span.replaceWith(link);
});

// =========================
// RANDOM TWO POSTS IN POST FOOTER
// =========================
const postLinksNav = document.querySelector('.quick-nav.post-links');
if (postLinksNav) {
    const allBlogPosts = [
        { href: '/blog/cybersecurity-basics/', title: 'getting started' },
        { href: '/blog/cybersecurity-terminologies/', title: 'terminologies' },
        { href: '/blog/networking-basics/', title: 'network basics' },
        { href: '/blog/how-data-moves-across-the-internet/', title: 'internet data' },
        { href: '/blog/master-networking-first/', title: 'networking 1st' },
        { href: '/blog/protocols-explained/', title: 'protocols' },
        { href: '/blog/http-status-codes/', title: 'http codes' },
        { href: '/blog/linux-explained/', title: 'linux explained' },
        { href: '/blog/set-up-your-hacking-lab/', title: 'hacking lab' },
        { href: '/blog/malware-explained/', title: 'malware guide' },
        { href: '/blog/cybersecurity-vulnerabilities/', title: 'vulnerabilities' },
        { href: '/blog/owasp-top-10/', title: 'owasp top 10' },
        { href: '/blog/how-to-do-bug-hunting/', title: 'bug hunting' },
        { href: '/blog/how-to-become-a-penetration-tester/', title: 'pentesting' }
    ];
    const currentPath = window.location.pathname.endsWith('/')
        ? window.location.pathname
        : `${window.location.pathname}/`;
    const candidates = allBlogPosts.filter(p => p.href !== currentPath);
    for (let i = candidates.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const picks = candidates.slice(0, 2);
    if (picks.length === 2) {
        postLinksNav.innerHTML = '';
        picks.forEach(post => {
            const a = document.createElement('a');
            a.href = post.href;
            a.textContent = post.title;
            postLinksNav.appendChild(a);
        });
    }
}
// =========================
// ABOUT PHOTO TOGGLE
// =========================
const photoCard = document.querySelector('.photo-card');
if (photoCard) {
    const photo = photoCard.querySelector('img');
    const caption = photoCard.querySelector('.photo-caption');
    const photos = [
        {
            src: '/assets/images/me/usual.jpg',
            alt: 'Me in casual clothes',
            caption: 'me, usually'
        },
        {
            src: '/assets/images/me/traditionals.jpg',
            alt: 'Me wearing traditional clothes',
            caption: 'me but in traditionals'
        }
    ];
    if (photo && caption) {
        const showPhoto = (index) => {
            photo.src = photos[index].src;
            photo.alt = photos[index].alt;
            caption.textContent = photos[index].caption;
        };
        photoCard.addEventListener('pointerenter', () => showPhoto(1));
        photoCard.addEventListener('pointerleave', () => showPhoto(0));
        photoCard.addEventListener('focus', () => showPhoto(1));
        photoCard.addEventListener('blur', () => showPhoto(0));
    }
}
