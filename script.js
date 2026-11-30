/* =========================================
   1. MENU MOBILE
   ========================================= */
const burger = document.getElementById('burger');
const navLinks = document.getElementById('nav-links');

if (burger && navLinks) {
    burger.setAttribute('aria-expanded', 'false');

    burger.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('active');
        const icon = burger.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-bars', !isOpen);
            icon.classList.toggle('fa-xmark', isOpen);
        }
        burger.setAttribute('aria-expanded', String(isOpen));
        burger.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
    });
}

/* =========================================
   2. HEADER SCROLL
   ========================================= */
const header = document.getElementById('header');
if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 50);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

/* =========================================
   3. REVEAL AU SCROLL
   ========================================= */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealElements = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });

    revealElements.forEach((el) => revealObserver.observe(el));
} else {
    revealElements.forEach((el) => el.classList.add('active'));
}

/* =========================================
   4. COMPTEURS ANIMÉS
   ========================================= */
const counters = document.querySelectorAll('.counter');

const animateCounter = (counter) => {
    const target = Number(counter.dataset.target) || 0;
    const duration = 1500;
    const start = performance.now();

    const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        counter.textContent = Math.floor(target * eased).toLocaleString('fr-FR');
        if (progress < 1) requestAnimationFrame(step);
        else counter.textContent = target.toLocaleString('fr-FR');
    };
    requestAnimationFrame(step);
};

if (counters.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        counters.forEach((c) => counterObserver.observe(c));
    } else {
        counters.forEach((c) => {
            c.textContent = Number(c.dataset.target || 0).toLocaleString('fr-FR');
        });
    }
}

/* =========================================
   5. LECTURE D'ARTICLE DANS UN PANNEAU LATÉRAL
   ========================================= */
(function () {
    const panel = document.getElementById('reader-panel');
    const overlay = document.getElementById('reader-overlay');
    const content = document.getElementById('reader-content');
    const scrollBox = document.getElementById('reader-scroll');
    const closeBtn = document.getElementById('reader-close');
    const prevBtn = document.getElementById('reader-prev');
    const nextBtn = document.getElementById('reader-next');
    const cards = Array.from(document.querySelectorAll('[data-article]'));
    if (!panel || !overlay || !content || !cards.length) return;

    const keys = cards.map((c) => c.dataset.article);
    let current = -1;
    let lastFocus = null;

    const render = (index) => {
        const tpl = document.getElementById('article-' + keys[index]);
        if (!tpl) return;
        content.innerHTML = '';
        content.appendChild(tpl.content.cloneNode(true));
        scrollBox.scrollTop = 0;
        current = index;
        cards.forEach((c, i) => c.classList.toggle('is-reading', i === index));
        prevBtn.style.visibility = index > 0 ? 'visible' : 'hidden';
        nextBtn.style.visibility = index < keys.length - 1 ? 'visible' : 'hidden';
    };

    const open = (index) => {
        if (panel.classList.contains('open')) { render(index); return; }
        lastFocus = document.activeElement;
        render(index);
        overlay.hidden = false;
        requestAnimationFrame(() => {
            overlay.classList.add('open');
            panel.classList.add('open');
        });
        panel.setAttribute('aria-hidden', 'false');
        document.body.classList.add('reader-open');
        panel.focus();
        history.replaceState(null, '', '#article-' + keys[index]);
    };

    const close = () => {
        panel.classList.remove('open');
        overlay.classList.remove('open');
        panel.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('reader-open');
        cards.forEach((c) => c.classList.remove('is-reading'));
        setTimeout(() => { overlay.hidden = true; }, 350);
        history.replaceState(null, '', window.location.pathname + window.location.search);
        if (lastFocus) lastFocus.focus();
        current = -1;
    };

    cards.forEach((card, i) => card.addEventListener('click', (e) => { e.preventDefault(); open(i); }));
    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', close);
    prevBtn.addEventListener('click', () => { if (current > 0) { render(current - 1); history.replaceState(null, '', '#article-' + keys[current]); } });
    nextBtn.addEventListener('click', () => { if (current < keys.length - 1) { render(current + 1); history.replaceState(null, '', '#article-' + keys[current]); } });

    document.addEventListener('keydown', (e) => {
        if (!panel.classList.contains('open')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'Tab') {
            const f = panel.querySelectorAll('button');
            const visible = Array.from(f).filter((b) => b.style.visibility !== 'hidden');
            const first = visible[0], last = visible[visible.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    });

    // Lien direct : actualites.html#article-palmier
    const hash = window.location.hash.replace('#article-', '');
    const startIndex = keys.indexOf(hash);
    if (window.location.hash.startsWith('#article-') && startIndex > -1) open(startIndex);
})();
