// Wat is nieuw: één keer na een update een venster met een paar schermen om opzij te vegen.
// Verander UITGAVE als er een nieuwe ronde is; wie de vorige al zag, krijgt de nieuwe dan één keer.
// Nieuwe gebruikers krijgen hem niet: die zien alles meteen in de welkomststappen.
export const UITGAVE = '2026-12-2';
const SLEUTEL = 'watIsNieuwGezien';

export function moetWatIsNieuwTonen() {
  try {
    return localStorage.getItem(SLEUTEL) !== UITGAVE;
  } catch {
    return false;
  }
}
export function markeerWatIsNieuw() {
  try {
    localStorage.setItem(SLEUTEL, UITGAVE);
  } catch {
    // Geen opslag: dan zie je hem volgende keer opnieuw.
  }
}

// De schermen. 'beeld' is een kleine nagebouwde schets van het onderdeel (geen echte gegevens).
// Ronde 2026-12-2: leeftijd, waardering, genres en Meer zoals dit; met een bedankje voor de tips.
const SCHERMEN = () => [
  {
    label: 'Dank je wel',
    titel: 'Met dank aan een gebruiker',
    tekst: 'Hartelijk dank aan gebruiker een gebruiker die met zijn geweldige tips de app <b>wéér</b> een stukje beter heeft gemaakt. Veeg verder en zie wat er veranderd is.',
    waar: 'Nieuw bij films en series',
    beeld: `
      <div class="wn-schets" style="display:grid;place-items:center;min-height:120px">
        <span style="font-size:5rem;line-height:1">♥</span>
      </div>`,
    kleur: ['#ff4d3d', '#5a0f09'],
  },
  {
    label: 'Films en series',
    titel: 'Leeftijd, waardering en genre',
    tekst: 'Op de pagina van een film of serie zie je nu de <b>leeftijd volgens de Kijkwijzer</b> (AL, 6, 9, 12, 14, 16 of 18) en de <b>waardering</b> van kijkers bij TMDB. De <b>genres</b> staan erbij: tik op een genre en je ziet alles uit dat genre in je lijst. Je kunt ook een genre typen in het zoekveld, zoals <b>komedie</b>.',
    waar: 'Films & series → tik op een film of serie',
    beeld: `
      <div class="wn-schets" style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">
        <span class="leeftijd">12</span>
        <span class="waardering">★ 7,8 <small>TMDB</small></span>
        <span class="categorie">Komedie</span>
        <span class="categorie">Drama</span>
      </div>`,
    kleur: ['#3671c6', '#0b1a33'],
  },
  {
    label: 'Films en series',
    titel: 'Meer zoals dit',
    tekst: 'Onderaan de pagina van een film of serie staan nu tot twaalf <b>films of series die erop lijken</b>, met jaar, genre en waardering. Tik erop en zet hem met één tik op <b>Wil ik zien</b>. Daarna kom je terug waar je was.',
    waar: 'Onderaan de pagina van een film of serie',
    beeld: `
      <div class="wn-schets wn-podium" style="align-items:stretch;height:130px">
        <div class="wn-trede" style="height:100%;border-radius:8px"></div>
        <div class="wn-trede" style="height:100%;border-radius:8px;background:rgb(255 255 255 / 0.34)"></div>
        <div class="wn-trede" style="height:100%;border-radius:8px"></div>
      </div>`,
    kleur: ['#1f8a4c', '#0b2a17'],
  },
];

// Toont het venster. Sluiten (Klaar, Overslaan, Escape of buiten tikken) markeert hem als gezien.
export function toonWatIsNieuw({ foto = '' } = {}) {
  if (document.querySelector('.wn-laag')) return;
  const schermen = SCHERMEN();
  const laag = document.createElement('div');
  laag.className = 'wn-laag';
  laag.innerHTML = `
    <div class="wn-venster" role="dialog" aria-modal="true" aria-labelledby="wn-titel-0">
      <div class="wn-boven"><span class="wn-nieuw">Nieuw in Kijkwijzer</span><button class="wn-sluit" aria-label="Sluiten">✕</button></div>
      <div class="wn-schermen" tabindex="-1">${schermen
        .map(
          (s, i) => `
        <section class="wn-scherm" aria-label="${i + 1} van ${schermen.length}">
          <div class="wn-beeld" style="--van:${s.kleur[0]};--tot:${s.kleur[1]}">${s.beeld}</div>
          <p class="wn-label">${s.label}</p>
          <h2 id="wn-titel-${i}">${s.titel}</h2>
          <p class="wn-tekst">${s.tekst}</p>
          <p class="wn-waar">${s.waar}</p>
        </section>`
        )
        .join('')}</div>
      <div class="wn-onder">
        <div class="wn-stippen" aria-hidden="true">${schermen.map((_, i) => `<span${i ? '' : ' class="aan"'}></span>`).join('')}</div>
        <button class="hoofdknop wn-verder">Volgende</button>
      </div>
    </div>`;
  document.body.append(laag);
  document.documentElement.classList.add('wn-open');
  const rij = laag.querySelector('.wn-schermen');
  const verder = laag.querySelector('.wn-verder');
  const stippen = [...laag.querySelectorAll('.wn-stippen span')];
  const nu = () => Math.round(rij.scrollLeft / rij.clientWidth);
  const bij = () => {
    const i = nu();
    stippen.forEach((s, k) => s.classList.toggle('aan', k === i));
    verder.textContent = i === schermen.length - 1 ? 'Aan de slag' : 'Volgende';
  };
  rij.addEventListener('scroll', () => requestAnimationFrame(bij), { passive: true });
  const sluit = () => {
    markeerWatIsNieuw();
    document.removeEventListener('keydown', toets);
    document.documentElement.classList.remove('wn-open');
    laag.classList.add('weg');
    setTimeout(() => laag.remove(), 200);
  };
  const toets = (e) => {
    if (e.key === 'Escape') sluit();
    if (e.key === 'ArrowRight') rij.scrollBy({ left: rij.clientWidth, behavior: 'smooth' });
    if (e.key === 'ArrowLeft') rij.scrollBy({ left: -rij.clientWidth, behavior: 'smooth' });
  };
  document.addEventListener('keydown', toets);
  verder.addEventListener('click', () => (nu() >= schermen.length - 1 ? sluit() : rij.scrollTo({ left: (nu() + 1) * rij.clientWidth, behavior: 'smooth' })));
  laag.querySelector('.wn-sluit').addEventListener('click', sluit);
  laag.addEventListener('click', (e) => e.target === laag && sluit());
  verder.focus();
}
