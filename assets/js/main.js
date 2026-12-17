// THEME TOGGLE

const themeIcon = document.querySelector('.theme-icon');
if (themeIcon) {
    // Load saved theme 
    if (localStorage.getItem('theme') === 'light') {

        document.body.classList.add('light');
        themeIcon.innerHTML = '<i class="fas fa-sun"></i>';
    }

    // Toggle theme
    themeIcon.addEventListener('click', () => {
        document.body.classList.toggle('light');
        const isLight = document.body.classList.contains('light');
        localStorage.setItem(
            'theme',
            isLight ? 'light' : 'dark'
        );

        themeIcon.innerHTML = isLight
            ? '<i class="fas fa-sun"></i>'
            : '<i class="fas fa-moon"></i>';
    });
}

// ABOUT PHOTO TOGGLE

const photoCard = document.querySelector('.photo-card');
if (photoCard) {
    const photo = photoCard.querySelector('img');
    const photos = [
        {
            src: '../assets/images/me/usual.jpg',
            alt: 'Me in casual clothes',
            caption: 'me, usually'
        },
        {
            src: '../assets/images/me/traditionals.jpg',
            alt: 'Me wearing traditional clothes',
            caption: 'me but in traditionals'
        }
    ];

    const caption = photoCard.querySelector('.photo-caption');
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

// =========================
// HOVER PREVIEW
// =========================

const hoverPreview = document.getElementById('hoverPreview');

function show(text) {

    if (!hoverPreview) return;

    hoverPreview.textContent = text;

    hoverPreview.style.opacity = "1";

    hoverPreview.style.filter = "blur(0px)";
}

function hide() {

    if (!hoverPreview) return;

    hoverPreview.style.opacity = "0";

    hoverPreview.style.filter = "blur(10px)";

    hoverPreview.textContent = "";
}

// Only run if element exists
if (hoverPreview) {

    hide();

    document.querySelectorAll('[data-hover]').forEach(el => {

        el.addEventListener('mouseenter', () => show(el.dataset.hover));

        el.addEventListener('mouseleave', hide);

    });

}

// =========================
// SOCIAL HOVER TEXT
// =========================

document.querySelectorAll('.socials a').forEach(link => {

    const icon = link.querySelector('i');

    if (!icon) return;

    let text = "";

    if (icon.classList.contains('fa-github'))
        text = "my code & repositories";

    else if (icon.classList.contains('fa-twitter'))
        text = "random thoughts online";

    else if (icon.classList.contains('fa-instagram'))
        text = "strictly non-professional";

    else if (icon.classList.contains('fa-medium'))
        text = "long-form writing";

    else if (icon.classList.contains('fa-linkedin'))
        text = "professional presence";

    link.addEventListener('mouseenter', () => show(text));

    link.addEventListener('mouseleave', hide);

});
