// Motion design du site MON VÉHICULE (GSAP + ScrollTrigger).
// - « Allumage » à l'ouverture : phares, logo et titre qui s'allument.
// - Chaque section se dévoile au défilement (titres, cartes, marques).
// - Parallaxe du héros, barre de progression dorée, boutons aimantés.
// Rien n'est animé si le téléphone demande moins d'animations, et le site
// reste entièrement utilisable si GSAP ne se charge pas.
(function () {
    'use strict';
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;

    // ---------------------------------------------------------------------------
    // Styles
    // ---------------------------------------------------------------------------
    const css = `
        .mv-motion .luxury-reveal { animation: none !important; }
        #mv-progress { position: fixed; left: 0; top: 0; height: 3px; width: 100%; z-index: 9999; transform-origin: 0 50%; transform: scaleX(0);
            background: linear-gradient(90deg, #8a6a12, #d4af37, #f4e4a6); box-shadow: 0 0 12px rgba(212,175,55,.8); pointer-events: none; }
        #mv-ignition { position: fixed; inset: 0; z-index: 10000; background: #050403; display: flex; align-items: center; justify-content: center;
            flex-direction: column; overflow: hidden; cursor: pointer; }
        #mv-ignition .beam { position: absolute; top: 50%; width: 90vmax; height: 40vmax; margin-top: -20vmax; opacity: 0;
            background: radial-gradient(ellipse at 0% 50%, rgba(255,240,200,.55) 0%, rgba(212,175,55,.18) 35%, transparent 70%); filter: blur(6px); }
        #mv-ignition .beam.l { left: 50%; margin-left: -4vmax; transform-origin: 0 50%; }
        #mv-ignition .beam.r { right: 50%; margin-right: -4vmax; transform-origin: 100% 50%; transform: scaleX(-1); }
        #mv-ignition .lights { display: flex; gap: 18vmin; position: relative; }
        #mv-ignition .lamp { width: 7vmin; height: 2.6vmin; border-radius: 999px; background: #f4e4a6; opacity: 0;
            box-shadow: 0 0 2vmin #fff, 0 0 6vmin #d4af37, 0 0 14vmin rgba(212,175,55,.8); }
        #mv-ignition .word { margin-top: 6vmin; font: 900 clamp(34px, 9vw, 96px)/1 Montserrat, system-ui, sans-serif; letter-spacing: .08em; color: transparent;
            background: linear-gradient(180deg, #fff6d8 10%, #d4af37 60%, #8a6a12 100%); -webkit-background-clip: text; background-clip: text; }
        #mv-ignition .word span { display: inline-block; opacity: 0; }
        #mv-ignition .sub { margin-top: 2vmin; font: 600 clamp(12px, 2.4vw, 18px) system-ui, sans-serif; letter-spacing: .4em; color: #d4af37; opacity: 0; }
        #mv-ignition .line { width: 0; height: 2px; margin-top: 3vmin; background: linear-gradient(90deg, transparent, #d4af37, transparent); }
        #mv-ignition .skip { position: absolute; bottom: 24px; right: 24px; font: 600 12px system-ui; letter-spacing: .2em; color: rgba(255,255,255,.45); }
        .mv-tilt { transform-style: preserve-3d; will-change: transform; }
        .model-card img { transition: transform .5s cubic-bezier(.2,.8,.2,1) !important; }
    `;
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    if (reduce) return;
    document.documentElement.classList.add('mv-motion');

    // ---------------------------------------------------------------------------
    // Allumage (une fois par visite)
    // ---------------------------------------------------------------------------
    let ignitionEl = null;
    // Écran d'allumage posé tout de suite (avant le chargement de GSAP) pour
    // que le visiteur ne voie pas le site s'afficher puis disparaître.
    function createIgnition() {
        const pre = document.getElementById('mv-ignition');
        if (!document.documentElement.classList.contains('mv-ign') || sessionStorage.getItem('mvIgnition')) { if (pre) pre.remove(); return; }
        sessionStorage.setItem('mvIgnition', '1');
        const el = pre || document.createElement('div');
        el.id = 'mv-ignition';
        el.setAttribute('aria-hidden', 'true');
        const word = 'MON VÉHICULE'.split('').map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
        el.innerHTML = `<div class="beam l"></div><div class="beam r"></div>
            <div class="lights"><div class="lamp"></div><div class="lamp"></div></div>
            <div class="word">${word}</div><div class="line"></div><div class="sub">L'EXCELLENCE AUTOMOBILE AFRICAINE</div>
            <div class="skip">TOUCHER POUR PASSER</div>`;
        if (!pre) document.body.appendChild(el);
        document.body.style.overflow = 'hidden';
        ignitionEl = el;
    }

    function endIgnition() {
        if (ignitionEl) ignitionEl.remove();
        ignitionEl = null;
        document.body.style.overflow = '';
        document.documentElement.classList.remove('mv-ign');
    }

    function ignition(gsap) {
        const el = ignitionEl;
        if (!el) { document.documentElement.classList.remove('mv-ign'); return Promise.resolve(); }
        return new Promise((resolve) => {
            const tl = gsap.timeline({
                onComplete: () => { endIgnition(); resolve(); },
            });
            tl.call(() => document.documentElement.classList.remove('mv-ign'), null, 1.2);
            tl.to(el.querySelectorAll('.lamp'), { opacity: 1, duration: .08, repeat: 3, yoyo: true, stagger: .05, ease: 'none' })
              .to(el.querySelectorAll('.lamp'), { opacity: 1, duration: .1 })
              .to(el.querySelectorAll('.beam'), { opacity: 1, scaleX: (i) => (i ? -1 : 1), duration: .5, ease: 'power2.out' }, '<')
              .to(el.querySelectorAll('.word span'), { opacity: 1, duration: .05, stagger: { each: .045, from: 'center' } }, '-=.25')
              .from(el.querySelector('.word'), { scale: .85, filter: 'blur(8px)', duration: .7, ease: 'power3.out' }, '<')
              .to(el.querySelector('.line'), { width: 'min(60vw, 420px)', duration: .5, ease: 'power2.inOut' }, '-=.3')
              .to(el.querySelector('.sub'), { opacity: 1, duration: .4 }, '-=.2')
              .to(el, { clipPath: 'inset(0 0 100% 0)', duration: .7, ease: 'power4.inOut', delay: .35 });
            el.addEventListener('click', () => tl.progress(1));
        });
    }

    // ---------------------------------------------------------------------------
    // Animations de la page
    // ---------------------------------------------------------------------------
    function run(gsap, ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);

        // Barre de progression
        const bar = document.createElement('div');
        bar.id = 'mv-progress';
        document.body.appendChild(bar);
        gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

        // Héros : entrée puis parallaxe
        const hero = document.getElementById('accueil');
        if (hero) {
            const title = hero.querySelector('h1'), sub = hero.querySelector('h1 + p'), actions = hero.querySelector('.hero-actions');
            gsap.from([hero.querySelector('.logo-circle'), title, sub, hero.querySelector('.luxury-line'), actions].filter(Boolean),
                { y: 60, opacity: 0, filter: 'blur(10px)', duration: 1.1, stagger: .12, ease: 'power3.out', clearProps: 'filter' });
            const carousel = hero.querySelector('.infinite-carousel');
            gsap.to(hero.querySelector('.brand-logo'), { yPercent: -35, opacity: 0, ease: 'none',
                scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
            if (actions) gsap.to(actions, { yPercent: -60, opacity: 0, ease: 'none',
                scrollTrigger: { trigger: hero, start: '20% top', end: '80% top', scrub: true } });
            if (carousel) gsap.to(carousel, { scale: 1.15, opacity: .35, ease: 'none',
                scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
            if (fine && title) {
                hero.addEventListener('mousemove', (e) => {
                    const r = hero.getBoundingClientRect();
                    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
                    gsap.to(hero.querySelector('.brand-logo'), { x: x * 30, y: y * 20, rotationY: x * 8, rotationX: -y * 8, duration: .8, ease: 'power2.out' });
                });
            }
        }

        // Titres de section : dévoilement par un rideau + ligne dorée qui se trace
        document.querySelectorAll('section h2.holographic-text').forEach((h) => {
            gsap.fromTo(h, { clipPath: 'inset(0 0 100% 0)', y: 40 }, { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1, ease: 'power4.out',
                scrollTrigger: { trigger: h, start: 'top 85%' } });
            const line = h.parentElement && h.parentElement.querySelector('.luxury-line');
            if (line) gsap.fromTo(line, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'power2.inOut', delay: .3, scrollTrigger: { trigger: h, start: 'top 85%' } });
            const p = h.nextElementSibling && h.nextElementSibling.tagName === 'P' ? h.nextElementSibling : null;
            if (p) gsap.from(p, { opacity: 0, y: 24, duration: .8, delay: .25, scrollTrigger: { trigger: h, start: 'top 85%' } });
        });

        // Grille des marques : cartes qui se retournent en cascade, logo qui « s'allume »
        const brandsAnim = () => {
            const cards = document.querySelectorAll('#brands-grid > *');
            if (!cards.length) return;
            gsap.set(cards, { transformPerspective: 800 });
            gsap.fromTo(cards, { opacity: 0, rotationX: -70, y: 60 }, { opacity: 1, rotationX: 0, y: 0, duration: .9, ease: 'back.out(1.6)',
                stagger: { each: .05, grid: 'auto', from: 'start' }, scrollTrigger: { trigger: '#brands-grid', start: 'top 80%' } });
            gsap.fromTo(document.querySelectorAll('#brands-grid .mv-brand-logo'), { scale: .4, opacity: 0 }, { scale: 1, opacity: 1, duration: .6,
                ease: 'back.out(2.5)', stagger: .05, delay: .35, scrollTrigger: { trigger: '#brands-grid', start: 'top 80%' } });
        };
        brandsAnim();

        // Véhicules d'occasion (chargés après coup) : glissent depuis la droite
        const occ = document.getElementById('occasion-cards-container');
        if (occ) {
            const animOcc = () => {
                const cards = [...occ.children].filter((c) => !c.dataset.mvIn);
                if (!cards.length) return;
                cards.forEach((c) => { c.dataset.mvIn = '1'; });
                // Les cartes arrivent après le reste de la page : on les anime dès
                // que la rangée est visible (tout de suite si elle l'est déjà).
                const play = () => gsap.fromTo(cards, { x: 160, opacity: 0, rotationY: -25, transformPerspective: 900 },
                    { x: 0, opacity: 1, rotationY: 0, duration: 1, ease: 'power3.out', stagger: .1, clearProps: 'transform' });
                if (occ.getBoundingClientRect().top < window.innerHeight * .9) play();
                else {
                    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); play(); } }, { threshold: .15 });
                    io.observe(occ);
                }
            };
            new MutationObserver(animOcc).observe(occ, { childList: true });
            animOcc();
        }

        // Prestations : cartes qui montent, icône qui tourne et s'allume
        document.querySelectorAll('#prestations .service-card, #apropos .service-card, #apropos .crystal-effect').forEach((card, i) => {
            gsap.from(card, { y: 90, opacity: 0, scale: .94, duration: 1, ease: 'power3.out', delay: (i % 3) * .08,
                scrollTrigger: { trigger: card, start: 'top 88%' } });
            const icon = card.querySelector('.gold-gradient');
            if (icon) gsap.from(icon, { rotation: -180, scale: 0, duration: .9, ease: 'back.out(2)', delay: .25 + (i % 3) * .08,
                scrollTrigger: { trigger: card, start: 'top 88%' } });
            card.querySelectorAll('li').forEach((li, k) => gsap.from(li, { x: -20, opacity: 0, duration: .4, delay: .45 + k * .07,
                scrollTrigger: { trigger: card, start: 'top 85%' } }));
        });

        // Section Partage et chiffres : simple montée
        document.querySelectorAll('#partage > div > *, #apropos .grid > *').forEach((el) => {
            gsap.from(el, { y: 50, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
        });

        // Cartes inclinées au survol (ordinateur)
        if (fine) {
            const tilt = (el) => {
                if (el.dataset.mvTilt) return; el.dataset.mvTilt = '1'; el.classList.add('mv-tilt');
                el.addEventListener('mousemove', (e) => {
                    const r = el.getBoundingClientRect();
                    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
                    gsap.to(el, { rotationY: x * 10, rotationX: -y * 10, transformPerspective: 700, duration: .4, ease: 'power2.out' });
                });
                el.addEventListener('mouseleave', () => gsap.to(el, { rotationY: 0, rotationX: 0, duration: .6, ease: 'power3.out' }));
            };
            const tiltAll = () => document.querySelectorAll('#brands-grid > *, #prestations .service-card, #occasion-cards-container > *').forEach(tilt);
            tiltAll();
            if (occ) new MutationObserver(tiltAll).observe(occ, { childList: true });

            // Boutons aimantés
            document.querySelectorAll('.luxury-btn-animated, .outline-btn-animated, .ultra-luxury-btn, .luxury-btn').forEach((b) => {
                b.addEventListener('mousemove', (e) => {
                    const r = b.getBoundingClientRect();
                    gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .3 });
                });
                b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: .5, ease: 'elastic.out(1, .4)' }));
            });
        }

        // Fenêtre d'une marque : les modèles arrivent en cascade
        if (typeof window.openBrandModal === 'function') {
            const open = window.openBrandModal;
            window.openBrandModal = function (brand) {
                open(brand);
                const cards = document.querySelectorAll('#brand-content .model-card');
                gsap.fromTo(cards, { y: 40, opacity: 0, scale: .95 }, { y: 0, opacity: 1, scale: 1, duration: .55, ease: 'power3.out', stagger: .04, clearProps: 'transform' });
            };
        }

        // Les grilles régénérées (marques) relancent leur animation
        const grid = document.getElementById('brands-grid');
        if (grid) new MutationObserver(() => { ScrollTrigger.refresh(); }).observe(grid, { childList: true });
        window.addEventListener('load', () => ScrollTrigger.refresh());
    }

    // ---------------------------------------------------------------------------
    // Chargement de GSAP (sans bloquer le site)
    // ---------------------------------------------------------------------------
    function load(src) {
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src; s.onload = resolve; s.onerror = reject;
            document.head.appendChild(s);
        });
    }
    const start = () => {
        createIgnition();
        return load('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js')
            .then(() => load('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js'))
            .then(() => ignition(window.gsap).then(() => run(window.gsap, window.ScrollTrigger)))
            .catch(() => { endIgnition(); document.documentElement.classList.remove('mv-motion'); });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
