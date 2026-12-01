// Visuel d'un véhicule d'occasion : sa vraie photo quand elle existe,
// sinon une carte « Photos sur demande » avec le logo de la marque.
// On n'affiche jamais la photo d'un autre véhicule à la place : un client
// doit voir LA voiture en vente.

const MV_SITE_LOGO = 'logo-mon-vehicule';
const MV_WHATSAPP = '221769047999';
const MV_BRAND_LOGOS = {
    'mercedes': 'mercedes', 'mercedes-benz': 'mercedes', 'bmw': 'bmw', 'audi': 'audi', 'toyota': 'toyota',
    'volkswagen': 'volkswagen', 'peugeot': 'peugeot', 'renault': 'renault', 'nissan': 'nissan', 'honda': 'honda',
    'hyundai': 'hyundai', 'kia': 'kia', 'ford': 'ford', 'chevrolet': 'chevrolet', 'mitsubishi': 'mitsubishi',
    'suzuki': 'suzuki', 'jetour': 'jetour', 'mahindra': 'mahindra', 'baic': 'baic', 'jmc': 'jmc', 'jac': 'jac', 'isuzu': 'isuzu',
};

function mvHasPhoto(url) {
    return typeof url === 'string' && /^https?:\/\//.test(url.trim()) && !url.includes(MV_SITE_LOGO);
}

function mvBrandLogo(marque) {
    const key = String(marque || '').trim().toLowerCase().replace(/\s+/g, '-');
    const id = MV_BRAND_LOGOS[key] || MV_BRAND_LOGOS[key.split('-')[0]];
    return id ? `images/marques/${id}.webp` : null;
}

function mvEscape(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Photos réelles d'un véhicule (principale + galerie), sans le logo du site ni doublons. */
function mvVehiclePhotos(vehicle) {
    const all = [vehicle.image, ...(Array.isArray(vehicle.galerie) ? vehicle.galerie : [])];
    return [...new Set(all.filter(mvHasPhoto).map((u) => u.trim()))];
}

/**
 * HTML de l'image d'un véhicule pour une carte.
 * @param {object} vehicle
 * @param {string} heightClass ex. 'h-48'
 * @param {string} extra classes en plus sur l'image (zoom au survol…)
 */
function mvVehicleVisual(vehicle, heightClass = 'h-48', extra = '') {
    const name = `${vehicle.marque || ''} ${vehicle.modele || ''}`.trim();
    if (mvHasPhoto(vehicle.image)) {
        return `<img src="${mvEscape(vehicle.image)}" alt="${mvEscape(name)}" loading="lazy" decoding="async" class="w-full ${heightClass} object-cover ${extra}">`;
    }
    const logo = mvBrandLogo(vehicle.marque);
    return `
        <div class="mv-nophoto w-full ${heightClass}" role="img" aria-label="${mvEscape(name)} : photos sur demande">
            <div class="mv-nophoto-glow"></div>
            ${logo ? `<span class="mv-nophoto-logo"><img src="${logo}" alt="" loading="lazy"></span>` : ''}
            <span class="mv-nophoto-name">${mvEscape(vehicle.modele || name)}</span>
            <span class="mv-nophoto-tag">📸 Photos sur demande</span>
        </div>`;
}

/** Lien WhatsApp pour recevoir les photos d'un véhicule. */
function mvPhotosRequestLink(vehicle) {
    const msg = `Bonjour MON VÉHICULE, je souhaite recevoir les photos du ${vehicle.marque} ${vehicle.modele} ${vehicle.annee || ''} (${vehicle.prix || ''}). Réf. ${vehicle.id}`;
    return `https://wa.me/${MV_WHATSAPP}?text=${encodeURIComponent(msg)}`;
}

// Styles de la carte « Photos sur demande » (injectés une fois).
(function () {
    if (document.getElementById('mv-nophoto-style')) return;
    const st = document.createElement('style');
    st.id = 'mv-nophoto-style';
    st.textContent = `
        .mv-nophoto { position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .55rem;
            background: radial-gradient(120% 90% at 50% 0%, #3a2c0c 0%, #141109 55%, #050403 100%); color: #fff; text-align: center; padding: 1rem; }
        .mv-nophoto-glow { position: absolute; inset: -40%; background: conic-gradient(from 0deg, transparent 0 70%, rgba(212,175,55,.35) 80%, transparent 90%);
            animation: mvSpin 7s linear infinite; }
        .mv-nophoto > *:not(.mv-nophoto-glow) { position: relative; }
        .mv-nophoto-logo { width: 74px; height: 74px; border-radius: 999px; background: #fff; display: grid; place-items: center; padding: 12px;
            box-shadow: 0 0 0 3px rgba(212,175,55,.8), 0 12px 30px -8px rgba(0,0,0,.8); }
        .mv-nophoto-logo img { max-width: 100%; max-height: 100%; object-fit: contain; }
        .mv-nophoto-name { font-weight: 800; font-size: 1.1rem; letter-spacing: .02em; }
        .mv-nophoto-tag { font-size: .78rem; font-weight: 700; color: #1a1a1a; background: linear-gradient(135deg, #d4af37, #f4e4a6); padding: .3rem .8rem; border-radius: 999px; }
        @keyframes mvSpin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .mv-nophoto-glow { animation: none; } }
    `;
    document.head.appendChild(st);
})();
