// Wat is nieuw: één keer na een update een venster met een paar schermen om opzij te vegen.
// Verander UITGAVE als er een nieuwe ronde is; wie de vorige al zag, krijgt de nieuwe dan één keer.
// Nieuwe gebruikers krijgen hem niet: die zien alles meteen in de welkomststappen.
export const UITGAVE = '2026-12';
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
const SCHERMEN = ({ foto }) => [
  {
    label: 'Kijkwijzer',
    titel: 'Het logo kijkt mee',
    tekst: 'De ij van KIJK is klein geworden, met <b>twee rode ogen</b> als puntjes. Bij het openen rollen ze als ballen over de letters, vallen op hun plek en knipperen. Het icoon is nu <b>KijK</b> met de rode ogen; de naam blijft Kijkwijzer. (Je icoon verandert pas als je de app opnieuw op je beginscherm zet.)',
    waar: 'Startscherm, bovenin Vandaag en je icoon',
    beeld: `
      <div class="wn-schets" style="display:grid;place-items:center;min-height:120px">
        <span class="logo-woord" style="font-size:2.6rem;color:#fff">K<b class="ijk"><span>I<i class="oog l"></i></span><span>J<i class="oog r"></i></span></b>KWIJZER</span>
      </div>`,
    kleur: ['#ff4d3d', '#3a0b06'],
  },
  {
    label: 'Sportnieuws',
    titel: 'Lees het nieuws in de app',
    tekst: 'Bij Sportnieuws op Vandaag staan nu verhalen die je <b>in de app leest</b>, met een foto: twee keer per dag het belangrijkste sportnieuws in eigen woorden samengevat. Verhalen over <b>jouw clubs en sporters</b> staan bovenaan; de bronnen staan onder elk verhaal. Ga je terug, dan kom je op dezelfde plek uit.',
    waar: 'Vandaag → Sportnieuws, en Alle verhalen',
    beeld: `
      <div class="wn-schets wn-inrichten">
        <div class="wn-rij wn-opgetild"><i class="wn-knop aan"></i><span>Verhaal met foto</span><b>Lees ›</b></div>
        <div class="wn-rij"><i class="wn-knop aan"></i><span>Over jouw club</span><b>Lees ›</b></div>
      </div>`,
    kleur: ['#1f8a4c', '#0b2a17'],
  },
  {
    label: 'Sport',
    titel: 'Meer sport, beter in beeld',
    tekst: 'Races die nu bezig zijn krijgen <b>Live</b>; afgelopen sessies tonen <b>Afgelopen</b> met de uitslag (of laat ze weg, in Instellingen). Tik op een afgelopen kwalificatie of race voor de uitslag. Ook nieuw: de <b>Tweede Divisie</b> (zoals GVVV), vechtsport in <b>kickboksen, MMA en boksen</b>, shirts bij de landen, de auto bij de Formule 1 en grotere logo\'s.',
    waar: 'Vandaag, Sport en Instellingen → Sport',
    beeld: `
      <div class="wn-schets wn-inrichten">
        <div class="wn-rij wn-opgetild"><i class="wn-knop aan"></i><span>Kwalificatie · Afgelopen</span><b>›</b></div>
        <div class="wn-rij"><i class="wn-knop aan"></i><span>GVVV – Jong Sparta</span><b>›</b></div>
      </div>`,
    kleur: ['#3671c6', '#0b0c0e'],
  },
  {
    label: 'Vandaag',
    titel: 'Richt Vandaag zelf in',
    tekst: 'Onderaan Vandaag staat nu <b>Vandaag inrichten</b>. Zet blokken aan of uit, en houd <b>⠿</b> vast om een blok met je vinger naar een andere plek te slepen. Zo staat wat jij belangrijk vindt bovenaan.',
    waar: 'Ook in Instellingen, bij Vandaag',
    beeld: `
      <div class="wn-schets wn-inrichten">
        <div class="wn-rij wn-opgetild"><i class="wn-knop aan"></i><span>De stand</span><b>⠿</b></div>
        <div class="wn-rij"><i class="wn-knop aan"></i><span>Sport vandaag</span><b>⠿</b></div>
        <div class="wn-rij"><i class="wn-knop"></i><span>Kijktips</span><b>⠿</b></div>
      </div>`,
    kleur: ['#ff4d3d', '#5a0f09'],
  },
  {
    label: 'Sport',
    titel: 'De stand in één oogopslag',
    tekst: 'Op Vandaag zie je per competitie die je volgt de <b>top drie</b>, en ook het kampioenschap van de Formule 1. <b>Veeg opzij</b> voor de volgende competitie, tik op een kaart voor de hele stand.',
    waar: 'Op Vandaag, onder Vanavond op de NPO',
    beeld: `
      <div class="wn-schets wn-podium">
        <div class="wn-trede t2"><span>2</span></div>
        <div class="wn-trede t1"><span>1</span></div>
        <div class="wn-trede t3"><span>3</span></div>
      </div>`,
    kleur: ['#ff7a1a', '#a8360c'],
  },
  {
    label: 'Sport',
    titel: "Echte foto's",
    tekst: 'Bij een wedstrijd zie je nu het <b>stadion van de thuisclub</b>, en bij de Formule 1 het <b>circuit</b> van de volgende race. Het zijn vrije foto\'s van Wikimedia; wie ze maakte staat er klein bij.',
    waar: 'In Sport en op Vandaag',
    beeld: `
      <div class="wn-schets wn-foto">${foto ? `<img src="${foto}" alt="" />` : ''}
        <span class="wn-fotobron">📷 Stadion · maker · licentie</span>
      </div>`,
    kleur: ['#1d6b3a', '#0b2a17'],
  },
  {
    label: 'Sport',
    titel: 'Sportnieuws, vers en met beeld',
    tekst: 'De koppen van NOS Sport worden nu <b>elk kwartier</b> ververst. Gaat een kop over een bekende sporter of club, dan staat er een <b>foto</b> naast. Tik op een kop om het hele bericht bij de NOS te lezen.',
    waar: 'Op Vandaag, bij Sportnieuws',
    beeld: `
      <div class="wn-schets wn-nieuws">
        <div class="wn-kop"><span></span><i></i></div>
        <div class="wn-kop"><span></span><i></i></div>
        <div class="wn-kop kort"><span></span></div>
      </div>`,
    kleur: ['#1a64d6', '#0a1f4d'],
  },
];

// Toont het venster. Sluiten (Klaar, Overslaan, Escape of buiten tikken) markeert hem als gezien.
export function toonWatIsNieuw({ foto = '' } = {}) {
  if (document.querySelector('.wn-laag')) return;
  const schermen = SCHERMEN({ foto });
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
