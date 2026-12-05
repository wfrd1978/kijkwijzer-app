// Getekende voetbalshirts in de kleuren van een land (eigen tekening; geen officiële shirts, logo's of emblemen).
// romp: kleur van het shirt; rand: kraag en mouwranden; patroon: 'strepen' (verticaal), 'blokken' (geblokt), 'band' (borstband).
export const SHIRTS = {
  NL: { romp: '#f36c21', rand: '#1a1a1a' },
  BE: { romp: '#d4202c', rand: '#f2c21b' },
  DE: { romp: '#f5f5f2', rand: '#1a1a1a', patroon: 'band', extra: '#1a1a1a' },
  FR: { romp: '#1d2b5c', rand: '#f5f5f2' },
  EN: { romp: '#f5f5f2', rand: '#1d2b5c' },
  ES: { romp: '#c8102e', rand: '#f2c21b' },
  IT: { romp: '#1f62c4', rand: '#f5f5f2' },
  PT: { romp: '#8c1c2c', rand: '#1f7a3a' },
  HR: { romp: '#f5f5f2', rand: '#1d3f8c', patroon: 'blokken', extra: '#d4202c' },
  DK: { romp: '#c8102e', rand: '#f5f5f2' },
  CH: { romp: '#d52b1e', rand: '#f5f5f2' },
  AT: { romp: '#d52b1e', rand: '#f5f5f2' },
  TR: { romp: '#e30a17', rand: '#f5f5f2' },
  PL: { romp: '#f5f5f2', rand: '#dc143c' },
  SC: { romp: '#1b2a57', rand: '#f5f5f2' },
  NO: { romp: '#c8102e', rand: '#1d2b5c' },
  MA: { romp: '#c1272d', rand: '#1f7a3a' },
  CW: { romp: '#1f3f9c', rand: '#f2c21b' },
  SR: { romp: '#f5f5f2', rand: '#1f7a3a', patroon: 'band', extra: '#c8102e' },
  BR: { romp: '#f7d117', rand: '#1f8a3a' },
  AR: { romp: '#f5f5f2', rand: '#1a1a1a', patroon: 'strepen', extra: '#7cb7e8' },
};

const ROMP = 'M17 5 L9 8 L2 16 L8 23 L12 20 L12 43 Q24 45 36 43 L36 20 L40 23 L46 16 L39 8 L31 5 Q24 10 17 5 Z';

export function landShirt(code) {
  const s = SHIRTS[code] ?? { romp: '#8a8f98', rand: '#f5f5f2' };
  const id = `shirt-${code}`;
  let patroon = '';
  if (s.patroon === 'strepen') {
    patroon = [14, 22, 30].map((x) => `<rect x="${x}" y="0" width="4.5" height="48" fill="${s.extra}"/>`).join('');
  } else if (s.patroon === 'blokken') {
    for (let r = 0; r < 8; r++) for (let k = 0; k < 9; k++) if ((r + k) % 2) patroon += `<rect x="${k * 5.4}" y="${r * 5.6 + 4}" width="5.4" height="5.6" fill="${s.extra}"/>`;
  } else if (s.patroon === 'band') {
    patroon = `<rect x="0" y="22" width="48" height="5" fill="${s.extra}"/>`;
  }
  return `<svg class="shirt" viewBox="0 0 48 48" aria-hidden="true">
    <defs>
      <clipPath id="${id}"><path d="${ROMP}"/></clipPath>
      <linearGradient id="${id}-licht" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
    </defs>
    <g clip-path="url(#${id})">
      <rect width="48" height="48" fill="${s.romp}"/>${patroon}
      <path d="M2 16 L8 23 L10.5 21 L4.5 13.5 Z M46 16 L40 23 L37.5 21 L43.5 13.5 Z" fill="${s.rand}"/>
      <path d="M12 20 V43 M36 20 V43" stroke="#000" stroke-opacity=".18" stroke-width="1"/>
      <rect width="48" height="48" fill="url(#${id}-licht)"/>
    </g>
    <path d="M17 5 Q24 12 31 5" fill="none" stroke="${s.rand}" stroke-width="3" stroke-linecap="round"/>
    <path d="${ROMP}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1" stroke-linejoin="round"/>
  </svg>`;
}
