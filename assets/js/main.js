// =========================
// THEME TOGGLE (GLOBAL)
// =========================
const themeIcon = document.querySelector('.theme-icon');
if (themeIcon) {
    try {
        if (localStorage.getItem('theme') === 'light') {
            document.body.classList.add('light');
            themeIcon.innerHTML = '<i class="fas fa-sun"></i>';
        }
    } catch (e) { /* storage unavailable */ }
    themeIcon.addEventListener('click', () => {
        document.body.classList.toggle('light');
        const isLight = document.body.classList.contains('light');
        try { localStorage.setItem('theme', isLight ? 'light' : 'dark'); } catch (e) { /* storage unavailable */ }
        themeIcon.innerHTML = isLight
            ? '<i class="fas fa-sun"></i>'
            : '<i class="fas fa-moon"></i>';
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
