/* The printed cards, drawn for the site. Geometry, artwork and colours match the
   Ivory and Midnight decks (62 × 88 mm); change them here and both pages follow. */
const ORDER = ['Moon', 'Leaf', 'Wave', 'Flame', 'Eye', 'Mask', 'Key', 'Star', 'Crown'];
const EDITION = {
  ivory:    { edge: '#F3EEE3', field: '#FFFCF5', ink: '#26373D', line: '#D9CFBC', halo: '#F5EFE2', cue: '#8C7E64' },
  midnight: { edge: '#F3EEE3', field: '#22323B', ink: '#F3EEE3', line: '#657276', halo: '#2A3C45', cue: '#C2AD83' }
};
/* {c} = sign colour, {k} = the colour behind it. dx, dy centre the artwork. */
const SIGN = {
  Moon:  { rank: 1, ivory: '#4C5056', midnight: '#D1D9DB', mean: 'Absence · Outsider', dx: 1.7, dy: 0,
    art: '<path fill="{c}" d="M53.3 10.1 A40 40 0 1 0 86.7 65.8 A33 33 0 1 1 53.3 10.1 Z"/>' },
  Leaf:  { rank: 2, ivory: '#4A7947', midnight: '#ADD4AD', mean: 'Growth · Connect', dx: 4.5, dy: -4.5,
    art: '<path fill="{c}" d="M20 80 C18 50 36 22 84 16 C82 60 58 84 20 80 Z"/><path d="M24 76 L70 30" stroke="{k}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M24 76 L11 89" stroke="{c}" stroke-width="8" stroke-linecap="round" fill="none"/>' },
  Wave:  { rank: 3, ivory: '#3F88CA', midnight: '#86D6FE', mean: 'Flow · Movement', dx: 0, dy: -3,
    art: '<g fill="none" stroke="{c}" stroke-width="11" stroke-linecap="round"><path d="M10 40 Q22 24 34 40 T58 40 T82 40 L90 34"/><path d="M10 66 Q22 50 34 66 T58 66 T82 66 L90 60"/></g>' },
  Flame: { rank: 4, ivory: '#B8360C', midnight: '#E7897E', mean: 'Burn · Remove', dx: -0.5, dy: 0,
    art: '<path fill-rule="evenodd" fill="{c}" d="M50 5 C56 20 66 26 64 42 C69 38 73 32 74 24 C84 40 84 56 80 70 C75 86 63 95 50 95 C37 95 25 86 20 70 C16 56 20 44 28 34 C29 40 32 45 37 48 C34 30 40 17 50 5 Z M50 55 C57 64 61 71 60 78 C59 86 53 88 50 88 C47 88 41 86 40 78 C39 71 43 64 50 55 Z"/>' },
  Eye:   { rank: 5, ivory: '#2D8081', midnight: '#41C4CA', mean: 'See · Reveal', dx: 0, dy: 0,
    art: '<path fill="{c}" d="M5 50 C25 16 75 16 95 50 C75 84 25 84 5 50 Z"/><circle cx="50" cy="50" r="18" fill="{k}"/><circle cx="50" cy="50" r="10" fill="{c}"/>' },
  Mask:  { rank: 6, ivory: '#7A1C74', midnight: '#CD92A5', mean: 'Swap · Disguise', dx: 0, dy: -0.5,
    art: '<path fill-rule="evenodd" fill="{c}" d="M50 8 C70 8 80 15 80 33 C80 60 67 87 50 93 C33 87 20 60 20 33 C20 15 30 8 50 8 Z M27 38 C31 29 43 30 46 39 C41 47 30 47 27 38 Z M54 39 C57 30 69 29 73 38 C70 47 59 47 54 39 Z M38 64 C44 71 56 71 62 64 C58 76 42 76 38 64 Z"/>' },
  Key:   { rank: 7, ivory: '#64361E', midnight: '#EFAF68', mean: 'Unlock · Extract', dx: -1.2, dy: 2.3,
    art: '<path fill-rule="evenodd" fill="{c}" d="M26.5 25 A23.5 23.5 0 1 0 73.5 25 A23.5 23.5 0 1 0 26.5 25 Z M39.5 25 A10.5 10.5 0 1 0 60.5 25 A10.5 10.5 0 1 0 39.5 25 Z"/><rect x="42" y="38" width="16" height="56" rx="3" fill="{c}"/><rect x="56" y="64" width="20" height="11" rx="2" fill="{c}"/><rect x="56" y="81" width="14" height="11" rx="2" fill="{c}"/>' },
  Star:  { rank: 8, ivory: '#BD7D02', midnight: '#F7DC58', mean: 'Anomaly · Wild', dx: 0, dy: 1,
    art: '<path fill="{c}" stroke="{c}" stroke-width="4" stroke-linejoin="round" d="M50 8 L62 37 L93 39 L69 59 L77 90 L50 73 L23 90 L31 59 L7 39 L38 37 Z"/>' },
  Crown: { rank: 9, ivory: '#674AB5', midnight: '#A0A6F5', mean: 'Rule · Apex', dx: 0, dy: 1.5,
    art: '<path fill="{c}" d="M14 70 L10 30 L32 48 L50 22 L68 48 L90 30 L86 70 Z"/><circle cx="10" cy="27" r="7" fill="{c}"/><circle cx="50" cy="18" r="7" fill="{c}"/><circle cx="90" cy="27" r="7" fill="{c}"/><rect x="14" y="76" width="72" height="10" rx="2" fill="{c}"/>' }
};

function art(name, c, k) { return SIGN[name].art.replaceAll('{c}', c).replaceAll('{k}', k); }
/* One sign, centred on (cx, cy), for use inside another SVG. */
function signAt(name, cx, cy, size, c, k) {
  const s = SIGN[name], u = size / 100;
  return '<g transform="translate(' + (cx - size / 2 + s.dx * u) + ' ' + (cy - size / 2 + s.dy * u) + ') scale(' + u + ')">' + art(name, c, k) + '</g>';
}
/* One sign on its own. */
function signSvg(name, c, k) {
  return '<svg viewBox="0 0 100 100" aria-hidden="true">' + signAt(name, 50, 50, 100, c || SIGN[name].ivory, k || '#FFFCF5') + '</svg>';
}
/* 6 and 9 are underlined on the cards, so they are here too. */
function numeral(n, x, y, size, ink) {
  return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Hanken Grotesk, Arial, sans-serif" font-weight="700" font-size="' + size + '" fill="' + ink + '">' + n + '</text>' +
    (n === 6 || n === 9 ? '<rect x="' + (x - size * 0.214) + '" y="' + (y + size * 0.126) + '" width="' + size * 0.428 + '" height="' + size * 0.063 + '" rx=".2" fill="' + ink + '"/>' : '');
}
/* A full card face, as printed. */
function faceArt(name, edition) {
  const s = SIGN[name], t = EDITION[edition || 'ivory'], c = s[edition || 'ivory'];
  return '<rect width="62" height="88" rx="9.5" fill="' + t.edge + '"/>' +
    '<rect x="3.5" y="3.5" width="55" height="81" rx="6" fill="' + t.field + '"/>' +
    '<path d="M27 6.6 H35" stroke="' + t.cue + '" stroke-width=".5" stroke-linecap="round"/><path d="M31 8.2 L32.3 9.5 L31 10.8 L29.7 9.5 Z" fill="' + t.cue + '"/>' +
    numeral(s.rank, 9.5, 15.3, 10.3, t.ink) + signAt(name, 9.5, 22.8, 7.6, c, t.field) +
    '<circle cx="31" cy="46.9" r="21.1" fill="' + t.halo + '"/>' +
    '<path d="M25.15 24.8 Q31 23.3 36.85 24.8 M25.15 69 Q31 70.5 36.85 69" fill="none" stroke="' + t.line + '" stroke-width=".35" stroke-linecap="round"/>' +
    signAt(name, 31, 46.9, 34, c, t.halo) +
    '<text x="31.3" y="78.7" text-anchor="middle" font-family="Spectral, Georgia, serif" font-weight="600" font-size="3.65" letter-spacing=".65" fill="' + t.ink + '">' + name.toUpperCase() + '</text>' +
    '<path d="M27.5 81.2 H34.5" stroke="' + c + '" stroke-width=".6" stroke-linecap="round"/>';
}
/* The same card simplified for thumbnail sizes: bigger number, bigger sign. */
function miniArt(name) {
  const s = SIGN[name], t = EDITION.ivory;
  return '<rect width="62" height="88" rx="8" fill="' + t.field + '"/><rect x=".5" y=".5" width="61" height="87" rx="7.5" fill="none" stroke="#26373D" stroke-opacity=".16"/>' +
    numeral(s.rank, 12, 21, 19, t.ink) + signAt(name, 31, 51, 42, s.ivory, t.field);
}
function cardSvg(name, edition) { return '<svg class="card" viewBox="0 0 62 88" aria-hidden="true">' + faceArt(name, edition) + '</svg>'; }
function miniSvg(name) { return '<svg class="card" viewBox="0 0 62 88" aria-hidden="true">' + miniArt(name) + '</svg>'; }
/* Cards laid on a coloured table: [sign, centre x, centre y, width, rotation]. */
function tableSvg(w, h, cards, small) {
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + cards.map(([n, x, y, cw, r]) => {
    const u = cw / 62;
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (r || 0) + ') scale(' + u + ') translate(-31 -44)">' +
      '<rect x="1" y="3" width="62" height="88" rx="9.5" fill="#101C22" opacity=".28"/>' + (small ? miniArt(n) : faceArt(n)) + '</g>';
  }).join('') + '</svg>';
}
/* A sign's colour, deepened so that white text on it stays easy to read. */
function deepHue(name) {
  const mix = (a, b) => Math.round(a * 0.76 + b * 0.24), h = SIGN[name].ivory;
  return 'rgb(' + [mix(parseInt(h.slice(1, 3), 16), 20), mix(parseInt(h.slice(3, 5), 16), 32), mix(parseInt(h.slice(5, 7), 16), 40)] + ')';
}
document.querySelectorAll('.brand-cards').forEach(b => { b.innerHTML = miniSvg('Star') + miniSvg('Crown'); });
document.querySelectorAll('.foot-signs').forEach(f => { f.innerHTML = ORDER.map(n => signSvg(n, SIGN[n].midnight, '#1A272E')).join(''); });

/* The menu button that phones and small windows get in place of the full menu. */
(() => {
  const btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  if (!btn) return;
  const set = open => { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => set(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', e => { if (!e.target.closest('.nav')) set(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); btn.focus(); } });
})();
