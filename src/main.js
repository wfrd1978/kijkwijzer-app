// Eerst de eigen opslag instellen, vóór er iets wordt bewaard (zie src/opslag.js).
import './opslag.js';
import { toonWatIsNieuw, moetWatIsNieuwTonen, markeerWatIsNieuw } from './watisnieuw.js';
import './style.css';
import { veilig, veiligeUrl } from './veilig.js';
import { soortSleutel, leesSleutel, eigenSleutel, heeftGedeeldeSleutel, bewaarSleutel, wisSleutel } from './sleutel.js';
import { zoekTitels, testSleutel, posterUrl, SleutelFout, haalDiensten, haalAlleDiensten, haalTrending, haalOpDiensten, haalAanbevelingen, haalTrailerEnActeurs, haalActeur, haalAfleveringen, haalGenres, haalNieuwOpDiensten, haalTopOpDiensten, zoekOnderwerp, haalOpMaat, haalLijktOp, dienstenParams, haalNieuwOpNpo } from './tmdb.js';
import { kiesFavorieten, combineerTips } from './tips.js';
import { haalF1, komendeRaces, nlTijd, F1_ZENDERS, ZENDER_GIDS, SPORTZENDERS, leesSportzenders, zetSportzenders } from './sport.js';
import { WIELRENNEN, VELDRIJDEN, MOUNTAINBIKE, FIETS_DELEN, leesFietsKeuzes, zetFietsKeuzes, komendeKoersen, kanIkKijken, koersDatum } from './wielrennen.js';
import { SCHAATSEN, schaatsenVolgen } from './schaatsen.js';
import { landShirt } from './shirts.js';
import { haalF1Uitslag, haalF1SessieUitslag, haalCoureurFotos, TEAMKLEUR, wikiTitel, vlagVan, AUTO_WIKI, groteFoto, bewaardeFoto } from './uitslag.js';
import { TENNIS, DARTEN, GLORY, naarUfc, naarBoks, VECHT_DELEN, leesVechtKeuzes, zetVechtKeuzes, ANDERE_SPORTEN, volgSport } from './sporten.js';
import { SPORTERS, leesSporters, zetSporters, gevolgdeSporters, koppenOver, noemt } from './sporters.js';
import {
  COMPETITIES, COMPETITIE_PER_NAAM, leesVoetbalKeuzes, zetVoetbalKeuzes, mijnWedstrijden, ploegenPerCompetitie,
  perDag, weekStart, aftrap, dagNaam, haalInterland, VOLG_LANDEN,
} from './voetbal.js';
import { uitnodigingTekst, deel } from './delen.js';
import { weekDagen, weekTekst } from './vandaag.js';
import { kanaalVoor } from './espn.js';
import { haalExtraWedstrijden, alBekend, EXTRA_ZENDERS } from './beker.js';
import { vanVandaag, ruimOudeDagenOp, dagSleutel } from './dagcache.js';
import { clubNamen, nieuwsVoorJou } from './nieuws.js';
import { verhalenVoorJou, SPORT_NAAM, vers } from './verhalen.js';
import { SERIES, leesMotorKeuzes, zetMotorKeuzes, komendeMotorraces, isTraining, f1Volgen, zetF1Volgen } from './motorsport.js';
import { bronVoor, inLiveVenster, vanVandaagNog, uitOpenLigaDB, uitEspn, uitTsdb, vindStand, standTekst } from './live.js';
import { SFEREN, SOORT_KEUZES, VOOR_WIE, PERIODES, maakVraag, genresVoor, periodeGrenzen, smaakUitOordeel, weegUitkomsten, begrepen } from './opmaat.js';
import { nieuwVoorJou, kijktipsVanDag, GENRE_NAMEN, bekendeGenres, vulGenresAan, onthoudGenres } from './nieuw.js';
import { vanavond, lijstOpNpo, npoLink, TV_GENRES, leesTvVoorkeuren, zetTvVoorkeuren, omroepenIn, metKorteNamen } from './tv.js';
import { leesAfleveringen, werkAfleveringenBij, afleveringenOp, afleveringenNa, afleveringKort } from './afleveringen.js';
import { KEUZES, leesKeuzes, zetKeuze, zetAlleKeuzes, keuzeVan, nieuwBijJou, verdeelDiensten, doorklikLink, beperkDiensten } from './diensten.js';
import { alleTitels, titelToevoegen, vraagBlijvendeOpslag, haalTitel, titelBijwerken, titelVerwijderen, titelTerugzetten } from './db.js';
import { maakBackupBestand, bewaarBackup, laatsteBackup, dagenSinds, moetHerinneren, herinnerLater, leesBackup, zetBackupTerug } from './backup.js';
import {
  titelSleutel, STATUSSEN, isAfgerond, statusWijziging, vandaag, datumTekst,
  SOORTEN, SORTERINGEN, SORTEREN_PER_TAB, filterTitels, sorteerTitels, dubbelTekst, gevondenActeur,
  beginVoortgang, volgendeAflevering, voortgangKort, categorieTelling, categorieenVan,
} from './titels.js';

const app = document.getElementById('app');

// Elk verzoek van de app krijgt hooguit 12 seconden. Een trage bron geeft dan een gewone fout
// (en het blok blijft weg of toont een melding) in plaats van eeuwig 'Ophalen…'.
if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) {
  const gewoneFetch = window.fetch.bind(window);
  window.fetch = (adres, opties = {}) => gewoneFetch(adres, { signal: AbortSignal.timeout(12000), ...opties });
}

// Service worker: zorgt dat de app ook zonder internet opent.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
  });
}

// Nieuwe versie online? Dan een knop om te vernieuwen, zodat de app niet helemaal dicht hoeft.
// De app vergelijkt het hoofdbestand van de site met het bestand dat nu draait.
const HUIDIG_SCRIPT = document.querySelector('script[type="module"][src*="/assets/"]')?.getAttribute('src');

async function kijkNaarNieuweVersie() {
  if (!HUIDIG_SCRIPT || document.getElementById('nieuwe-versie')) return;
  try {
    const html = await (await fetch(import.meta.env.BASE_URL, { cache: 'no-store' })).text();
    const online = html.match(/<script[^>]+type="module"[^>]+src="([^"]+\/assets\/[^"]+)"/)?.[1];
    if (!online || online === HUIDIG_SCRIPT) return;
  } catch {
    return; // Geen internet: dan later nog eens.
  }
  // Net geopend (of net terug in beeld) en nog niets aangetikt? Dan meteen de nieuwe versie laden.
  // Hooguit één keer per vijf minuten, zodat een oude bewaarde versie nooit blijft herladen.
  if (!aangeraakt && Date.now() - inBeeldSinds < 15000 && !document.activeElement?.matches('input, textarea')) {
    let vorige = 0;
    try {
      vorige = Number(sessionStorage.getItem('zelfVernieuwd')) || 0;
      sessionStorage.setItem('zelfVernieuwd', String(Date.now()));
    } catch {
      vorige = Date.now(); // zonder opslag: niet zelf herladen, dan de knop
    }
    if (Date.now() - vorige > 5 * 60000) {
      location.reload();
      return;
    }
  }
  const knop = Object.assign(document.createElement('button'), {
    id: 'nieuwe-versie',
    textContent: 'Nieuwe versie klaar · tik om te vernieuwen',
  });
  knop.addEventListener('click', async () => {
    await toonTitel.bewaarOpenstaand?.();
    location.reload();
  });
  document.body.append(knop);
}
// Openingsscherm (staat in index.html, zodat het er vanaf het eerste beeld is). Na ruim anderhalve
// seconde schuift de naam KIJKWIJZER naar zijn plek bovenin Vandaag en krimpt daar tot de echte kop,
// terwijl streep, ondertitel en de witte achtergrond wegvallen: het startscherm wordt de app (zoals in
// de boekenapp). Met de Web Animations-functie van de browser (betrouwbaar op de iPhone). Opent de app
// op een andere pagina, of staat 'minder beweging' aan, dan alleen vervagen. Tikken slaat het over.
// Lukt JavaScript niet, dan vervaagt het scherm na vier seconden vanzelf (CSS in index.html).
const opening = document.getElementById('opening');
let openingKlaar = false;
const openingWeg = () => {
  openingKlaar = true;
  document.querySelector('.topbalk .logo-woord')?.style.removeProperty('opacity');
  opening?.remove();
};
opening?.addEventListener('pointerdown', openingWeg);
function openingNaarApp() {
  if (!opening || openingKlaar) return;
  // Vandaag al gezien: meteen weg, zonder wachten.
  if (document.documentElement.classList.contains('geen-opening')) return openingWeg();
  // Pas als de ogen hebben geknipperd (einde van hun animatie), plus een korte pauze; lukt dat
  // signaal niet, dan na hooguit vijf seconden vanaf het openen.
  const oog = opening.querySelector('.o-oog.r');
  let gestart = false;
  const start = (wacht) => {
    if (gestart) return;
    gestart = true;
    setTimeout(vlieg, wacht);
  };
  // (Ook als het knipperen al voorbij is wanneer Vandaag klaarstaat: 'finished' is dan meteen klaar.)
  const knipper = oog?.getAnimations?.().find((x) => x.animationName === 'oog-knipper');
  if (knipper) knipper.finished.then(() => start(450), () => start(0));
  else oog?.addEventListener('animationend', (e) => e.animationName === 'oog-knipper' && start(450));
  setTimeout(() => start(0), Math.max(0, 5000 - performance.now()));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) start(0);
  function vlieg() {
    if (openingKlaar || !opening.isConnected) return;
    opening.style.pointerEvents = 'none';
    const zacht = 'cubic-bezier(0.4, 0, 0.2, 1)';
    const duur = 750;
    const naam = opening.querySelector('.o-naam');
    const doel = document.querySelector('.topbalk .logo-woord');
    const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Beide namen meten als regel tekst, zodat ze precies op elkaar vallen.
    // Alleen de letters (niet de lichtbundel, die groter is dan de naam).
    const bereik = document.createRange();
    bereik.setStartBefore(naam.firstElementChild);
    bereik.setEndAfter(naam.querySelector('[style*="--i:9"]'));
    const a = bereik.getBoundingClientRect();
    const b = doel?.getBoundingClientRect();
    if (!opening.animate || rustig || !b?.width || !a.width) {
      if (!opening.animate) return openingWeg();
      opening.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: zacht, fill: 'forwards' }).finished.then(openingWeg, openingWeg);
      return;
    }
    // De echte kop blijft even onzichtbaar; de naam van het startscherm vliegt erheen en neemt zijn plek in.
    doel.style.opacity = '0';
    const blok = naam.getBoundingClientRect();
    naam.style.transformOrigin = `${a.left - blok.left}px ${a.top - blok.top}px`;
    const schaal = b.width / a.width;
    naam.animate(
      [
        { transform: 'none', color: getComputedStyle(naam).color },
        { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${schaal})`, color: getComputedStyle(doel).color },
      ],
      { duration: duur, easing: zacht, fill: 'forwards' }
    );
    for (const el of opening.querySelectorAll('.o-lijn, .o-payoff, .o-licht')) {
      el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-12px)' }], { duration: 300, easing: zacht, fill: 'forwards' });
    }
    opening
      .animate([{ backgroundColor: getComputedStyle(opening).backgroundColor }, { backgroundColor: 'rgba(255, 255, 255, 0)' }], { duration: duur - 150, delay: 150, easing: zacht, fill: 'forwards' })
      .finished.then(openingWeg, openingWeg);
  }
}
// Of je sinds het openen (of terugkomen) al iets hebt aangetikt of getypt.
let aangeraakt = false;
let inBeeldSinds = Date.now();
['pointerdown', 'keydown'].forEach((soort) => document.addEventListener(soort, () => (aangeraakt = true), { capture: true }));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    aangeraakt = false;
    inBeeldSinds = Date.now();
  }
});
if (HUIDIG_SCRIPT) {
  // Controleren: kort na het opstarten (de bewaarde, oude versie kan als eerste openen),
  // als de app terug in beeld komt, en verder elk half uur.
  setTimeout(kijkNaarNieuweVersie, 4000);
  window.addEventListener('pageshow', (e) => e.persisted && kijkNaarNieuweVersie());
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && kijkNaarNieuweVersie());
  setInterval(kijkNaarNieuweVersie, 30 * 60000);
}

// Korte melding onderin, eventueel met een knop (zoals 'Ongedaan maken').
function melding(tekst, knop) {
  const el = document.getElementById('melding');
  el.textContent = tekst;
  if (knop) {
    const b = Object.assign(document.createElement('button'), { textContent: knop.tekst });
    b.addEventListener('click', () => {
      el.classList.remove('zichtbaar');
      knop.actie();
    });
    el.append(b);
  }
  el.classList.toggle('met-knop', Boolean(knop));
  el.classList.add('zichtbaar');
  clearTimeout(melding.timer);
  melding.timer = setTimeout(() => el.classList.remove('zichtbaar'), knop ? 5000 : 2500);
}

function sterrenTekst(aantal) {
  return aantal ? '★'.repeat(aantal) + '☆'.repeat(5 - aantal) : '';
}

const JUSTWATCH = '<p class="bron">Streaminginformatie van JustWatch.</p>';
const BRON = '<p class="bron">Gegevens en posters van TMDB. Deze app gebruikt de TMDB API, maar is niet door TMDB goedgekeurd of gecertificeerd.</p>';

const TANDWIEL =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>';

// Je profielfoto (een klein plaatje, op deze telefoon en in je backup), of anders je eerste letter.
function leesProfielFoto() {
  try {
    const f = localStorage.getItem('profielFoto') || '';
    return f.startsWith('data:image/') ? f : '';
  } catch {
    return '';
  }
}
function avatarHtml(klasse) {
  const foto = leesProfielFoto();
  if (foto) return `<img class="${klasse} met-foto" src="${foto}" alt="" />`;
  const letter = (leesNaam()[0] || '').toUpperCase();
  return `<span class="${klasse}">${letter ? veilig(letter) : '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'}</span>`;
}

// Kop van de hoofdschermen: grote titel, eventueel een regel erboven. Op de hoofdschermen ('balk')
// daarboven een smalle balk met het logo, je profiel en het tandwiel; elders alleen het tandwiel.
function schermKop(titel, boven = '', onder = '', { balk = false, merk = false } = {}) {
  return `
    ${
      balk
        ? `<div class="topbalk${merk ? ' met-merk' : ''}">
             ${merk ? '<a class="logo" href="#/" aria-label="Kijkwijzer"><span class="logo-woord">K<b class="ijk" aria-hidden="true"><span>I<i class="oog l"></i></span><span>J<i class="oog r"></i></span></b>KWIJZER</span></a>' : ''}
             <span class="topbalk-rechts">
               <a class="profiel-knop" href="#/profiel" aria-label="Je profiel">${avatarHtml('avatar-klein')}</a>
               <a class="tandwiel" href="#/instellingen" aria-label="Instellingen">${TANDWIEL}</a>
             </span>
           </div>`
        : ''
    }
    ${
      titel
        ? `<header class="schermkop${balk ? ' onder-balk' : ''}">
      <div>${boven ? `<p class="schermkop-boven">${veilig(boven)}</p>` : ''}<h1>${veilig(titel)}</h1>${onder ? `<p class="groet">${veilig(onder)}</p>` : ''}</div>
      ${balk ? '' : `<a class="tandwiel" href="#/instellingen" aria-label="Instellingen">${TANDWIEL}</a>`}
    </header>`
        : '<h1 class="verborgen">Vandaag</h1>'
    }`;
}

// Terugknop: terug naar waar je vandaan kwam, of (net geopend) naar een vaste plek.
let binnenApp = false;
const terugKnop = (standaard, naam = 'Terug') => `<button class="terug" data-terug="${standaard}">‹ ${naam}</button>`;
app.addEventListener('click', (e) => {
  const knop = e.target.closest('[data-terug]');
  if (!knop) return;
  if (binnenApp) history.back();
  else location.hash = knop.dataset.terug;
});

function posterHtml(t, klasse = 'poster-klein') {
  const url = veiligeUrl(posterUrl(t.poster, klasse === 'poster-groot' ? 'w342' : 'w185'));
  return url
    ? `<img class="${klasse}" src="${url}" alt="" loading="lazy" />`
    : `<div class="${klasse} geen-poster" aria-hidden="true">${veilig(t.titel.slice(0, 1))}</div>`;
}

function soortJaar(t) {
  return `${t.soort === 'film' ? 'Film' : 'Serie'}${t.jaar ? ` · ${veilig(t.jaar)}` : ''}`;
}

// Als een scherm laadt terwijl je al verder tikt, mag het oude scherm niets meer tekenen.
let schermNr = 0;

// --- Keuzes onthouden ---

// Je keuzes in de lijst blijven bewaard, ook als je de app sluit.
function onthoud(sleutel, standaard, toegestaan) {
  try {
    const waarde = localStorage.getItem(sleutel);
    return toegestaan.includes(waarde) ? waarde : standaard;
  } catch {
    return standaard;
  }
}
function bewaarKeuze(sleutel, waarde) {
  try {
    localStorage.setItem(sleutel, waarde);
  } catch {
    // Niet erg: dan geldt de keuze alleen nu.
  }
}

// Je voornaam (uit de welkomststappen of Instellingen). Alleen op deze telefoon en in je backup.
function leesNaam() {
  try {
    return (localStorage.getItem('naam') || '').trim().slice(0, 40);
  } catch {
    return '';
  }
}

// Zoals in de boekenapp: 'Goedemorgen, Sanne' onder de kop van Vandaag (zonder naam niets).
let soort = onthoud('soort', 'alle', Object.keys(SOORTEN));
let sortering = onthoud('sortering', 'toegevoegd', Object.keys(SORTERINGEN));
// Mijn lijst: per tabblad een eigen volgorde.
const leesSorteerPerTab = () => ({
  wil: onthoud('sorteerWil', 'toegevoegd', Object.keys(SORTEREN_PER_TAB.wil)),
  gezien: onthoud('sorteerGezien', 'gezien', Object.keys(SORTEREN_PER_TAB.gezien)),
});
let sorteerPerTab = leesSorteerPerTab();

// --- Vegen om te verwijderen (zoals in de boekenapp) ---
// Een regel naar links vegen toont een rode knop Verwijder; snel vegen telt ook.

const VEEG_BREEDTE = 96;
// Prullenbak in dezelfde lijnstijl als de iconen onderin.
const PRULLENBAK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';

function maakVeegbaar(lijst, onVerwijder) {
  let open = null;
  let start = null;
  let frame = 0;

  const zet = (li, x, animeer) => {
    const a = li.querySelector('.titel');
    li.classList.add('veegt');
    a.style.transition = animeer ? 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)' : 'none';
    a.style.transform = x ? `translate3d(${x}px, 0, 0)` : '';
    // Hoe ver de regel open staat (0 tot 1): de knop groeit daarmee zacht mee.
    li.style.setProperty('--veeg', String(Math.min(1, Math.abs(x) / VEEG_BREEDTE)));
    li.classList.toggle('veeg-animeer', Boolean(animeer));
    // Dicht geschoven: knop en extra laag weer weg zodra de beweging klaar is.
    if (!x) {
      clearTimeout(li.veegTimer);
      li.veegTimer = setTimeout(() => {
        if (!a.style.transform) li.classList.remove('veegt');
      }, animeer ? 350 : 0);
    }
  };
  const sluit = () => {
    if (open) zet(open, 0, true);
    open = null;
  };
  // Voorbij de knop gaat het zwaarder, zoals een elastiek.
  const elastiek = (x) => (x >= -VEEG_BREEDTE ? x : -VEEG_BREEDTE + (x + VEEG_BREEDTE) * 0.3);

  lijst.addEventListener('touchstart', (e) => {
    const li = e.target.closest('.veeg');
    if (!li || e.target.closest('.veeg-actie')) return;
    if (open && open !== li) sluit();
    const t = e.touches[0];
    start = { li, x: t.clientX, y: t.clientY, basis: open === li ? -VEEG_BREEDTE : 0, richting: null, laatste: [] };
  }, { passive: true });

  lijst.addEventListener('touchmove', (e) => {
    if (!start) return;
    const t = e.touches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    // Pas beslissen na een paar pixels: vegen opzij of gewoon scrollen.
    if (!start.richting) {
      if (Math.abs(dx) + Math.abs(dy) < 10) return;
      start.richting = Math.abs(dx) > Math.abs(dy) ? 'opzij' : 'scroll';
      // Vanaf hier meten, zodat de regel niet verspringt.
      start.x = t.clientX;
    }
    if (start.richting !== 'opzij') return;
    e.preventDefault();
    start.laatste.push({ x: t.clientX, t: e.timeStamp });
    if (start.laatste.length > 5) start.laatste.shift();
    const x = elastiek(Math.min(0, start.basis + t.clientX - start.x));
    const li = start.li;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => zet(li, x, false));
  }, { passive: false });

  // Onderbroken (bijvoorbeeld door een melding): regel netjes dichtschuiven.
  lijst.addEventListener('touchcancel', () => {
    if (start?.li) zet(start.li, start.basis, true);
    start = null;
  });

  lijst.addEventListener('touchend', (e) => {
    if (!start) return;
    if (start.richting === 'opzij') {
      cancelAnimationFrame(frame);
      const x = start.basis + (e.changedTouches[0].clientX - start.x);
      // Snelheid van de laatste beweging: een snelle veeg telt ook als hij kort is.
      const p = start.laatste;
      const snelheid = p.length > 1 ? (p[p.length - 1].x - p[0].x) / Math.max(1, p[p.length - 1].t - p[0].t) : 0;
      const openen = snelheid < -0.4 || (snelheid <= 0.4 && x < -VEEG_BREEDTE / 2);
      zet(start.li, openen ? -VEEG_BREEDTE : 0, true);
      open = openen ? start.li : open === start.li ? null : open;
      // Na vegen geen titel openen.
      const li = start.li;
      li.dataset.geveegd = 'ja';
      setTimeout(() => delete li.dataset.geveegd, 400);
    }
    start = null;
  });

  lijst.addEventListener('click', (e) => {
    const li = e.target.closest('.veeg');
    if (!li) return;
    if (e.target.closest('.veeg-actie')) {
      open = null;
      onVerwijder(li);
      return;
    }
    // Tik op een open regel (of net geveegd): dichtschuiven in plaats van openen.
    if (li.dataset.geveegd || open === li) {
      e.preventDefault();
      sluit();
    }
  });
}

function titelRegel(t, zoek = '', { status = true, acties = false, onder = '' } = {}) {
  const acteur = gevondenActeur(t, zoek);
  // In de eigen lijst: bij Wil ik zien een knop 'Gezien', bij Gezien de sterren om aan te tikken.
  const actie = !acties
    ? ''
    : isAfgerond(t)
      ? `<span class="lijst-sterren" role="group" aria-label="Sterren">${[1, 2, 3, 4, 5]
          .map((n) => `<span class="lijst-ster${t.sterren >= n ? ' aan' : ''}" data-actie="ster" data-n="${n}" role="button" aria-label="${n} ${n === 1 ? 'ster' : 'sterren'}">★</span>`)
          .join('')}</span>`
      : '';
  // Bij Wil ik zien: een rustig rond vinkje rechts (tikken = gezien, daarna sterren).
  const vink = acties && !isAfgerond(t) ? '<span class="regel-vink" data-actie="gezien" role="button" aria-label="Gezien">✓</span>' : '';
  return `
      <li class="veeg" data-id="${t.id}">
        <button class="veeg-actie" tabindex="-1" aria-label="Verwijder">${PRULLENBAK}<span>Verwijder</span></button>
        <a class="titel" href="#/titel/${t.id}">
        ${posterHtml(t)}
        <div class="titel-tekst">
          <span class="regel">
            ${status ? `<span class="status${t.status === 'Wil ik zien' ? '' : ' status-actief'}">${veilig(t.status)}</span>` : ''}
            ${t.sterren && !acties ? `<span class="sterren-klein" aria-label="${t.sterren} sterren">${sterrenTekst(t.sterren)}</span>` : ''}
            ${t.soort === 'serie' && !isAfgerond(t) && voortgangKort(t.voortgang) ? `<span class="voortgang-kort">${voortgangKort(t.voortgang)}</span>` : ''}
            ${t.nieuwBij?.length ? `<span class="nieuw-label">Nieuw bij ${veilig(t.nieuwBij.map((d) => d.naam).join(' en '))}</span>` : ''}
          </span>
          <strong>${veilig(t.titel)}${!status && t.status === 'Gestopt' ? '<span class="label-gestopt">Gestopt</span>' : ''}</strong>
          <span>${soortJaar(t)}${onder ? ` · ${onder}` : ''}</span>
          ${acteur ? `<span class="met-acteur">Met ${veilig(acteur)}</span>` : ''}
          ${actie}
        </div>
        ${vink}
      </a></li>`;
}

// --- Sterren geven, meteen na 'Gezien' ---

// Een venster onderin: 'Hoeveel sterren?'. Bewaart de keuze en geeft het aantal (0 = later).
function vraagSterren(titel) {
  return new Promise((klaar) => {
    document.getElementById('sterren-venster')?.remove();
    const venster = Object.assign(document.createElement('div'), { id: 'sterren-venster', className: 'venster' });
    venster.innerHTML = `
      <div class="venster-vlak" role="dialog" aria-modal="true" aria-labelledby="venster-kop">
        <p class="venster-label">Gezien</p>
        <h2 id="venster-kop">${veilig(titel.titel)}</h2>
        <p class="zacht">Wat vond je ervan?</p>
        <div class="sterren venster-sterren">${[1, 2, 3, 4, 5]
          .map((n) => `<button class="ster" data-n="${n}" aria-label="${n} ${n === 1 ? 'ster' : 'sterren'}">★</button>`)
          .join('')}</div>
        <button class="link-knop" data-n="0">Later</button>
      </div>`;
    document.body.append(venster);
    const sterren = venster.querySelectorAll('.venster-sterren .ster');
    // Bij aanwijzen of aantikken lichten de sterren tot daar op.
    const licht = (n) => sterren.forEach((b) => b.classList.toggle('aan', Number(b.dataset.n) <= n));
    venster.addEventListener('pointerover', (e) => e.target.closest('.ster') && licht(Number(e.target.closest('.ster').dataset.n)));
    venster.addEventListener('click', async (e) => {
      const knop = e.target.closest('[data-n]');
      if (!knop && e.target !== venster) return;
      const n = knop ? Number(knop.dataset.n) : 0;
      if (n) {
        licht(n);
        await titelBijwerken(titel.id, { sterren: n });
        titel.sterren = n;
        await new Promise((x) => setTimeout(x, 250)); // even laten zien wat je koos
      }
      venster.remove();
      klaar(n);
    });
  });
}

// Een titel op Gezien zetten en meteen om sterren vragen. De datum vul je zelf in op de titelpagina.
async function zetOpGezien(titel) {
  const wijziging = statusWijziging(titel, 'Gezien');
  await titelBijwerken(titel.id, wijziging);
  Object.assign(titel, wijziging);
  const n = await vraagSterren(titel);
  melding(n ? `${titel.titel}: ${n} ${n === 1 ? 'ster' : 'sterren'}` : 'Op Gezien gezet');
  return n;
}

// --- Nieuw bij jouw diensten ---

function nieuwHtml(titels) {
  const nieuw = titels.filter((t) => t.nieuwBij?.length);
  if (!nieuw.length) return '';
  return `
    <div class="nieuw-melding">
      <p class="nieuw-kop">Nieuw bij jouw diensten</p>
      <ul>${nieuw
        .slice(0, 5)
        .map((t) => `<li><a href="#/titel/${t.id}"><strong>${veilig(t.titel)}</strong> · ${veilig(t.nieuwBij.map((d) => d.naam).join(' en '))}</a></li>`)
        .join('')}</ul>
      ${nieuw.length > 5 ? `<p class="zacht">En nog ${nieuw.length - 5} andere titels.</p>` : ''}
      <button class="link-knop" id="nieuw-gezien">Gezien, melding weg</button>
    </div>`;
}

const NIEUW_GECONTROLEERD = 'nieuwGecontroleerd';

// Kijkt of titels op 'Wil ik zien' nieuw te zien zijn bij een van je abonnementen.
// Eén keer per dag vanzelf (of nu, via Instellingen). Geeft het aantal nieuwe titels,
// of null als er niets te controleren viel.
// Nieuwe diensten van één titel verwerken: bewaren, en wat nieuw is bij jouw abonnementen
// onthouden voor de melding. Gebruikt door de dagelijkse controle én bij het openen van een titel.
// Geeft true als er iets nieuw is bij jou.
async function werkDienstenBij(t, diensten, keuzes = leesKeuzes()) {
  const wijziging = { diensten, dienstenOp: vandaag() };
  const nieuw = t.status === 'Wil ik zien' ? nieuwBijJou(t, diensten, keuzes) : [];
  if (nieuw.length) {
    const al = t.nieuwBij ?? [];
    wijziging.nieuwBij = [...al, ...nieuw.filter((d) => !al.some((a) => a.id === d.id))];
  }
  Object.assign(t, wijziging);
  await titelBijwerken(t.id, wijziging);
  return nieuw.length > 0;
}

// Uitkomst: het aantal titels dat nieuw is bij je diensten; null als er niets te controleren
// viel (geen sleutel of abonnementen, of vandaag al gedaan); -1 als het onderweg mislukte.
async function controleerNieuw({ nu = false } = {}) {
  if (!leesSleutel()) return null;
  const keuzes = leesKeuzes();
  if (!Object.values(keuzes).includes('abonnement')) return null;
  if (!nu && onthoud(NIEUW_GECONTROLEERD, '', [vandaag()]) === vandaag()) return null;
  let gevonden = 0;
  // Titels die vandaag al zijn bijgewerkt (bijvoorbeeld bij het openen) zijn al gecontroleerd.
  for (const t of (await alleTitels()).filter((x) => x.status === 'Wil ik zien' && (nu || x.dienstenOp !== vandaag()))) {
    let diensten;
    try {
      diensten = await haalDiensten(t.soort, t.tmdbId);
    } catch (fout) {
      if (fout?.name === 'NietGevonden') continue; // TMDB kent deze titel niet meer: door met de volgende
      return -1; // Geen internet of sleutel geweigerd: de volgende keer opnieuw.
    }
    if (await werkDienstenBij(t, diensten, keuzes)) gevonden += 1;
    await new Promise((klaar) => setTimeout(klaar, 300)); // rustig aan richting TMDB
  }
  bewaarKeuze(NIEUW_GECONTROLEERD, vandaag());
  // Staat Vandaag open, dan meteen de melding laten zien (niet als je net iets anders bekijkt).
  if (gevonden && document.getElementById('sport-vandaag')) route();
  return gevonden;
}

function herinneringHtml() {
  const dagen = dagenSinds(laatsteBackup());
  return `
    <div class="herinnering">
      <p>${dagen === null ? 'Je hebt nog geen backup van je lijst.' : `Je laatste backup is ${dagen} dagen oud.`}</p>
      <div class="herinnering-knoppen">
        <a href="#/instellingen/backup">Backup maken</a>
        <button class="link-knop" id="later">Later</button>
      </div>
    </div>`;
}

// --- Zoeken ---

let laatsteZoekterm = '';
let laatsteResultaten = [];
let laatstePersonen = [];
let zoekNr = 0;

async function zoek(term) {
  const vak = document.getElementById('resultaten');
  if (!vak) return;
  laatsteZoekterm = term.trim();
  if (!laatsteZoekterm) {
    vak.innerHTML = '';
    return;
  }
  const nr = ++zoekNr;
  vak.innerHTML = '<p class="bezig">Zoeken…</p>';
  try {
    const { titels, personen } = await zoekTitels(laatsteZoekterm);
    if (nr !== zoekNr) return; // er is intussen verder getypt
    laatsteResultaten = titels;
    laatstePersonen = personen;
    await toonResultaten();
  } catch (fout) {
    if (nr !== zoekNr) return;
    vak.innerHTML =
      fout instanceof SleutelFout
        ? '<p class="leeg">TMDB accepteert je sleutel niet. <a href="#/instellingen">Plak hem opnieuw</a>.</p>'
        : '<p class="leeg">Zoeken lukt nu niet. Heb je internet?</p>';
  }
}

async function toonResultaten() {
  const vak = document.getElementById('resultaten');
  if (!vak) return;
  const opLijst = new Map((await alleTitels()).map((t) => [titelSleutel(t), t]));
  // Acteurs bovenaan; tik je erop, dan zie je al hun films en series.
  const personen = laatstePersonen.length
    ? `<p class="label zoek-kop">Acteurs</p>
       <ul class="lijst">${laatstePersonen
         .map((a) => {
           const foto = veiligeUrl(posterUrl(a.foto, 'w185'));
           return `<li><a class="titel persoon" href="#/acteur/${a.id}">
             ${foto ? `<img class="persoon-foto" src="${foto}" alt="" loading="lazy" />` : `<span class="persoon-foto acteur-leeg" aria-hidden="true">${veilig(a.naam.slice(0, 1))}</span>`}
             <div class="titel-tekst">
               <strong>${veilig(a.naam)}</strong>
               <span>Acteur${a.bekendVan.length ? ` · ${a.bekendVan.map(veilig).join(', ')}` : ''}</span>
             </div>
           </a></li>`;
         })
         .join('')}</ul>
`
    : '';
  vak.innerHTML = laatsteResultaten.length || laatstePersonen.length
    ? `${personen}${laatsteResultaten.length ? '<p class="label zoek-kop">Nieuw zoeken bij TMDB</p>' : ''}<ul class="lijst">${laatsteResultaten
        .map(
          (t, i) => `
        <li><button class="titel resultaat" data-i="${i}">
          ${posterHtml(t)}
          <div class="titel-tekst">
            <strong>${veilig(t.titel)}</strong>
            <span>${soortJaar(t)}</span>
            ${t.origineel && t.origineel !== t.titel ? `<span class="zacht">${veilig(t.origineel)}</span>` : ''}
            ${opLijst.has(titelSleutel(t)) ? `<span class="op-lijst">${veilig(dubbelTekst(opLijst.get(titelSleutel(t))))}</span>` : ''}
          </div>
        </button></li>`
        )
        .join('')}</ul>${BRON}`
    : '<p class="leeg">Niets gevonden. Probeer andere woorden.</p>';
  vak.querySelectorAll('.resultaat').forEach((knop) =>
    knop.addEventListener('click', () => {
      const t = laatsteResultaten[Number(knop.dataset.i)];
      toonBevestigen(t, opLijst.get(titelSleutel(t)));
    })
  );
}

// Eén zoekresultaat groot, met de knop om hem op je lijst te zetten.
// Staat hij er al op, dan zie je dat (met wanneer je hem zag) en kun je hem openen.
toonBevestigen.nr = 0;
// Het informatiescherm van een zoekresultaat (of tip) krijgt een eigen plek in de geschiedenis van de
// telefoon. Terugvegen (of de terugknop van de browser) sluit het dan, net als de knop bovenin, en je
// komt terug waar je vandaan kwam, in plaats van een scherm eerder.
let bevestigSluiten = null;
// De app bepaalt zelf waar je uitkomt na terug; anders zet Safari soms een oude positie terug.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('popstate', () => {
  if (!bevestigSluiten) return;
  const sluit = bevestigSluiten;
  bevestigSluiten = null;
  sluit();
});

function toonBevestigen(t, alOpLijst, terug = { naam: 'Mijn lijst', toon: () => toonFilms() }) {
  schermNr += 1; // wat het vorige scherm nog aan het ophalen was, mag hier niet meer tekenen
  window.scrollTo(0, 0);
  app.innerHTML = `
    <header class="kop"><button class="terug" id="terug">‹ ${veilig(terug.naam)}</button></header>
    <section class="bevestig">
      ${posterHtml(t, 'poster-groot')}
      <h2>${veilig(t.titel)}</h2>
      <p>${soortJaar(t)}${t.origineel && t.origineel !== t.titel ? ` · ${veilig(t.origineel)}` : ''}</p>
      ${t.reden ? `<p class="reden">${veilig(t.reden)}</p>` : ''}
      ${t.beschrijving ? `<p class="beschrijving">${veilig(t.beschrijving)}</p>` : ''}
      ${
        alOpLijst
          ? `<div class="dubbel"><p>${veilig(dubbelTekst(alOpLijst))}</p><a class="tweede-knop" href="#/titel/${alOpLijst.id}">Open op mijn lijst</a></div>`
          : `<div class="toevoeg-knoppen">
               <button class="hoofdknop" data-toevoegen="Wil ik zien">+ Wil ik zien</button>
               <button class="tweede-knop" data-toevoegen="Gezien">✓ Al gezien</button>
             </div>`
      }
    </section>
  `;
  const sluit = () => {
    schermNr += 1;
    terug.toon();
  };
  // Al een informatiescherm open (een tip vanuit een tip)? Dan die plek hergebruiken.
  if (!history.state?.bevestig) history.pushState({ bevestig: true }, '', location.href);
  bevestigSluiten = sluit;
  // Terug via de knop of na toevoegen: één stap terug in de geschiedenis; dat sluit het scherm.
  const gaTerug = () => {
    if (history.state?.bevestig) history.back();
    else sluit();
  };
  document.getElementById('terug').addEventListener('click', gaTerug);
  // Waar kijken, trailer en acteurs, ook al voordat je hem op je lijst zet.
  if (leesSleutel()) {
    const extraVak = Object.assign(document.createElement('div'), { id: 'extra', className: 'bevestig-extra' });
    document.querySelector('.bevestig').append(extraVak);
    let extra = null;
    extraVak.addEventListener('click', (e) => {
      if (e.target.closest('#trailer-start') && extra?.trailer) speelTrailer(extra.trailer);
    });
    const extraNr = toonBevestigen.nr + 1;
    haalTrailerEnActeurs(t.soort, t.tmdbId)
      .then((x) => {
        extra = x;
        if (extraNr === toonBevestigen.nr && document.body.contains(extraVak)) extraVak.innerHTML = extraHtml({ ...t, ...x });
      })
      .catch(() => {});
    const sectie = Object.assign(document.createElement('section'), { className: 'waar bevestig-waar' });
    sectie.innerHTML = '<p class="label">Waar kijken in Nederland</p><div id="bevestig-diensten" class="diensten"><p class="zacht">Ophalen…</p></div>';
    document.querySelector('.bevestig').append(sectie);
    const nr = ++toonBevestigen.nr;
    haalDiensten(t.soort, t.tmdbId)
      .then((diensten) => {
        const vak = document.getElementById('bevestig-diensten');
        if (vak && nr === toonBevestigen.nr) vak.innerHTML = dienstenHtml({ ...t, diensten, dienstenOp: vandaag() });
      })
      .catch(() => {
        const vak = document.getElementById('bevestig-diensten');
        if (vak) vak.innerHTML = '<p class="zacht">Ophalen lukt nu niet.</p>';
      });
  }
  // Meteen kiezen: nog kijken, of al gezien (dan kun je meteen sterren geven).
  document.querySelector('.toevoeg-knoppen')?.addEventListener('click', async (e) => {
    const knop = e.target.closest('[data-toevoegen]');
    if (!knop) return;
    document.querySelectorAll('[data-toevoegen]').forEach((b) => (b.disabled = true));
    const { titel, nieuw } = await titelToevoegen(t);
    if (!nieuw) {
      melding('Stond al op je lijst');
      gaTerug();
      return;
    }
    if (knop.dataset.toevoegen === 'Gezien') {
      await zetOpGezien(titel);
    } else {
      melding('Op Wil ik zien gezet');
    }
    // Kwam je uit het zoeken: zoekterm weg, zodat je meteen weer je lijst ziet (op het tabblad waar hij nu staat).
    if (terug.naam === 'Mijn lijst') {
      filmsZoek = '';
      laatsteZoekterm = '';
      filmsTab = knop.dataset.toevoegen === 'Gezien' ? 'gezien' : 'wil';
      bewaarKeuze('filmsTab', filmsTab);
    }
    gaTerug();
  });
}

// Een raster met posters (Ontdekken, acteurs). 'onder' is een extra regel per titel, zoals een rol.
// 'dienst': waar je hem kunt kijken (bij jouw diensten), als los labeltje onder de tekst.
function rasterHtml(titels, opLijst, onder = (t) => (t.jaar ? veilig(t.jaar) : '&nbsp;'), dienst = () => '') {
  return `<ul class="raster">${titels
    .map(
      (t, i) => `
      <li><button class="raster-titel" data-i="${i}">
        ${posterHtml(t, 'poster-raster')}
        ${opLijst.has(titelSleutel(t)) ? `<span class="raster-label">${veilig(opLijst.get(titelSleutel(t)).status ?? 'Op je lijst')}</span>` : ''}
        <strong>${veilig(t.titel)}</strong>
        <span>${onder(t)}</span>
        ${dienst(t) ? `<span class="raster-dienst">${veilig(dienst(t))}</span>` : ''}
      </button></li>`
    )
    .join('')}</ul>`;
}

// --- Vandaag ---

// Kop van een blok op Vandaag, met rechts eventueel een korte link (bijvoorbeeld naar het hele schema).
function blokKop(titel, link) {
  if (!link) return `<h2 class="vak-kop">${titel}</h2>`;
  const extern = /^https:/.test(link.href);
  return `<div class="blok-kop"><h2 class="vak-kop">${titel}</h2><a class="blok-link" href="${link.href}"${extern ? ' target="_blank" rel="noopener noreferrer"' : ''}>${link.tekst} ›</a></div>`;
}

const gisterenDag = () => {
  const d = new Date(`${vandaag()}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
};

function verderKaart(t, stand = leesAfleveringen()) {
  const nieuw = afleveringenOp([t], stand, [gisterenDag(), vandaag()]).pop();
  const v = t.voortgang ?? beginVoortgang();
  const seizoenen = t.seizoenen ?? [];
  const dit = seizoenen.find((x) => x.nr === v.seizoen);
  const volgende = volgendeAflevering(v, seizoenen);
  return `
    <div class="verder-kaart" data-id="${t.id}">
      <a href="#/titel/${t.id}" tabindex="-1">${posterHtml(t)}</a>
      <div class="verder-tekst">
        ${nieuw ? `<span class="nieuw-label">Nieuwe aflevering ${nieuw.dag === vandaag() ? 'vandaag' : 'gisteren'} · ${afleveringKort(nieuw)}</span>` : ''}
        <a href="#/titel/${t.id}"><strong>${veilig(t.titel)}</strong></a>
        <span class="zacht">${
          v.aflevering ? `Seizoen ${v.seizoen} · aflevering ${v.aflevering}${dit ? ` van ${dit.afleveringen}` : ''}` : `Seizoen ${v.seizoen} · nog niet begonnen`
        }</span>
        ${
          volgende
            ? `<button class="hoofdknop" data-volgende>✓ ${volgende.seizoen !== v.seizoen ? `Seizoen ${volgende.seizoen}, aflevering 1` : `Aflevering ${volgende.aflevering}`} gezien</button>`
            : '<span class="zacht">Alle afleveringen gezien. Zet hem op Gezien via de titel.</span>'
        }
      </div>
    </div>`;
}

const FIETS_KALENDERS = { weg: WIELRENNEN, veld: VELDRIJDEN, mtb: MOUNTAINBIKE };

// De eerstvolgende UFC-avond (TheSportsDB, gratis sleutel), één keer per dag.
function haalUfc() {
  return vanVandaag('ufc', async () => {
    const antwoord = await fetch('https://www.thesportsdb.com/api/v1/json/123/eventsnextleague.php?id=4443');
    if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
    return naarUfc((await antwoord.json())?.events?.[0]);
  }).catch(() => null);
}
// De eerstvolgende grote bokspartij, ook van TheSportsDB (één keer per dag).
function haalBoks() {
  return vanVandaag('boks', async () => {
    const antwoord = await fetch('https://www.thesportsdb.com/api/v1/json/123/eventsnextleague.php?id=4445');
    if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
    return naarBoks((await antwoord.json())?.events?.[0]);
  }).catch(() => null);
}
const haalVecht = () => Promise.all([haalUfc(), haalBoks()]).then(([ufc, boks]) => ({ ufc, boks }));
// Vechtsport: GLORY, UFC en boksen samen, alleen de onderdelen die je volgt (of één onderdeel).
const VECHT_BRON = { kick: 'GLORY en KIJK', mma: 'TheSportsDB (UFC)', boks: 'TheSportsDB (boksen)' };
function vechtKalender({ ufc = null, boks = null } = {}, delen = leesVechtKeuzes()) {
  return {
    ...GLORY,
    bron: delen.map((d) => VECHT_BRON[d]).join(', '),
    koersen: [...GLORY.koersen, ...(ufc ? [ufc] : []), ...(boks ? [boks] : [])].filter((k) => delen.includes(k.deel)).sort((a, b) => a.van.localeCompare(b.van)),
  };
}

// Alles aan voetbal, motorsport, fietsen, schaatsen, tennis, darten en vechtsport dat jij volgt, op de gevraagde dagen ('jjjj-mm-dd').
async function sportItems(dagen) {
  const op = new Set(dagen);
  const [schema, f1, interlands, kanalen, motor, vecht] = await Promise.all([
    laadSportFotos().then(haalVoetbal),
    f1Volgen() ? haalF1().catch(() => null) : null,
    haalInterlandsVanDaag(),
    haalEspn(),
    leesMotorKeuzes().length ? haalKlaargezet('motorsport') : null,
    leesVechtKeuzes().length ? haalVecht() : null,
  ]);
  const items = [];
  if (schema) {
    for (const w of mijnWedstrijden(schema.wedstrijden, leesVoetbalKeuzes()).filter((x) => op.has(nlDagVan(x)))) {
      const c = competitieVan(w);
      items.push({ w, dag: nlDagVan(w), start: w.start, tijd: aftrap(w.start), naam: `${w.thuis.naam} – ${w.uit.naam}`, sub: c.naam, zenders: zendersVan(w, kanalen), soort: 'voetbal', thuis: w.thuis, uit: w.uit, mijnClub: [w.thuis.id, w.uit.id].some((id) => leesVoetbalKeuzes().clubs.includes(id)) });
    }
  }
  // Interlands van je landen; staat de wedstrijd al in het schema (Nations League, EK, WK), dan niet dubbel.
  for (const l of interlands.filter((x) => op.has(nlDagVan(x)))) {
    const zelfde = items.find((x) => x.soort === 'voetbal' && new Date(x.start).getTime() === new Date(l.start).getTime() && x.naam === `${l.thuis} – ${l.uit}`);
    if (zelfde) {
      zelfde.land = l.land; // dan de kaart met emblemen, maar wel als wedstrijd van jouw land
      continue;
    }
    items.push({ dag: nlDagVan(l), start: l.start, tijd: aftrap(l.start), naam: `${l.thuis} – ${l.uit}`, sub: l.competitie, zenders: l.zenders, soort: 'oranje', land: l.land });
  }
  for (const r of f1?.races ?? []) {
    for (const s of r.sessies.filter((x) => op.has(nlDagVan(x)))) {
      items.push({ dag: nlDagVan(s), start: s.start, tijd: s.metTijd ? aftrap(s.start) : '', naam: `${s.naam} · ${r.naam}`, sub: 'Formule 1', zenders: [{ naam: F1_ZENDERS.live, zeker: true }], soort: 'f1', sessie: s.naam, race: r.naam, ronde: r.ronde, circuit: r.circuit });
    }
  }
  // Motorsport: de raceklassen die je in Instellingen koos.
  for (const k of leesMotorKeuzes()) {
    for (const race of motor?.series?.[k]?.races ?? []) {
      // Trainingen alleen op het tabblad Motorsport; hier kwalificaties en races.
      for (const s of race.sessies.filter((x) => op.has(nlDagVan(x)) && !isTraining(x.naam))) {
        items.push({ dag: nlDagVan(s), start: s.start, tijd: s.metTijd ? aftrap(s.start) : '', naam: `${s.naam} · ${race.naam}${race.reeks ? ` (${race.reeks})` : ''}`, sub: SERIES[k].naam, zenders: SERIES[k].zenders, soort: 'motor', sessie: s.naam, serie: k, race: race.naam });
      }
    }
  }
  // Fietsen (weg, veld, MTB) en schaatsen: wat je volgt, per dag (met starttijd als die bekend is).
  const kalenders = [
    ...leesFietsKeuzes().map((d) => ({ kal: FIETS_KALENDERS[d], sub: (k) => (d === 'weg' ? `Wielrennen · ${k.soort}` : k.soort), soort: 'wiel' })),
    ...(schaatsenVolgen() ? [{ kal: SCHAATSEN, sub: (k) => `Schaatsen · ${k.soort}`, soort: 'schaats' }] : []),
    ...(volgSport('tennis') ? [{ kal: TENNIS, sub: (k) => `Tennis · ${k.soort}`, soort: 'tennis' }] : []),
    ...(volgSport('darten') ? [{ kal: DARTEN, sub: (k) => `Darten · ${k.soort}`, soort: 'darts' }] : []),
    ...(leesVechtKeuzes().length ? [{ kal: vechtKalender(vecht ?? {}), sub: (k) => k.soort, soort: 'vecht' }] : []),
  ];
  for (const dag of dagen) {
    for (const { kal, sub, soort } of kalenders) {
      for (const k of kal.koersen.filter((x) => x.van <= dag && (x.tot ?? x.van) >= dag)) {
        // Een begintijd alleen op de eerste dag (bij de wereldbeker veldrijden: de start van de vrouwen).
        const tijd = k.tijd && dag === k.van ? k.tijd : '';
        items.push({ dag, start: `${dag}T${tijd || '00:00'}`, tijd, naam: k.naam, sub: sub(k), zenders: k.zenders, soort });
      }
    }
  }
  return items.sort((a, b) => a.start.localeCompare(b.start));
}

// Eén zender per regel: liefst een zekere van jouw zenders, dan een zekere andere (zoals Eurosport
// bij een wereldbeker veldrijden, in plaats van 'NOS?'), en pas daarna een onzekere.
function eenZender(zenders, mijn) {
  return zenders.find((z) => z.zeker && mijn.includes(z.naam)) ?? zenders.find((z) => z.zeker) ?? zenders.find((z) => mijn.includes(z.naam)) ?? zenders[0] ?? null;
}

async function sportVandaagHtml() {
  const mijn = leesSportzenders();
  // Eerst het nieuws, voor de link naar een liveblog van vandaag.
  const [alles] = await Promise.all([sportItems([vandaag()]), haalNieuws().catch(() => null)]);
  // Wie afgelopen sport niet wil zien, krijgt alleen wat nog bezig is of moet komen.
  const items = afgelopenTonen() ? alles : alles.filter((x) => !sportAfgelopen(x));
  // Een F1-sessie met uitslag is voorbij: de uitslag op de achtergrond ophalen (de volgende keer staat de winnaar erbij).
  if (afgelopenTonen() && items.some((x) => x.soort === 'f1' && raceAfgelopen(x) && !isTraining(x.sessie) && !f1UitslagVan(x))) {
    haalF1().then((schema) => schema?.races && haalF1Uitslag(schema.races)).catch(() => {});
  }
  // Geen sport bij jouw keuzes: dan geen melding, het blok verdwijnt (zie toonVandaag).
  if (!items.length) return '';
  // Eén grote kaart, zoals bij Vanavond op de NPO: wat nog moet komen en het meest van jou is
  // (je club, Oranje, een race), daaronder kort de rest.
  const nu = Date.now();
  const nogTeGaan = (x) => !x.tijd || (['f1', 'motor'].includes(x.soort) ? !raceAfgelopen(x, nu) : new Date(x.start).getTime() + (x.soort === 'wiel' ? 3 : 2) * 3600000 > nu); // veldrijden: vrouwen en daarna mannen
  const gewicht = (x) =>
    x.mijnClub ? 6 : x.soort === 'oranje' || x.land ? (isOranje(x.land) ? 5 : 3) : ['f1', 'motor'].includes(x.soort) ? (/^(Race|Sprint)/.test(x.sessie) ? (x.soort === 'f1' ? 4.5 : 4) : 2) : x.soort === 'voetbal' ? 2 : 1;
  const [groot] = [...items].sort((a, b) => nogTeGaan(b) - nogTeGaan(a) || gewicht(b) - gewicht(a) || (nogTeGaan(a) ? a.start.localeCompare(b.start) : b.start.localeCompare(a.start)));
  // De belangrijkste als omslag bovenaan het scherm; de rest als korte regels in Sport vandaag.
  const rest = items.filter((x) => x !== groot);
  return {
    omslag: sportKaart(groot, mijn),
    rest: rest.length
      ? `<ul class="agenda sport-rest">${rest
          .map((x) =>
            agendaRegel(x, mijn).replace(
              '<li class="agenda-regel',
              f1UitslagAdres(x) ? `<li data-naar="${veilig(f1UitslagAdres(x))}" class="agenda-regel is-klikbaar` : `<li data-naar-tab="${SPORT_NAAR_TAB[x.soort] ?? 'voetbal'}" class="agenda-regel is-klikbaar`
            )
          )
          .join('')}</ul>`
      : '',
  };
}

// De grote kaart bovenaan Sport vandaag: emblemen bij voetbal, de racetekening bij racen,
// oranje bij Oranje, bergen bij wielrennen.
const SPORT_NAAR_TAB = { voetbal: 'voetbal', oranje: 'voetbal', f1: 'motor', motor: 'motor', wiel: 'wielrennen', schaats: 'schaatsen', tennis: 'tennis', darts: 'darten', vecht: 'vechtsport' };
const SPORT_NAAR_BLOG = { voetbal: 'voetbal', oranje: 'voetbal', f1: 'f1', wiel: 'wielrennen' };
function sportKaart(x, mijn) {
  const tab = SPORT_NAAR_TAB[x.soort] ?? 'voetbal';
  const blog = liveblogHtml(SPORT_NAAR_BLOG[x.soort]);
  return sportKaartZelf(x, mijn).replaceAll('href="#/sport"', `href="#/sport" data-naar-tab="${tab}"`) + blog;
}
function sportKaartZelf(x, mijn) {
  const z = eenZender(x.zenders, mijn);
  const wanneer = [x.tijd ? `Vandaag ${x.tijd}` : 'Vandaag', z ? z.kanaal || z.naam : ''].filter(Boolean).join(' · ');
  const tekst = (label, titel, live = false) => `
      <div class="kijktip-tekst">
        <span class="kijktip-label">${veilig(label)}</span>
        <strong>${veilig(titel)}</strong>
        <span>${live === 'klaar' ? afgelopenRegel(x) : `${live ? '<span class="live-label">Live</span> ' : ''}${veilig(wanneer)}`}</span>
      </div>`;
  if (x.soort === 'voetbal') {
    const wie = x.mijnClub ? 'Jouw club' : x.land ? (x.land === 'NL' ? 'Oranje' : VOLG_LANDEN[x.land]?.naam) : '';
    return `<a class="kaart-link" href="#/sport">${wedstrijdKaart(x.w, x.zenders, mijn, wie ? `${wie} · ${x.sub}` : x.sub)}</a>`;
  }
  if (x.soort === 'f1' || x.soort === 'motor') {
    const serie = x.soort === 'f1' ? 'f1' : x.serie;
    const auto = x.soort === 'f1' ? autoFoto(mijnF1Team()) : '';
    if (x.soort === 'f1' && !auto) haalAutoFotos(); // de volgende keer met de auto erbij
    const foto = x.soort === 'f1' && !auto ? circuitVan(x.circuit) : null;
    return `<a class="kijktip sportkaart racekaart livery livery-${veilig(serie)}${auto ? ' met-auto' : foto ? ' met-foto' : ''}" href="${veilig(f1UitslagAdres(x) || '#/sport')}">${auto ? auto + FINISHVLAG : foto ? sportFoto(foto) : RACE_TEKENING}<span class="livery-merk" aria-hidden="true">${veilig(RACE_MERK[serie] ?? '')}</span>${tekst(`${x.sub}${x.ronde ? ` · ronde ${x.ronde}` : ''} · ${x.sessie}`, x.race ?? x.naam, raceNuBezig(x) || (raceAfgelopen(x) && 'klaar'))}</a>`;
  }
  if (x.soort === 'oranje') {
    const nl = isOranje(x.land);
    return `<a class="kijktip sportkaart landkaart-groot${nl ? ' is-oranje' : ''}" href="#/sport"><span class="livery-merk" aria-hidden="true">${veilig(x.land === 'NLV' ? 'NL' : x.land ?? 'NL')}</span>${tekst(`${x.land === 'NL' || !x.land ? 'Oranje' : VOLG_LANDEN[x.land]?.naam ?? ''} · ${x.sub}`, x.naam)}</a>`;
  }
  if (SPORT_TEKENING[x.soort]) {
    const [tekening, klasse] = SPORT_TEKENING[x.soort];
    return `<a class="kijktip sportkaart ${klasse}" href="#/sport">${tekening}${tekst(x.sub, x.naam)}</a>`;
  }
  return `<a class="kijktip sportkaart koerskaart" href="#/sport">${BERGEN}${tekst(x.sub, x.naam)}</a>`;
}

// Deze week: maandag tot en met zondag, per dag wat jij volgt. Afgelopen dagen staan grijs.
// Bij welke van jouw diensten een serie te zien is (of niets).
function dienstVan(t) {
  return t.diensten ? verdeelDiensten(t.diensten, leesKeuzes()).bijJou[0] ?? null : null;
}

// Alles wat jij volgt op deze dagen: sport, wat van je lijst op NPO komt, en nieuwe afleveringen.
async function agendaItems(titels, stand, dagen, { sport = true } = {}) {
  return [
    ...(sport ? await sportItems(dagen) : []),
    // Nieuwe afleveringen staan bovenaan hun dag.
    // Wat van je Wil ik zien deze week op NPO komt.
    ...lijstOpNpo((await haalNpo())?.programmas ?? [], titels, dagen).map((p) => ({
      dag: nlDagVan(p), start: p.start, tijd: aftrap(p.start), naam: p.titel, sub: p.aflevering || 'Van je lijst', zenders: [], dienst: { naam: p.zender }, nieuw: true, soort: 'npo', beeld: p.beeld,
    })),
    ...afleveringenOp(titels, stand, dagen).map((e) => ({
      dag: e.dag, start: `${e.dag}T00:00`, tijd: '', naam: e.titel.titel, sub: `Nieuwe aflevering · ${afleveringKort(e)}${e.naam ? ` · ${e.naam}` : ''}`, zenders: [], dienst: dienstVan(e.titel), nieuw: true, soort: 'serie', titel: e.titel,
    })),
  ].sort((a, b) => a.start.localeCompare(b.start));
}

// Het beeldje vooraan een regel in de week: emblemen, een poster, of een getekend icoon.
function agendaBeeld(x) {
  if (x.soort === 'voetbal') return `<span class="agenda-beeld duo">${embleem(x.thuis)}${embleem(x.uit)}</span>`;
  if (x.soort === 'serie') {
    const poster = veiligeUrl(posterUrl(x.titel.poster, 'w92'));
    return poster ? `<img class="agenda-beeld poster" src="${poster}" alt="" loading="lazy" />` : '<span class="agenda-beeld icoon serie">▶</span>';
  }
  if (x.soort === 'npo') {
    const beeld = veiligeUrl(x.beeld);
    return beeld ? `<img class="agenda-beeld npo" src="${beeld}" alt="" loading="lazy" />` : '<span class="agenda-beeld icoon npo">NPO</span>';
  }
  if (x.soort === 'f1') return raceTegel('f1', 'agenda-beeld');
  if (x.soort === 'motor') return raceTegel(x.serie, 'agenda-beeld');
  if (x.soort === 'wiel') return '<span class="agenda-beeld icoon wiel">🚴</span>';
  const icoon = { schaats: '⛸️', tennis: '🎾', darts: '🎯', vecht: '🥊' }[x.soort];
  if (icoon) return `<span class="agenda-beeld icoon wiel">${icoon}</span>`;
  if (x.soort === 'oranje') return `<span class="agenda-beeld icoon oranje${x.land && !isOranje(x.land) ? ' land' : ''}">${veilig(x.land === 'NLV' ? 'NL' : x.land ?? 'NL')}</span>`;
  return '<span class="agenda-beeld icoon"></span>';
}

// Een F1- of motorsportsessie die nu bezig is. Er is geen gratis live bron voor races, dus op de klok:
// vanaf de begintijd tot de gewone duur van zo'n sessie (training en kwalificatie een uur, sprint 45 minuten, race twee uur).
function raceDuur(x) {
  const sessie = x.sessie ?? x.naam ?? '';
  return /sprint/i.test(sessie) && !/kwalificatie|shootout|qualifying/i.test(sessie) ? 45 : /^(race|grand prix)|race$|^hoofdrace/i.test(sessie) ? 120 : /\b(\d+)\s*uur|24h|endurance/i.test(sessie) ? 360 : 60;
}
function raceNuBezig(x, nu = Date.now()) {
  if ((x.soort !== 'f1' && x.soort !== 'motor') || !x.start || !x.tijd) return false;
  const begin = new Date(x.start).getTime();
  return begin <= nu && nu < begin + raceDuur(x) * 60000;
}
function raceAfgelopen(x, nu = Date.now()) {
  if ((x.soort !== 'f1' && x.soort !== 'motor') || !x.start || !x.tijd) return false;
  return new Date(x.start).getTime() + raceDuur(x) * 60000 <= nu;
}
// Afgelopen (op de klok): races na hun gewone duur, wedstrijden ruim twee uur na de aftrap.
function sportAfgelopen(x, nu = Date.now()) {
  if (x.soort === 'f1' || x.soort === 'motor') return raceAfgelopen(x, nu);
  if (x.soort === 'voetbal' || x.soort === 'oranje') return Boolean(x.tijd && x.start) && new Date(x.start).getTime() + 135 * 60000 <= nu;
  return false;
}
// Een afgelopen F1-kwalificatie, -sprint of -race opent de uitslag van die sessie (niet de WK-stand).
function f1UitslagAdres(x) {
  if (x.soort !== 'f1' || !x.ronde || !x.start || !/^(Kwalificatie|Sprint|Race)$/.test(x.sessie) || !raceAfgelopen(x)) return '';
  return `#/f1uitslag/${x.start.slice(0, 4)}/${x.ronde}/${x.sessie}`;
}
document.addEventListener('click', (e) => {
  const li = e.target.closest('li[data-naar]');
  if (!li || e.target.closest('a')) return;
  location.hash = li.dataset.naar;
});
// Afgelopen sport op Vandaag: tonen met de uitslag, of weglaten (Instellingen → Sport).
const afgelopenTonen = () => onthoud('afgelopenSport', 'tonen', ['tonen', 'verbergen']) === 'tonen';
// De bewaarde F1-uitslag van deze sessie (alleen kwalificatie, sprint en race; trainingen hebben er geen).
function f1UitslagVan(x) {
  if (x.soort !== 'f1' || !x.ronde || !x.start) return null;
  try {
    return JSON.parse(localStorage.getItem(`f1Uitslag:${x.start.slice(0, 4)}:${x.ronde}:${x.sessie}`) || 'null');
  } catch {
    return null;
  }
}
function afgelopenRegel(x) {
  const u = f1UitslagVan(x);
  const eerste = u?.coureurs?.find((c) => c.positie === 1);
  const wie = eerste ? ` · ${x.sessie === 'Kwalificatie' ? 'Pole' : 'Winnaar'} ${eerste.naam}` : '';
  return `<span class="live-stand race-klaar">Afgelopen${veilig(wie)}</span>`;
}

// Eén regel in de week: beeldje, tijd, wat, en rechts de zender of dienst.
function agendaRegel(x, mijn) {
  const z = eenZender(x.zenders, mijn);
  const rechts = x.nieuw ? (x.dienst ? `<span class="zender-chip mijn">${veilig(x.dienst.naam)}</span>` : '') : z ? zenderChip(z, mijn, true) : '';
  return `
    <li class="agenda-regel${x.mijnClub ? ' mijn-club-regel' : ''}">
      ${agendaBeeld(x)}
      <div class="agenda-wat">
        <span class="agenda-tijd">${x.tijd ? veilig(x.tijd) : x.nieuw ? '<span class="nieuw-woord">Nieuw</span>' : 'Hele dag'}</span>
        <strong>${veilig(x.naam)}</strong>
        ${x.w ? liveVak(x.w) : raceNuBezig(x) ? '<span class="live-stand race-live"><span class="live-label">Live</span> Nu bezig</span>' : raceAfgelopen(x) ? afgelopenRegel(x) : ''}
        <span class="zacht">${veilig(x.sub)}</span>
      </div>
      ${rechts}
    </li>`;
}

// Deze week of volgende week (de knoppen bovenaan Deze week).
let welkeWeek = 'deze';
function gekozenWeekDag() {
  if (welkeWeek === 'deze') return vandaag();
  const d = new Date(`${vandaag()}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 7);
  return d.toISOString().slice(0, 10);
}

async function weekHtml(titels, stand) {
  const mijn = leesSportzenders();
  const dagen = weekDagen(gekozenWeekDag());
  // In het weekoverzicht bij de Formule 1 alleen wat telt: kwalificatie, sprint en race.
  // Sport volgen uit: dan geen sport in de week.
  const metSport = sportOpVandaag();
  const programmas = (await haalNpo())?.programmas ?? [];
  const items = [
    ...(await agendaItems(filmsAan() ? titels : [], stand, dagen, { sport: metSport })).filter((x) => (x.soort === 'f1' ? !isTraining(x.sessie) : x.soort === 'motor' ? /^(Race|Sprintrace)/.test(x.sessie) : true)),
    // Zonder sport: elke avond twee tv-tips (op je genres en omroepen), zoals bij Vanavond op de NPO.
    ...(metSport ? [] : tvTipsVoorWeek(programmas, titels, dagen)),
  ].sort((a, b) => String(a.start ?? '').localeCompare(String(b.start ?? '')));
  const later = filmsAan() ? afleveringenNa(titels, stand, dagen.at(-1)) : [];
  const voorbij = dagen.filter((d) => d < vandaag());
  const telling = [
    [items.filter((x) => x.soort === 'voetbal' || x.soort === 'oranje').length, 'wedstrijd', 'wedstrijden'],
    [items.filter((x) => x.soort === 'serie').length, 'nieuwe aflevering', 'nieuwe afleveringen'],
    [items.filter((x) => x.soort === 'npo' && !x.tip).length, 'keer op NPO', 'keer op NPO'],
    [items.filter((x) => x.tip).length, 'tv-tip', 'tv-tips'],
    [items.filter((x) => ['f1', 'motor', 'wiel'].includes(x.soort)).length, 'race of koers', 'races en koersen'],
  ].filter(([n]) => n);
  const dagKop = (dag) => {
    const d = new Date(`${dag}T12:00:00Z`);
    const naam = d.toLocaleDateString('nl-NL', { weekday: 'long', timeZone: 'UTC' });
    const datum = d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', timeZone: 'UTC' });
    const morgen = dagNaam(dag, vandaag()) === 'Morgen';
    return `<div class="weekdag-kop"><h2>${veilig(naam)}</h2><span class="zacht">${veilig(datum)}</span>${dag === vandaag() ? '<span class="weekdag-label">Vandaag</span>' : morgen ? '<span class="weekdag-label stil">Morgen</span>' : ''}</div>`;
  };
  const kaarten = dagen
    .filter((d) => d >= vandaag())
    .map((dag) => {
      const wat = items.filter((x) => x.dag === dag);
      return `
        <section class="weekdag${dag === vandaag() ? ' is-vandaag' : ''}${wat.length ? '' : ' rustig'}">
          ${dagKop(dag)}
          ${wat.length ? `<ul class="agenda">${wat.map((x) => agendaRegel(x, mijn)).join('')}</ul>` : '<p class="zacht weekdag-leeg">Rustige dag: niets bij jouw keuzes.</p>'}
        </section>`;
    });
  return `
    ${telling.length ? `<div class="week-telling">${telling.map(([n, een, meer]) => `<span><strong>${n}</strong> ${n === 1 ? een : meer}</span>`).join('')}</div>` : ''}
    ${kaarten.join('')}
    ${later.length ? laterHtml(later) : ''}
    ${metSport ? '' : '<p class="bron">Je hebt gekozen voor Films &amp; series. Sport erbij? Kies Alles in Instellingen.</p>'}`;
}

// Tv-tips voor de rest van de week: per avond de twee beste (niet van je lijst; die staan er al).
function tvTipsVoorWeek(programmas, titels, dagen) {
  const voorkeur = leesTvVoorkeuren();
  return dagen
    .filter((d) => d >= vandaag())
    .flatMap((dag) =>
      vanavond(programmas, titels, dag === vandaag() ? new Date() : new Date(`${dag}T05:00:00Z`), voorkeur)
        .filter((p) => !p.titelOpLijst && !p.herhaling)
        .slice(0, 2)
        .map((p) => ({
          dag, start: p.start, tijd: aftrap(p.start), naam: p.titel, sub: p.aflevering || p.genres.slice(0, 2).join(' · ') || 'Tv-tip', zenders: [], dienst: { naam: p.zender }, nieuw: true, soort: 'npo', tip: true, beeld: p.beeld,
        }))
    );
}

// Na deze week: nieuwe afleveringen en seizoenen van series op je lijst, zo ver als TMDB het weet.
function laterHtml(later) {
  return `
    <section class="weekdag week-later">
      <div class="weekdag-kop"><h2>Daarna</h2><span class="zacht">series op je lijst</span></div>
      <ul class="agenda">${later
        .map((e) => {
          const poster = veiligeUrl(posterUrl(e.titel.poster, 'w92'));
          const datum = new Date(`${e.dag}T12:00:00Z`).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
          const wat = e.aflevering === 1 ? `Nieuw seizoen ${e.seizoen}` : `Nieuwe aflevering · ${afleveringKort(e)}`;
          const dienst = dienstVan(e.titel);
          return `
          <li class="agenda-regel">
            ${poster ? `<img class="agenda-beeld poster" src="${poster}" alt="" loading="lazy" />` : '<span class="agenda-beeld icoon serie">▶</span>'}
            <div class="agenda-wat">
              <span class="agenda-tijd">${veilig(datum)}</span>
              <strong>${veilig(e.titel.titel)}</strong>
              <span class="zacht">${veilig(wat)}</span>
            </div>
            ${dienst ? `<span class="zender-chip mijn">${veilig(dienst.naam)}</span>` : ''}
          </li>`;
        })
        .join('')}</ul>
    </section>`;
}

// --- Deze week: eigen scherm, maandag tot en met zondag ---

async function toonWeek() {
  const nr = schermNr;
  const titels = await alleTitels();
  if (nr !== schermNr) return;
  app.innerHTML = `${schermKop(welkeWeek === 'deze' ? 'Deze week' : 'Volgende week', weekTekst(weekDagen(gekozenWeekDag())), '', { balk: true })}
    <div class="keuzes week-keuze week-wissel" id="week-wissel">
      <button class="keuze${welkeWeek === 'deze' ? ' actief' : ''}" data-week="deze">Deze week</button>
      <button class="keuze${welkeWeek === 'volgende' ? ' actief' : ''}" data-week="volgende">Volgende week</button>
    </div>
    <div id="week"><p class="bezig">Ophalen…</p></div>`;
  document.getElementById('week-wissel').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-week]');
    if (!knop || knop.dataset.week === welkeWeek) return;
    welkeWeek = knop.dataset.week;
    toonWeek();
  });
  const html = await weekHtml(titels, leesAfleveringen());
  if (nr !== schermNr) return;
  document.getElementById('week').innerHTML = html;
  // Daarna (hooguit één keer per dag) de afleveringen bijwerken en de week opnieuw tekenen.
  if (!leesSleutel() || !filmsAan()) return;
  const stand = await werkAfleveringenBij(titels, vandaag(), haalAfleveringen);
  await werkSeizoenenBij(titels, stand);
  if (nr === schermNr) document.getElementById('week').innerHTML = await weekHtml(titels, stand);
}

// --- Vandaag ---

// Nieuw voor jou: één recent verschenen film of serie bij jouw diensten, in jouw smaak.
// Drie tips als posters naast elkaar: je ziet meteen iets van de film of serie, en het blok
// heeft een eigen vorm naast de brede kaarten van sport en NPO.
function nieuwVoorJouHtml(tips) {
  return `<ul class="tip-posters">${tips
    .map((t, i) => {
      const genre = (t.genreIds ?? []).map((g) => GENRE_NAMEN[g]).find(Boolean);
      const beeld = veiligeUrl(posterUrl(t.poster, 'w342'));
      return `
      <li><button class="tip-poster" data-tip="${i}">
        <span class="tip-beeld">${beeld ? `<img src="${beeld}" alt="" loading="lazy" />` : ''}<span class="tip-soort">${t.soort === 'serie' ? 'Serie' : 'Film'}</span></span>
        <strong>${veilig(t.titel)}</strong>
        <span class="tip-meta">${[genre, t.jaar].filter(Boolean).map(veilig).join(' · ')}</span>
      </button></li>`;
    })
    .join('')}</ul>`;
}

// Soort app: Alles, alleen Films & series, of alleen Sport. Gekozen in de welkomststappen en bovenaan
// Instellingen. Wat je niet kiest, verdwijnt uit beeld (knoppen, blokken, instellingen); je gegevens blijven.
// Nog niet gekozen: afgeleid van de oude schakelaar Sport volgen (uit = Films & series).
const APP_SOORTEN = {
  alles: { naam: 'Alles', uitleg: 'Films, series én sport' },
  films: { naam: 'Films & series', uitleg: 'Je lijst, tips en waar je kijkt' },
  sport: { naam: 'Sport', uitleg: "Schema's, standen en nieuws" },
};
function appSoort() {
  const gekozen = onthoud('appSoort', '', Object.keys(APP_SOORTEN));
  if (gekozen) return gekozen;
  return onthoud('vandaagSport', 'aan', ['aan', 'uit']) === 'uit' ? 'films' : 'alles';
}
function zetAppSoort(waarde) {
  bewaarKeuze('appSoort', waarde);
  // De oude schakelaar loopt mee, zodat een oudere backup of versie hetzelfde ziet.
  bewaarKeuze('vandaagSport', waarde === 'films' ? 'uit' : 'aan');
}
const sportOpVandaag = () => appSoort() !== 'films';
const filmsAan = () => appSoort() !== 'sport';
// De knoppen onderin volgen de soort app.
function zetBalk() {
  document.querySelector('.balk a[data-plek="sport"]')?.toggleAttribute('hidden', !sportOpVandaag());
  document.querySelector('.balk a[data-plek="films"]')?.toggleAttribute('hidden', !filmsAan());
}
const sportnieuwsAan = () => onthoud('sportnieuws', 'aan', ['aan', 'uit']) === 'aan';

// --- Vandaag inrichten: welke blokken je ziet, en in welke volgorde ---
// Bewaard op de telefoon (en in de backup) als [{ id, aan }]. Niets ingericht: de vaste volgorde,
// waarin Vanavond op de NPO omhoog schuift als er vandaag geen sport is.
const VANDAAG_BLOKKEN = [
  { id: 'verder', naam: 'Verder kijken', uitleg: 'Series waar je mee bezig bent', films: true },
  { id: 'afleveringen', naam: 'Nieuwe afleveringen', uitleg: 'Van series op je lijst', films: true },
  { id: 'sport', naam: 'Sport vandaag', uitleg: 'Wedstrijden, races en koersen die je volgt', sport: true },
  { id: 'sportnieuws', naam: 'Sportnieuws', uitleg: 'Het belangrijkste sportnieuws, te lezen in de app', sport: true },
  { id: 'kijktips', naam: 'Kijktips', uitleg: 'Uit je lijst, bij jouw diensten', sleutel: true, films: true },
  { id: 'npo', naam: 'Vanavond op de NPO', uitleg: 'Tips voor vanavond, en nieuw op NPO Plus', films: true },
  { id: 'stand', naam: 'De stand', uitleg: 'Top drie van je competities', sport: true },
  { id: 'nieuw', naam: 'Nieuw voor jou', uitleg: 'Elke dag een nieuwe film of serie', sleutel: true, films: true },
];
function leesVandaagIndeling() {
  try {
    const d = JSON.parse(localStorage.getItem('vandaagBlokken') || 'null');
    return Array.isArray(d) ? d.filter((x) => VANDAAG_BLOKKEN.some((b) => b.id === x?.id)) : null;
  } catch {
    return null;
  }
}
// Alle blokken in jouw volgorde, met aan of uit. Sportnieuws gebruikt de bestaande schakelaar.
function vandaagIndeling() {
  const bewaard = leesVandaagIndeling();
  const ids = [...(bewaard ?? []).map((x) => x.id), ...VANDAAG_BLOKKEN.map((b) => b.id).filter((id) => !bewaard?.some((x) => x.id === id))];
  return ids.map((id) => {
    const b = VANDAAG_BLOKKEN.find((x) => x.id === id);
    const eigen = bewaard?.find((x) => x.id === id);
    const aan = id === 'sportnieuws' ? sportnieuwsAan() : eigen ? eigen.aan !== false : id === 'kijktips' ? !sportOpVandaag() : true;
    return { ...b, aan };
  });
}
// Alleen de blokken die er voor jou kunnen zijn (sportblokken alleen als je sport volgt, enz.).
const beschikbareBlokken = () => vandaagIndeling().filter((b) => (!b.sport || sportOpVandaag()) && (!b.films || filmsAan()) && (!b.sleutel || leesSleutel()));
function bewaarVandaagIndeling(lijst) {
  const sn = lijst.find((b) => b.id === 'sportnieuws');
  if (sn) bewaarKeuze('sportnieuws', sn.aan ? 'aan' : 'uit');
  try {
    localStorage.setItem('vandaagBlokken', JSON.stringify(lijst.map((b) => ({ id: b.id, aan: b.aan }))));
  } catch {
    // Geen opslag: dan blijft het zoals het was.
  }
}
function inrichtenHtml() {
  const lijst = beschikbareBlokken();
  return `<ul class="inrichten-lijst">${lijst
    .map(
      (b) => `
    <li class="${b.aan ? '' : 'is-uit'}" data-blok="${b.id}">
      <button class="inrichten-aan" data-zet="${b.id}" role="switch" aria-checked="${b.aan}" aria-label="${veilig(b.naam)} ${b.aan ? 'uitzetten' : 'aanzetten'}"><span></span></button>
      <span class="inrichten-wat"><strong>${veilig(b.naam)}</strong><small>${veilig(b.uitleg)}</small></span>
      <button class="inrichten-greep" data-greep="${b.id}" aria-label="${veilig(b.naam)} verschuiven: houd vast en sleep, of gebruik de pijltoetsen"><span aria-hidden="true">⠿</span></button>
    </li>`
    )
    .join('')}</ul>
    <button class="link-knop inrichten-terug" data-standaard>Terug naar de vaste indeling</button>`;
}
// Aan/uit en schuiven; na elke wijziging bewaren en (via naWijziging) opnieuw tekenen.
// Schuiven met je vinger: houd het greepje (⠿) vast en sleep het blok naar zijn nieuwe plek.
function koppelInrichten(vak, naWijziging) {
  // Nieuwe volgorde van de blokken die je ziet; verborgen blokken (bijvoorbeeld sport) houden hun plek.
  const bewaarVolgorde = (zichtbaarNieuw) => {
    const alle = vandaagIndeling();
    const plekken = alle.map((b, i) => (zichtbaarNieuw.includes(b.id) ? i : -1)).filter((i) => i >= 0);
    const nieuw = [...alle];
    plekken.forEach((plek, k) => (nieuw[plek] = alle.find((b) => b.id === zichtbaarNieuw[k])));
    bewaarVandaagIndeling(nieuw);
  };
  const volgordeInBeeld = () => [...vak.querySelectorAll('.inrichten-lijst li')].map((li) => li.dataset.blok);

  vak.addEventListener('click', (e) => {
    if (e.target.closest('[data-standaard]')) {
      try {
        localStorage.removeItem('vandaagBlokken');
      } catch {
        // niets
      }
      bewaarKeuze('sportnieuws', 'aan');
      naWijziging();
      return;
    }
    const zet = e.target.closest('[data-zet]');
    if (!zet) return;
    const alle = vandaagIndeling();
    const b = alle.find((x) => x.id === zet.dataset.zet);
    b.aan = !b.aan;
    bewaarVandaagIndeling(alle);
    naWijziging(`[data-zet="${b.id}"]`);
  });

  // Met het toetsenbord (of een schermlezer): pijl omhoog of omlaag op het greepje.
  vak.addEventListener('keydown', (e) => {
    const greep = e.target.closest('[data-greep]');
    if (!greep || !['ArrowUp', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    const ids = volgordeInBeeld();
    const i = ids.indexOf(greep.dataset.greep);
    const j = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    bewaarVolgorde(ids);
    naWijziging(`[data-greep="${greep.dataset.greep}"]`);
  });

  // Slepen met de vinger (of muis).
  let sleep = null;
  vak.addEventListener('pointerdown', (e) => {
    const greep = e.target.closest('[data-greep]');
    if (!greep || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    const li = greep.closest('li');
    const lijst = li.parentElement;
    greep.setPointerCapture(e.pointerId);
    const vak0 = li.getBoundingClientRect();
    sleep = { li, lijst, greep, start: e.clientY, top0: vak0.top, voor: volgordeInBeeld().join() };
    li.classList.add('sleept');
    lijst.classList.add('bij-slepen');
  });
  vak.addEventListener('pointermove', (e) => {
    if (!sleep) return;
    const { li, lijst } = sleep;
    // Het blok volgt de vinger; schuift het voorbij het midden van een buur, dan wisselen ze.
    const y = e.clientY;
    for (const ander of lijst.children) {
      if (ander === li) continue;
      const r = ander.getBoundingClientRect();
      const midden = r.top + r.height / 2;
      const voorLi = li.compareDocumentPosition(ander) & Node.DOCUMENT_POSITION_PRECEDING;
      if (voorLi && y < midden) {
        lijst.insertBefore(li, ander);
        break;
      }
      if (!voorLi && y > midden) {
        lijst.insertBefore(li, ander.nextSibling);
        break;
      }
    }
    const nu = li.getBoundingClientRect().top - (parseFloat(li.style.transform.replace(/[^-\d.]/g, '')) || 0);
    li.style.transform = `translateY(${y - sleep.start - (nu - sleep.top0)}px)`;
  });
  const stopSlepen = () => {
    if (!sleep) return;
    const { li, lijst, greep, voor } = sleep;
    sleep = null;
    li.style.transform = '';
    li.classList.remove('sleept');
    lijst.classList.remove('bij-slepen');
    const na = volgordeInBeeld();
    if (na.join() === voor) return;
    bewaarVolgorde(na);
    naWijziging(`[data-greep="${greep.dataset.greep}"]`);
  };
  vak.addEventListener('pointerup', stopSlepen);
  vak.addEventListener('pointercancel', stopSlepen);
}

// De waardering van kijkers (0 tot 10) als vijf sterren, met het cijfer erbij.
function scoreHtml(score) {
  if (score == null) return '';
  const n = Math.round(score / 2);
  return `<span class="score" aria-label="Waardering ${String(score).replace('.', ',')} van 10"><span class="score-sterren">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span> ${veilig(score.toFixed(1).replace('.', ','))}</span>`;
}

// Kijktips bij jouw diensten: een kort rijtje, elke tip met poster, genres en waardering.
function kijktipsHtml(tips) {
  return `<ul class="kijktips">${tips
    .map((t, i) => {
      const poster = veiligeUrl(posterUrl(t.poster, 'w185'));
      const genres = (t.genreIds ?? []).map((g) => GENRE_NAMEN[g]).filter(Boolean).slice(0, 2);
      return `
      <li><button class="kijktip-regel" data-tip="${i}">
        ${poster ? `<img src="${poster}" alt="" loading="lazy" />` : `<span class="kijktip-leeg" aria-hidden="true">${veilig(t.titel.slice(0, 1))}</span>`}
        <span class="kijktip-wat">
          <strong>${veilig(t.titel)}</strong>
          <span class="zacht">${soortJaar(t)}${genres.length ? ` · ${veilig(genres.join(', '))}` : ''}</span>
          ${scoreHtml(t.score)}
        </span>
      </button></li>`;
    })
    .join('')}</ul>`;
}

// Terug naar Vandaag vanuit een tip: weer uitkomen op de plek waar je was (bijvoorbeeld bij
// Nieuw voor jou onderaan), ook al worden de blokken opnieuw geladen.
// De pagina zelf wordt bewaard en teruggezet: dat gaat meteen, zonder alles opnieuw te laden.
// Is je lijst intussen veranderd (je zette de tip erop), dan wordt Vandaag opnieuw opgebouwd.
function terugNaarVandaag() {
  const plek = window.scrollY;
  const inhoud = [...app.childNodes];
  const aantalVoor = alleTitels().then((t) => t.length);
  return async () => {
    const nr = schermNr;
    const [voor, nu] = await Promise.all([aantalVoor, alleTitels().then((t) => t.length)]);
    if (nr !== schermNr) return;
    // Lijst veranderd, of was Vandaag nog niet klaar met laden: opnieuw opbouwen.
    if (voor !== nu || inhoud.some((n) => n.querySelector?.('.bezig'))) return toonVandaag({ plek });
    app.replaceChildren(...inhoud);
    window.scrollTo(0, plek);
    requestAnimationFrame(() => window.scrollTo(0, plek));
  };
}

let vandaagInrichtenOpen = false;
async function toonVandaag({ plek = null } = {}) {
  const nr = schermNr;
  const titels = await alleTitels();
  if (nr !== schermNr) return;
  // Bovenaan alleen de naam, je profiel en het tandwiel (geen datum en geen titel 'Vandaag').
  const kop = schermKop('', '', '', { balk: true, merk: true });
  // De allereerste keer: eerst de welkomststappen.
  if (!titels.length && !welkomGedaan()) {
    location.replace('#/welkom');
    return;
  }
  if (filmsAan() && !leesSleutel() && !titels.length) {
    app.innerHTML = `
      ${kop}
      <section class="welkom">
        <p>Je films, series en sport, rustig op één plek.</p>
        <p class="zacht">Plak eerst één keer je TMDB-sleutel, dan kun je zoeken.</p><a class="hoofdknop" href="#/instellingen">Sleutel instellen</a>
      </section>`;
    return;
  }

  const verder = titels.filter((t) => t.soort === 'serie' && !isAfgerond(t) && t.voortgang);
  const eigen = eigenDiensten();
  const afleveringenNu = afleveringenHtml(titels, leesAfleveringen());
  // De omslag staat er meteen (eerst leeg), zodat niets verspringt als de sport binnenkomt.
  app.innerHTML = `
    ${kop}
    ${sportOpVandaag() ? '<div class="omslag" id="omslag"><div class="omslag-leeg"></div></div>' : ''}
    ${browserHtml()}
    ${titels.length && moetHerinneren(titels.length) ? herinneringHtml() : ''}
    ${
      titels.length || !filmsAan()
        ? ''
        : '<section class="welkom"><p class="zacht">Je lijst is nog leeg. Zoek een film of serie om te beginnen.</p><a class="hoofdknop" href="#/films">Zoek een titel</a></section>'
    }
    <div id="vandaag-blokken">
    ${verder.length ? `<section class="vandaag-blok" id="verder-blok">${blokKop('Verder kijken', { href: '#/films', tekst: 'Mijn lijst' })}<div id="verder">${verder.map(verderKaart).join('')}</div></section>` : ''}
    <section class="vandaag-blok" id="afleveringen-blok"${afleveringenNu ? '' : ' hidden'}>
      <h2 class="vak-kop">Nieuwe afleveringen</h2>
      <div id="afleveringen">${afleveringenNu}</div>
    </section>
    ${
      sportOpVandaag()
        ? `<section class="vandaag-blok" id="sport-blok">
             ${blokKop('Sport vandaag', { href: '#/sport', tekst: 'Schema' })}
             <div id="sport-vandaag"><p class="bezig">Ophalen…</p></div>
           </section>
           <section class="vandaag-blok" id="sportnieuws-blok" hidden>
             ${blokKop('Sportnieuws', { href: '#/verhalen', tekst: 'Alle verhalen' })}
             <div id="sportnieuws"></div>
             <div id="laatste-koppen"></div>
           </section>`
        : ''
    }
    ${
      leesSleutel() && eigen.length
        ? `<section class="vandaag-blok" id="kijktips-blok" hidden>
             <h2 class="vak-kop">Kijktips bij jouw diensten</h2>
             <div id="kijktips"></div>
           </section>`
        : ''
    }
    <section class="vandaag-blok" id="npo-blok" hidden>
      ${blokKop('Vanavond op de NPO', { href: '#/instellingen', tekst: 'Afstemmen' })}
      <div id="npo"></div>
      <div id="npo-plus" class="npo-plus" hidden></div>
    </section>
    ${sportOpVandaag() ? `<section class="vandaag-blok" id="stand-blok" hidden>${blokKop('De stand', { href: '#/sport', tekst: 'Sport' })}<div id="stand-vandaag"></div></section>` : ''}
    ${
      leesSleutel()
        ? `<section class="vandaag-blok" id="nieuw-voor-jou-blok"${eigen.length ? ' hidden' : ''}>
             <h2 class="vak-kop">Nieuw voor jou</h2>
             <div id="nieuw-voor-jou">${eigen.length ? '' : '<p class="leeg-klein">Kies in <a href="#/instellingen">Instellingen</a> welke streamingdiensten je hebt, dan krijg je hier elke dag een nieuwe film of serie in jouw smaak.</p>'}</div>
           </section>`
        : ''
    }
    </div>
    ${filmsAan() ? nieuwHtml(titels) : ''}
    <div class="inrichten-onder">
      <button class="stil-link" id="inrichten-knop" aria-expanded="${vandaagInrichtenOpen}">${vandaagInrichtenOpen ? 'Klaar met inrichten' : 'Vandaag inrichten ›'}</button>
      <div class="kaart inrichten-vak" id="inrichten"${vandaagInrichtenOpen ? '' : ' hidden'}>
        <p class="zacht klein">Zet blokken aan of uit. Houd ⠿ vast en sleep een blok naar zijn plek. Wat leeg is, zie je pas als er iets in staat.</p>
        ${vandaagInrichtenOpen ? inrichtenHtml() : ''}
      </div>
    </div>
  `;
  // Jouw indeling: blokken in jouw volgorde, wat uit staat gaat eruit.
  const blokVak = document.getElementById('vandaag-blokken');
  const SECTIE = { verder: 'verder-blok', afleveringen: 'afleveringen-blok', sport: 'sport-blok', sportnieuws: 'sportnieuws-blok', kijktips: 'kijktips-blok', npo: 'npo-blok', stand: 'stand-blok', nieuw: 'nieuw-voor-jou-blok' };
  const ingericht = leesVandaagIndeling() !== null;
  for (const b of vandaagIndeling()) {
    const sectie = document.getElementById(SECTIE[b.id]);
    if (!sectie) continue;
    if (!b.aan || (b.films && !filmsAan())) sectie.remove();
    else if (ingericht) blokVak.append(sectie);
  }
  document.getElementById('inrichten-knop').addEventListener('click', () => {
    vandaagInrichtenOpen = !vandaagInrichtenOpen;
    toonVandaag({ plek: window.scrollY });
  });
  koppelInrichten(document.getElementById('inrichten'), (focus) => {
    toonVandaag({ plek: window.scrollY }).then(() => focus && document.querySelector(`#inrichten ${focus}`)?.focus());
  });

  let herstel = plek;
  if (herstel != null) {
    // Ga je zelf al scrollen, dan niet meer verspringen.
    const stop = () => (herstel = null);
    window.addEventListener('touchstart', stop, { once: true, passive: true });
    window.addEventListener('wheel', stop, { once: true, passive: true });
  }
  const zetPlek = (ookAlsTeKort = false) => {
    if (herstel == null || nr !== schermNr) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max < herstel && !ookAlsTeKort) return;
    window.scrollTo(0, Math.min(herstel, max));
    herstel = null;
  };
  zetPlek();

  document.getElementById('verder')?.addEventListener('click', async (e) => {
    const knop = e.target.closest('[data-volgende]');
    if (!knop) return;
    const kaart = knop.closest('.verder-kaart');
    const t = verder.find((x) => x.id === Number(kaart.dataset.id));
    const volgende = volgendeAflevering(t.voortgang ?? beginVoortgang(), t.seizoenen ?? []);
    if (!volgende) return;
    knop.disabled = true;
    await titelBijwerken(t.id, { voortgang: volgende });
    t.voortgang = volgende;
    kaart.outerHTML = verderKaart(t);
    melding(`${t.titel}: seizoen ${volgende.seizoen}, aflevering ${volgende.aflevering} gezien`);
  });
  document.getElementById('nieuw-gezien')?.addEventListener('click', async () => {
    for (const t of titels.filter((x) => x.nieuwBij?.length)) await titelBijwerken(t.id, { nieuwBij: [] });
    document.querySelector('.nieuw-melding').remove();
  });
  document.getElementById('later')?.addEventListener('click', () => {
    herinnerLater();
    document.querySelector('.herinnering').remove();
  });

  // De blokken laden los van elkaar: een trage of haperende bron houdt de rest niet op.
  const sportBlok = async () => {
    // Sport vandaag uitgezet bij Vandaag inrichten, of ophalen mislukt: dan ook geen omslag.
    const sport = document.getElementById('sport-blok') ? await sportVandaagHtml().catch(() => '') : '';
    if (nr !== schermNr) return;
    if (sport) {
      // Omslag: de belangrijkste sport van vandaag groot bovenaan, met de naam en knoppen eroverheen.
      const omslag = document.getElementById('omslag');
      omslag.innerHTML = sport.omslag;
      if (sport.rest) document.getElementById('sport-vandaag').innerHTML = sport.rest;
      else document.getElementById('sport-blok').hidden = true;
      return;
    }
    // Vandaag geen sport bij jouw keuzes: omslag en blok weg, en Vanavond op de NPO schuift omhoog naar die plek.
    document.getElementById('omslag')?.remove();
    const blok = document.getElementById('sport-blok');
    if (!blok) return;
    blok.hidden = true;
    // Zelf ingericht of NPO uitgezet: alles blijft waar jij het zette.
    const npo = document.getElementById('npo-blok');
    if (ingericht || !npo) return;
    blok.before(npo);
    // 'De stand' blijft direct onder de NPO staan.
    const stand = document.getElementById('stand-blok');
    if (stand) npo.after(stand);
  };
  // Kijktips en Nieuw voor jou na elkaar: ze delen de genres van je smaak.
  const tipsBlokken = async () => {
    if (!leesSleutel() || !eigen.length || !filmsAan()) return;
    if (document.getElementById('kijktips')) {
      const tips = await kijktipsVanDag({ titels, diensten: eigen, dag: vandaag(), haalGenres, haalTop: haalTopOpDiensten }).catch(() => []);
      if (nr === schermNr && tips.length) {
        document.getElementById('kijktips').innerHTML = kijktipsHtml(tips);
        document.getElementById('kijktips-blok').hidden = false;
        document.getElementById('kijktips').addEventListener('click', (e) => {
          const knop = e.target.closest('[data-tip]');
          if (knop) toonBevestigen(tips[Number(knop.dataset.tip)], null, { naam: 'Vandaag', toon: terugNaarVandaag() });
        });
      }
    }
    if (!document.getElementById('nieuw-voor-jou')) return;
    const nieuweTips = await nieuwVoorJou({ titels, diensten: eigen, dag: vandaag(), haalGenres, haalNieuw: haalNieuwOpDiensten }).catch(() => []);
    if (nr === schermNr && nieuweTips?.length) {
      const vak = document.getElementById('nieuw-voor-jou');
      vak.innerHTML = nieuwVoorJouHtml(nieuweTips);
      document.getElementById('nieuw-voor-jou-blok').hidden = false;
      vak.addEventListener('click', (e) => {
        const knop = e.target.closest('[data-tip]');
        if (knop) toonBevestigen(nieuweTips[Number(knop.dataset.tip)], null, { naam: 'Vandaag', toon: terugNaarVandaag() });
      });
    }
  };
  const npoBlok = async () => {
    const npo = await haalNpo();
    const avond = npo ? vanavond(npo.programmas, titels, new Date(), leesTvVoorkeuren()) : [];
    if (nr === schermNr && avond.length) {
      document.getElementById('npo').innerHTML = npoHtml(avond);
      document.getElementById('npo-blok').hidden = false;
      document.getElementById('npo').addEventListener('click', (e) => {
        const knop = e.target.closest('[data-npo]');
        if (knop) toonNpo(avond[Number(knop.dataset.npo)]);
      });
    }
  };
  // Nieuw op NPO Plus: drie posters onder Vanavond op de NPO.
  const npoPlusBlok = async () => {
    if (!leesSleutel()) return;
    const vanaf = new Date(Date.now() - 183 * 86400000).toISOString().slice(0, 10);
    const lijst = await vanVandaag('npo-plus-taal', async () => {
      const [films, series] = await Promise.all(['film', 'serie'].map((soort) => haalNieuwOpNpo(soort, vanaf).catch(() => [])));
      const om = [];
      for (let i = 0; i < Math.max(films.length, series.length); i++) om.push(...[series[i], films[i]].filter(Boolean));
      return om.length ? om : null;
    });
    const opLijst = new Set(titels.map(titelSleutel));
    const tips = (lijst ?? []).filter((t) => !opLijst.has(titelSleutel(t))).slice(0, 3);
    if (nr !== schermNr || !tips.length) return;
    const vak = document.getElementById('npo-plus');
    vak.innerHTML = `<p class="label npo-plus-kop">Nieuw op NPO Plus</p>${nieuwVoorJouHtml(tips)}`;
    vak.hidden = false;
    document.getElementById('npo-blok').hidden = false;
    vak.addEventListener('click', (e) => {
      const knop = e.target.closest('[data-tip]');
      if (knop) toonBevestigen(tips[Number(knop.dataset.tip)], null, { naam: 'Vandaag', toon: terugNaarVandaag() });
    });
  };
  // De stand: per gevolgde competitie (en het F1-kampioenschap) de top drie, om opzij te vegen.
  const standBlok = async () => {
    const html = await standVandaagHtml();
    if (nr !== schermNr || !html) return;
    const vak = document.getElementById('stand-vandaag');
    vak.innerHTML = html;
    document.getElementById('stand-blok').hidden = false;
    koppelStandVeeg(vak);
    // Daarna de vrije foto's van de top drie in de F1 (Wikipedia), als die er zijn.
    const f1 = vak.querySelector('[data-f1-wiki]');
    if (!f1) return;
    const titels = f1.dataset.f1Wiki.split('|').filter(Boolean);
    const fotos = await haalCoureurFotos(titels);
    if (nr !== schermNr || !Object.keys(fotos).length) return;
    for (const el of vak.querySelectorAll('[data-wiki]')) {
      const f = fotos[el.dataset.wiki];
      const foto = f && veiligeUrl(f.foto);
      if (foto) el.innerHTML = `<img src="${foto}" alt="" loading="lazy" />`;
    }
    // Kort op de kaart; wie de foto's maakte staat bij de hele stand (een tik verder).
    const bron = vak.querySelector('.stand-fotobron');
    if (bron) bron.textContent = "Foto's: Wikimedia Commons";
  };
  const afleveringenBlok = async () => {
    if (!leesSleutel() || !filmsAan()) return;
    const stand = await werkAfleveringenBij(titels, vandaag(), haalAfleveringen);
    await werkSeizoenenBij(titels, stand);
    if (nr !== schermNr) return;
    if (document.getElementById('verder')) document.getElementById('verder').innerHTML = verder.map((t) => verderKaart(t, stand)).join('');
    const html = afleveringenHtml(titels, stand);
    if (!document.getElementById('afleveringen')) return;
    document.getElementById('afleveringen').innerHTML = html;
    document.getElementById('afleveringen-blok').hidden = !html;
  };
  const nieuwsBlok = async () => {
    // De verhalen die je in de app leest (twee keer per dag), en daaronder de laatste NOS-koppen (elk uur).
    const [html, koppen] = await Promise.all([verhalenHtml().catch(() => ''), laatsteKoppenHtml().catch(() => '')]);
    if (nr !== schermNr || (!html && !koppen)) return;
    document.getElementById('sportnieuws').innerHTML = html;
    document.getElementById('laatste-koppen').innerHTML = koppen;
    document.getElementById('sportnieuws-blok').hidden = false;
    if (html) vulVerhaalFotos(document.getElementById('sportnieuws'), verhalenHtml.laatste ?? []);
  };
  const er = (id) => Boolean(document.getElementById(id));
  await Promise.allSettled([er('sport-blok') || document.getElementById('omslag') ? sportBlok() : null, er('sportnieuws-blok') ? nieuwsBlok() : null, tipsBlokken(), er('npo-blok') ? npoBlok() : null, er('npo-blok') ? npoPlusBlok() : null, er('stand-blok') ? standBlok() : null, afleveringenBlok()].map((b) => b?.finally(() => zetPlek())));
  zetPlek(true);
}

// Vanavond op de NPO: één grote tip (iets van je lijst gaat voor), en nog twee kleinere.
function npoHtml(avond) {
  const [tip, ...rest] = avond;
  const beeld = veiligeUrl(tip.beeld);
  const label = `${tip.titelOpLijst ? 'Van je lijst' : 'Tip'} · ${veilig(tip.zender)} · ${veilig(aftrap(tip.start))}`;
  return `
    <button class="kijktip" data-npo="0">
      ${beeld ? `<img src="${beeld}" alt="" loading="lazy" />` : ''}
      <div class="kijktip-tekst">
        <span class="kijktip-label">${label}</span>
        <strong>${veilig(tip.titel)}</strong>
        <span>${veilig(tip.aflevering || tip.omschrijving.slice(0, 90))}${tip.herhaling ? ' · herhaling' : ''}</span>
      </div>
    </button>
    ${
      rest.length
        ? `<details class="stil-meer"><summary class="stil-link">Ook vanavond ›</summary><ul class="sport-vandaag npo-ook">${rest
            .slice(0, 2)
            .map(
              (p, i) => `
          <li>
            <span class="sport-tijd">${veilig(aftrap(p.start))}</span>
            <button class="sport-wat afl-link" data-npo="${i + 1}"><strong>${veilig(p.titel)}</strong><span class="zacht">${veilig(p.aflevering || p.genres.slice(0, 2).join(' · '))}</span></button>
            <span class="zender-chip">${veilig(p.zender)}</span>
          </li>`
            )
            .join('')}</ul></details>`
        : ''
    }`;
}

// Meer over een programma uit de NPO-gids, met knoppen om te kijken.
function toonNpo(p) {
  const terugNaar = terugNaarVandaag();
  schermNr += 1; // wat Vandaag nog aan het ophalen was, mag hier niet meer tekenen
  window.scrollTo(0, 0);
  const start = new Date(p.start);
  const nu = new Date();
  const bezig = start <= nu && new Date(p.eind) > nu;
  const wanneer = `${veilig(p.zender)} · ${start.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Amsterdam' })} · ${veilig(aftrap(p.start))}–${veilig(aftrap(p.eind))}`;
  const chips = [...new Set(p.genres)].filter((g) => g !== 'Overig').slice(0, 4);
  const beeld = veiligeUrl(p.beeld);
  app.innerHTML = `
    <header class="kop"><button class="terug" id="terug">‹ Vandaag</button></header>
    <section class="npo-detail">
      ${beeld ? `<img class="npo-beeld" src="${beeld}" alt="" />` : ''}
      <p class="npo-wanneer">${wanneer}${bezig ? ' · <strong>nu bezig</strong>' : ''}</p>
      <h2>${veilig(p.titel)}</h2>
      ${p.aflevering ? `<p class="npo-aflevering">${veilig(p.aflevering)}</p>` : ''}
      ${p.omschrijving ? `<p>${veilig(p.omschrijving)}</p>` : ''}
      ${p.over && p.over !== p.omschrijving ? `<p class="zacht">${veilig(p.over)}</p>` : ''}
      <div class="koers-zenders">
        ${(p.omroepen ?? []).map((o) => `<span class="zender-chip mijn">${veilig(o)}</span>`).join('')}
        ${chips.map((g) => `<span class="zender-chip">${veilig(g)}</span>`).join('')}
        ${p.herhaling ? '<span class="zender-chip">Herhaling</span>' : ''}
        ${p.leeftijd && p.leeftijd !== 'ALL' ? `<span class="zender-chip">${veilig(p.leeftijd)}+</span>` : ''}
      </div>
      ${p.titelOpLijst ? `<p class="reden">Staat op je lijst bij Wil ik zien.</p>` : ''}
      <a class="hoofdknop" href="${veiligeUrl(bezig ? p.live : npoLink(p))}" target="_blank" rel="noopener noreferrer">${bezig ? `Kijk nu live op ${veilig(p.zender)}` : 'Bekijk op NPO Start'}</a>
      ${p.titelOpLijst ? `<a class="tweede-knop" href="#/titel/${p.titelOpLijst.id}">Open op mijn lijst</a>` : '<button class="tweede-knop" id="npo-zoek">Zoek en zet op mijn lijst</button>'}
    </section>`;
  // Net als bij een film of serie: een eigen plek in de geschiedenis, zodat terugvegen ook werkt.
  const sluit = () => {
    schermNr += 1;
    terugNaar();
  };
  if (!history.state?.bevestig) history.pushState({ bevestig: true }, '', location.href);
  bevestigSluiten = sluit;
  document.getElementById('terug').addEventListener('click', () => {
    if (history.state?.bevestig) history.back();
    else sluit();
  });
  document.getElementById('npo-zoek')?.addEventListener('click', () => {
    filmsZoek = p.titel;
    filmsTab = 'wil';
    location.hash = '#/films';
  });
}

// De seizoenen van je series bijwerken met wat de dagelijkse afleveringencontrole weet,
// zodat een nieuw seizoen meteen meetelt bij Verder kijken. Geeft true als er iets veranderde.
async function werkSeizoenenBij(titels, stand) {
  let veranderd = false;
  for (const t of titels.filter((x) => x.soort === 'serie')) {
    const nieuw = stand[t.tmdbId]?.seizoenen;
    if (!nieuw?.length || JSON.stringify(nieuw) === JSON.stringify(t.seizoenen ?? [])) continue;
    t.seizoenen = nieuw;
    await titelBijwerken(t.id, { seizoenen: nieuw });
    veranderd = true;
  }
  return veranderd;
}

// Afleveringen van gisteren en vandaag, van series op je lijst.
function afleveringenHtml(titels, stand) {
  // Series met voortgang staan al bij Verder kijken (met een label); hier alleen de andere.
  const lijst = afleveringenOp(titels, stand, [gisterenDag(), vandaag()]).filter((e) => !e.titel.voortgang).reverse();
  if (!lijst.length) return '';
  return `<ul class="sport-vandaag">${lijst
    .map((e) => {
      const d = dienstVan(e.titel);
      return `
      <li>
        <span class="sport-tijd dag">${e.dag === vandaag() ? 'Vandaag' : 'Gisteren'}</span>
        <a class="sport-wat afl-link" href="#/titel/${e.titel.id}"><strong>${veilig(e.titel.titel)}</strong><span class="zacht">${afleveringKort(e)}${e.naam ? ` · ${veilig(e.naam)}` : ''}</span></a>
        ${d ? `<span class="zender-chip mijn">${veilig(d.naam)}</span>` : ''}
      </li>`;
    })
    .join('')}</ul>`;
}

// --- Mijn lijst: Wil ik zien, Gezien en Ontdekken, met één zoekveld ---

const FILMS_TABS = { wil: 'Wil ik zien', gezien: 'Gezien' };
// De gekozen categorie (zoals Komedie); 'alle' = geen keuze. Geldt zolang de app open is.
let categorie = 'alle';
// Om de lijst opnieuw te tekenen als er op de achtergrond genres bij zijn gekomen.
let lijstOpnieuw = null;
// Gestopt staat bij Gezien, met een label: zo blijft de lijst rustig.
const LIJST_STATUSSEN = { wil: ['Wil ik zien'], gezien: ['Gezien', 'Gestopt'] };
let filmsTab = onthoud('filmsTab', 'wil', Object.keys(FILMS_TABS));
let filmsZoek = '';

function toonLijstTab(vak, welke, titels, naWijziging) {
  const opties = SORTEREN_PER_TAB[welke];
  vak.innerHTML = `
    <div class="sorteer-regel" id="sorteer-regel" role="group" aria-label="Sorteer"><span>Sorteer</span>${Object.entries(opties)
      .map(([k, v]) => `<button class="sorteer-keuze${k === sorteerPerTab[welke] ? ' actief' : ''}" data-sorteer="${k}" aria-pressed="${k === sorteerPerTab[welke]}">${v}</button>`)
      .join('')}</div>
    <div class="categorieen" id="categorieen" role="group" aria-label="Filter"></div>
    <ul class="lijst mijn-lijst" id="lijst"></ul>
  `;
  const kort = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' }).replace('.', '') : '');
  const teken = () => {
    const genres = bekendeGenres();
    const genresVan = (t) => genres[titelSleutel(t)];
    const opTabAlles = titels.filter((t) => LIJST_STATUSSEN[welke].includes(t.status));
    const opTab = filterTitels(opTabAlles, { soort });
    // Alleen categorieën die hier voorkomen; staat de gekozen er niet (meer) bij, dan weer alles.
    const telling = categorieTelling(opTab, genresVan);
    if (categorie !== 'alle' && !telling.some(([c]) => c === categorie)) categorie = 'alle';
    // Eén rij: Alles · Films · Series, en daarna de categorieën (te combineren met Films of Series).
    const chip = (attr, naam, actief, n = '') => `<button class="categorie${actief ? ' actief' : ''}" ${attr} aria-pressed="${actief}">${veilig(naam)}${n !== '' ? ` <span>${n}</span>` : ''}</button>`;
    document.getElementById('categorieen').innerHTML = [
      chip('data-alles', 'Alles', soort === 'alle' && categorie === 'alle'),
      chip('data-soort="film"', 'Films', soort === 'film'),
      chip('data-soort="serie"', 'Series', soort === 'serie'),
      ...(telling.length ? ['<span class="categorie-scheiding" aria-hidden="true"></span>'] : []),
      ...telling.map(([c, n]) => chip(`data-categorie="${veilig(c)}"`, c, c === categorie, n)),
    ].join('');
    const gekozen = categorie === 'alle' ? opTab : opTab.filter((t) => categorieenVan(genresVan(t) ?? []).includes(categorie));
    const zichtbaar = sorteerTitels(gekozen, sorteerPerTab[welke], { eigen: new Set(eigenDiensten()) });
    const onder = (t) => {
      // Het hoofdgenre: het eerste dat TMDB noemt (bij Slow Horses Misdaad, niet Drama).
      const ids = genresVan(t) ?? [];
      const genre = ids.map((g) => categorieenVan([g])[0]).find(Boolean);
      if (isAfgerond(t)) return [t.kijkdatum ? `${t.status === 'Gestopt' ? 'gestopt' : 'gezien'} ${kort(t.kijkdatum)}` : '', !t.kijkdatum && genre ? genre : ''].filter(Boolean).map(veilig).join(' · ');
      return genre ? veilig(genre) : '';
    };
    document.getElementById('lijst').innerHTML = zichtbaar.length
      ? zichtbaar.map((t) => titelRegel(t, '', { status: false, acties: true, onder: onder(t) })).join('')
      : `<li class="leeg">${
          categorie !== 'alle'
            ? `Geen ${veilig(categorie.toLowerCase())}${soort !== 'alle' ? ` (${SOORTEN[soort].toLowerCase()})` : ''} bij ${FILMS_TABS[welke]}.`
            : soort !== 'alle'
            ? `Geen ${SOORTEN[soort].toLowerCase()} bij ${FILMS_TABS[welke]}.`
            : welke === 'wil'
              ? 'Nog niets op Wil ik zien. Zoek hierboven een film of serie, of kijk bij Ontdek iets nieuws.'
              : 'Nog niets gezien. Tik bij Wil ik zien op het vinkje, of kies Al gezien als je iets toevoegt.'
        }</li>`;
  };
  teken();
  lijstOpnieuw = () => vak.isConnected && document.getElementById('categorieen') && teken();

  document.getElementById('categorieen').addEventListener('click', (e) => {
    const knop = e.target.closest('button');
    if (!knop) return;
    if ('alles' in knop.dataset) {
      soort = 'alle';
      categorie = 'alle';
    } else if (knop.dataset.soort) {
      // Nog een keer op Films of Series: weer allebei.
      soort = soort === knop.dataset.soort ? 'alle' : knop.dataset.soort;
    } else {
      // Nog een keer op de gekozen categorie: weer alle categorieën.
      categorie = knop.dataset.categorie === categorie ? 'alle' : knop.dataset.categorie;
    }
    bewaarKeuze('soort', soort);
    teken();
  });
  document.getElementById('sorteer-regel').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-sorteer]');
    if (!knop || knop.dataset.sorteer === sorteerPerTab[welke]) return;
    sorteerPerTab[welke] = knop.dataset.sorteer;
    bewaarKeuze(welke === 'wil' ? 'sorteerWil' : 'sorteerGezien', knop.dataset.sorteer);
    document.querySelectorAll('#sorteer-regel [data-sorteer]').forEach((b) => {
      b.classList.toggle('actief', b === knop);
      b.setAttribute('aria-pressed', String(b === knop));
    });
    teken();
  });

  // De knoppen in een regel: niet de titel openen, maar meteen doen.
  document.getElementById('lijst').addEventListener('click', async (e) => {
    const knop = e.target.closest('[data-actie]');
    if (!knop) return;
    e.preventDefault();
    const t = titels.find((x) => x.id === Number(knop.closest('.veeg').dataset.id));
    if (!t) return;
    if (knop.dataset.actie === 'ster') {
      const n = Number(knop.dataset.n);
      const sterren = t.sterren === n ? 0 : n; // nog een keer op dezelfde ster haalt het oordeel weg
      await titelBijwerken(t.id, { sterren });
      t.sterren = sterren;
      knop.parentElement.querySelectorAll('.lijst-ster').forEach((x) => x.classList.toggle('aan', Number(x.dataset.n) <= sterren));
      return;
    }
    if (knop.dataset.actie === 'gezien') {
      await zetOpGezien(t);
      naWijziging?.();
    }
  });

  maakVeegbaar(document.getElementById('lijst'), async (li) => {
    const id = Number(li.dataset.id);
    const kopie = (await haalTitel(id)) ?? titels.find((t) => t.id === id);
    if (!kopie) return;
    await titelVerwijderen(id);
    titels.splice(titels.findIndex((t) => t.id === id), 1);
    li.classList.add('weg');
    // Daarna de lijst én de tellers bijwerken (aantal op de tabbladen en in de kop).
    setTimeout(() => (naWijziging ? naWijziging() : teken()), 250);
    melding(`"${kopie.titel}" verwijderd`, {
      tekst: 'Ongedaan maken',
      actie: async () => {
        await titelTerugzetten(kopie);
        titels.push(kopie);
        // Staat Mijn lijst nog open, dan bijwerken (ook als je intussen van tabblad wisselde);
        // anders komt hij straks vanzelf.
        if (!vak.isConnected) return;
        naWijziging ? naWijziging() : teken();
      },
    });
  });
}

async function toonFilms() {
  const nr = schermNr;
  const titels = await alleTitels();
  if (nr !== schermNr) return;
  app.innerHTML = `
    ${schermKop('Films & series', '', '', { balk: true })}
    <form class="films-zoek" id="films-zoek-form" role="search">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input id="films-zoek" type="search" placeholder="Zoek een film of serie" autocomplete="off" enterkeyhint="search" value="${veilig(filmsZoek)}" aria-label="Zoek een film, serie of acteur" />
      <a class="opmaat-knop" href="#/opmaat" aria-label="Zoek op maat: beschrijf wat je zoekt"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></svg></a>
    </form>
    <a class="ontdek-link" id="ontdek-link" href="#/ontdekken">
      <span class="ontdek-icoon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></svg></span>
      <span class="ontdek-tekst"><strong>Ontdek iets nieuws</strong><span>Trending en tips voor jou</span></span>
      <span class="ontdek-posters" id="ontdek-posters" aria-hidden="true"></span>
      <span class="ontdek-pijl" aria-hidden="true">›</span>
    </a>
    <div class="blok-kop lijst-kop" id="lijst-kop"><h2 class="vak-kop">Mijn lijst</h2><span class="zacht" id="lijst-aantal">${aantalTekst(titels.length)}</span></div>
    <div class="segment tabs-lijn" id="films-tabs" role="tablist">${Object.entries(FILMS_TABS)
      .map(([k, naam]) => `<button role="tab" aria-selected="${k === filmsTab}" data-tab="${k}">${naam} <span class="tab-aantal" data-aantal="${k}">${titels.filter((t) => LIJST_STATUSSEN[k].includes(t.status)).length}</span></button>`)
      .join('')}</div>
    <div id="films-vak"></div>
  `;
  const veld = document.getElementById('films-zoek');
  const segment = document.getElementById('films-tabs');
  const vak = document.getElementById('films-vak');

  // Zoeken: eerst wat al op je lijst staat (meteen), daarna nieuwe titels en acteurs bij TMDB.
  const tekenZoek = () => {
    if (!document.getElementById('eigen-vondsten')) vak.innerHTML = '<div id="eigen-vondsten"></div><div id="resultaten"></div>';
    const genres = bekendeGenres();
    const eigen = sorteerTitels(filterTitels(titels, { zoek: filmsZoek, genresVan: (t) => genres[titelSleutel(t)] }), 'titel');
    document.getElementById('eigen-vondsten').innerHTML = eigen.length
      ? `<p class="label zoek-kop">In je lijst</p><ul class="lijst">${eigen.slice(0, 50).map((t) => titelRegel(t, filmsZoek)).join('')}</ul>`
      : leesSleutel()
        ? ''
        : `<p class="leeg">Niets gevonden in je lijst. Om ook nieuwe titels te zoeken, plak eerst je TMDB-sleutel in <a href="#/instellingen">Instellingen</a>.</p>`;
  };
  // Na 'Gezien' in de lijst: aantallen op de tabbladen bijwerken en de lijst opnieuw tekenen.
  const naWijziging = () => {
    for (const k of Object.keys(FILMS_TABS)) {
      document.querySelector(`[data-aantal="${k}"]`).textContent = titels.filter((t) => LIJST_STATUSSEN[k].includes(t.status)).length;
    }
    const aantal = document.getElementById('lijst-aantal');
    if (aantal) aantal.textContent = aantalTekst(titels.length);
    toonLijstTab(vak, filmsTab, titels, naWijziging);
  };
  const tekenVak = () => {
    const zoekt = Boolean(filmsZoek.trim());
    segment.hidden = zoekt;
    document.getElementById('lijst-kop').hidden = zoekt;
    document.getElementById('ontdek-link').hidden = zoekt;
    if (zoekt) tekenZoek();
    else toonLijstTab(vak, filmsTab, titels, naWijziging);
  };
  tekenVak();
  if (filmsZoek.trim() && leesSleutel()) {
    if (laatsteZoekterm === filmsZoek.trim()) toonResultaten();
    else zoek(filmsZoek);
  }
  if (leesSleutel()) {
    // Drie posters van wat deze week trending is op de Ontdek-kaart (één keer per dag opgehaald).
    vanVandaag('ontdek-voorproef-taal', async () => (await haalTrending('film')).filter((t) => t.poster).slice(0, 3).map((t) => t.poster))
      .then((posters) => {
        const plek = document.getElementById('ontdek-posters');
        if (plek && posters?.length) plek.innerHTML = posters.map((p) => `<img src="${posterUrl(p, 'w92')}" alt="" loading="lazy" />`).join('');
      })
      .catch(() => {});
    // Categorieën: ontbrekende genres op de achtergrond ophalen en daarna de lijst bijwerken.
    vulGenresAan(titels, haalGenres)
      .then((nieuw) => nieuw && nr === schermNr && !filmsZoek.trim() && lijstOpnieuw?.())
      .catch(() => {});
  }

  let wacht;
  // Zoeken terwijl je typt, met een korte pauze zodat niet elke letter een vraag aan TMDB wordt.
  veld.addEventListener('input', () => {
    const was = Boolean(filmsZoek.trim());
    filmsZoek = veld.value;
    clearTimeout(wacht);
    if (!filmsZoek.trim()) {
      laatsteZoekterm = '';
      zoekNr += 1;
      if (was) {
        schermNr += 1;
        tekenVak();
      }
      return;
    }
    tekenZoek();
    segment.hidden = true;
    document.getElementById('lijst-kop').hidden = true;
    document.getElementById('ontdek-link').hidden = true;
    if (leesSleutel()) wacht = setTimeout(() => zoek(filmsZoek), 400);
  });
  document.getElementById('films-zoek-form').addEventListener('submit', (e) => {
    e.preventDefault();
    clearTimeout(wacht);
    veld.blur(); // toetsenbord weg, zodat je de resultaten ziet
    if (filmsZoek.trim() && leesSleutel()) zoek(filmsZoek);
  });
  segment.addEventListener('click', (e) => {
    const knop = e.target.closest('[data-tab]');
    if (!knop || knop.dataset.tab === filmsTab) return;
    filmsTab = knop.dataset.tab;
    bewaarKeuze('filmsTab', filmsTab);
    segment.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === filmsTab)));
    tekenVak();
  });
}

// --- Zoek op maat: kiezen en beschrijven wat je zoekt ---

// Wat je koos en vond blijft staan zolang de app open is, zodat 'terug' je bij je uitkomsten brengt.
const opMaat = { keuzes: { soort: 'beide', voorWie: 'iedereen', sferen: [], periode: 'altijd', diensten: false }, tekst: '', zoals: null, uitkomst: null };

function keuzeRij(naam, opties, gekozen, meer = false) {
  return `<div class="keuzes klein" data-opmaat="${naam}"${meer ? ' data-meer' : ''}>${Object.entries(opties)
    .map(([k, v]) => `<button type="button" class="keuze${(meer ? gekozen.includes(k) : k === gekozen) ? ' actief' : ''}" data-k="${k}">${veilig(v)}</button>`)
    .join('')}</div>`;
}

// Waar je was in de uitkomsten, om na het bekijken van een titel daar terug te komen.
let opMaatScroll = 0;
function toonOpMaat({ terugNaarPlek = false } = {}) {
  const nr = schermNr;
  const k = opMaat.keuzes;
  const heeftDiensten = eigenDiensten().length > 0;
  app.innerHTML = `
    <header class="kop">${terugKnop('#/films', 'Mijn lijst')}</header>
    ${schermKop('Zoek op maat', 'Films en series')}
    ${leesSleutel() ? '' : '<p class="leeg">Hiervoor heeft de app je TMDB-sleutel nodig. <a href="#/instellingen">Sleutel instellen</a></p>'}
    <form class="opmaat" id="opmaat">
      <p class="label opmaat-label">Wat</p>${keuzeRij('soort', SOORT_KEUZES, k.soort)}
      <p class="label opmaat-label">Voor wie</p>${keuzeRij('voorWie', VOOR_WIE, k.voorWie)}
      <p class="label opmaat-label">Sfeer</p>${keuzeRij('sferen', Object.fromEntries(Object.entries(SFEREN).map(([x, v]) => [x, v.naam])), k.sferen, true)}
      <p class="label opmaat-label">Hoe nieuw</p>${keuzeRij('periode', PERIODES, k.periode)}
      <p class="label opmaat-label">Zoals</p>
      <div id="zoals-vak"></div>
      <p class="label opmaat-label">Omschrijving</p>
      <input class="opmaat-tekst" id="opmaat-tekst" type="text" autocomplete="off" enterkeyhint="search" value="${veilig(opMaat.tekst)}" placeholder="Bijv. kinderfilm, leuk om mee te kijken als ouders" />
      ${heeftDiensten ? `<label class="opmaat-diensten"><input type="checkbox" id="opmaat-diensten"${k.diensten ? ' checked' : ''} /> Alleen bij mijn diensten</label>` : ''}
      <button class="hoofdknop" type="submit">Zoek</button>
    </form>
    <div id="opmaat-uit"></div>`;

  const tekenZoals = () => {
    const vak = document.getElementById('zoals-vak');
    vak.innerHTML = opMaat.zoals
      ? `<button type="button" class="keuze actief zoals-gekozen" id="zoals-weg">${veilig(opMaat.zoals.titel)}${opMaat.zoals.jaar ? ` (${veilig(opMaat.zoals.jaar)})` : ''} ✕</button>`
      : `<input class="opmaat-tekst" id="zoals-zoek" type="text" autocomplete="off" placeholder="Een titel die je goed vond, bijv. Toy Story" /><div class="keuzes klein" id="zoals-voorstel"></div>`;
    document.getElementById('zoals-weg')?.addEventListener('click', () => {
      opMaat.zoals = null;
      tekenZoals();
    });
    const veld = document.getElementById('zoals-zoek');
    if (!veld) return;
    let wacht;
    let voorstel = [];
    veld.addEventListener('input', () => {
      clearTimeout(wacht);
      const term = veld.value.trim();
      if (term.length < 2 || !leesSleutel()) return (document.getElementById('zoals-voorstel').innerHTML = '');
      wacht = setTimeout(async () => {
        voorstel = (await zoekTitels(term).catch(() => ({ titels: [] }))).titels.slice(0, 4);
        const plek = document.getElementById('zoals-voorstel');
        if (plek) plek.innerHTML = voorstel.map((t, i) => `<button type="button" class="keuze" data-zoals="${i}">${veilig(t.titel)}${t.jaar ? ` (${veilig(t.jaar)})` : ''}</button>`).join('');
      }, 350);
    });
    document.getElementById('zoals-voorstel').addEventListener('click', (e) => {
      const knop = e.target.closest('[data-zoals]');
      if (!knop) return;
      opMaat.zoals = voorstel[Number(knop.dataset.zoals)];
      tekenZoals();
    });
  };
  tekenZoals();

  document.getElementById('opmaat').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-opmaat] [data-k]');
    if (!knop) return;
    const rij = knop.closest('[data-opmaat]');
    const naam = rij.dataset.opmaat;
    if ('meer' in rij.dataset) {
      const lijst = k[naam];
      k[naam] = lijst.includes(knop.dataset.k) ? lijst.filter((x) => x !== knop.dataset.k) : [...lijst, knop.dataset.k];
      knop.classList.toggle('actief');
    } else {
      k[naam] = knop.dataset.k;
      rij.querySelectorAll('.keuze').forEach((b) => b.classList.toggle('actief', b === knop));
    }
  });
  document.getElementById('opmaat').addEventListener('submit', async (e) => {
    e.preventDefault();
    document.activeElement?.blur();
    opMaat.tekst = document.getElementById('opmaat-tekst').value;
    k.diensten = Boolean(document.getElementById('opmaat-diensten')?.checked);
    await zoekOpMaat(nr);
  });
  if (opMaat.uitkomst) tekenOpMaatUit().then(() => terugNaarPlek && nr === schermNr && window.scrollTo(0, opMaatScroll));
}

// Houdt alleen titels over die met een van jouw abonnementen (of gratis bij een van jouw diensten)
// te zien zijn, volgens de Nederlandse streaminginformatie van TMDB. Telkens acht tegelijk, tot er
// genoeg zijn. Elke titel krijgt de naam van de dienst erbij.
async function alleenBijJou(titels, eigen, max, nogNodig = () => true) {
  const mijn = new Set(eigen);
  const uit = [];
  for (let i = 0; i < titels.length && uit.length < max && i < 96 && nogNodig(); i += 8) {
    const blok = await Promise.all(
      titels.slice(i, i + 8).map((t) => haalDiensten(t.soort, t.tmdbId).then((d) => ({ t, d }), () => ({ t, d: null })))
    );
    for (const { t, d } of blok) {
      const bij = [...(d?.abonnement ?? []), ...(d?.gratis ?? [])].filter((x) => mijn.has(x.id));
      if (bij.length) uit.push({ ...t, bijJou: [...new Set(bij.map((x) => x.naam))] });
    }
  }
  return uit.slice(0, max);
}

// Zoeken bij TMDB en wegen met je eigen oordeel.
async function zoekOpMaat(nr) {
  const uitVak = document.getElementById('opmaat-uit');
  if (!leesSleutel()) return;
  uitVak.innerHTML = '<p class="bezig">Zoeken…</p>';
  const vraag = maakVraag(opMaat.keuzes, opMaat.tekst);
  try {
    // 'zoals …' in de omschrijving: de eerste titel die TMDB daarbij vindt.
    const zoals = opMaat.zoals ?? (vraag.zoalsTekst ? (await zoekTitels(vraag.zoalsTekst)).titels[0] ?? null : null);
    const diensten = opMaat.keuzes.diensten ? eigenDiensten() : [];
    const onderwerpen = (await Promise.all(vraag.woorden.map((w) => zoekOnderwerp(w).catch(() => null)))).filter(Boolean);
    const grenzen = periodeGrenzen(vraag.periode);
    const vragen = [];
    for (const soort of vraag.soorten) {
      const film = soort === 'film';
      const genres = genresVoor(vraag, soort);
      const basis = {
        ...(diensten.length ? { ...dienstenParams(diensten), sort_by: 'popularity.desc' } : {}),
        ...(grenzen.vanaf ? { [film ? 'primary_release_date.gte' : 'first_air_date.gte']: grenzen.vanaf } : {}),
        ...(grenzen.tot ? { [film ? 'primary_release_date.lte' : 'first_air_date.lte']: grenzen.tot } : {}),
        ...(vraag.voorWie === 'kinderen'
          ? film
            ? { without_genres: '27,80,10752' }
            : { without_genres: '80,27,10768' }
          : vraag.voorWie === 'volwassenen' && !vraag.sferen.includes('animatie')
            ? { without_genres: '16,10751,10762' }
            : {}),
      };
      const kinderGenres = vraag.voorWie === 'kinderen' ? (film ? '16|10751' : '16|10751|10762') : '';
      const metGenres = genres.length ? genres.join('|') : kinderGenres;
      vragen.push(haalOpMaat(soort, { ...basis, ...(metGenres ? { with_genres: metGenres } : {}) }, 'genre'));
      if (onderwerpen.length) vragen.push(haalOpMaat(soort, { ...basis, with_keywords: onderwerpen.join('|'), 'vote_count.gte': 10 }, 'woord'));
    }
    if (zoals) vragen.push(haalLijktOp(zoals.soort, zoals.tmdbId));
    const kandidaten = (await Promise.all(vragen.map((v) => v.catch(() => [])))).flat();
    const titels = await alleTitels();
    const genres = bekendeGenres();
    const smaak = smaakUitOordeel(titels, (t) => genres[titelSleutel(t)]);
    const gewogen = weegUitkomsten(kandidaten, vraag, { opLijst: new Set(titels.map(titelSleutel)), smaak, zoals });
    // Alleen bij jouw diensten: het filter van TMDB is ruim (huren telt soms mee, en 'zoals …' wordt
    // niet gefilterd). Daarom per titel nakijken waar hij echt te zien is.
    const uit = diensten.length ? await alleenBijJou(gewogen, diensten, 24, () => nr === schermNr) : gewogen.slice(0, 24);
    if (nr !== schermNr) return;
    opMaat.uitkomst = { titels: uit, uitleg: begrepen(vraag, zoals) };
    tekenOpMaatUit();
    document.getElementById('opmaat-uit')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (fout) {
    if (nr !== schermNr) return;
    uitVak.innerHTML =
      fout instanceof SleutelFout
        ? '<p class="leeg">TMDB accepteert je sleutel niet. <a href="#/instellingen">Plak hem opnieuw</a>.</p>'
        : '<p class="leeg">Zoeken lukt nu niet. Heb je internet?</p>';
  }
}

async function tekenOpMaatUit() {
  const vak = document.getElementById('opmaat-uit');
  const { titels, uitleg } = opMaat.uitkomst;
  const opLijst = new Map((await alleTitels()).map((t) => [titelSleutel(t), t]));
  if (!vak) return;
  vak.innerHTML = `
    <p class="opmaat-begrepen"><b>Gezocht op</b> ${veilig(uitleg || 'alles')}</p>
    ${
      titels.length
        ? `${rasterHtml(titels, opLijst, (t) => veilig(t.reden || t.jaar || '') || '&nbsp;', (t) => t.bijJou?.[0])}${BRON}`
        : '<p class="leeg">Niets gevonden. Kies wat minder, of probeer andere woorden.</p>'
    }`;
  vak.querySelectorAll('.raster-titel').forEach((knop) =>
    knop.addEventListener('click', () => {
      const t = titels[Number(knop.dataset.i)];
      opMaatScroll = window.scrollY;
      toonBevestigen(t, opLijst.get(titelSleutel(t)), { naam: 'Zoek op maat', toon: () => toonOpMaat({ terugNaarPlek: true }) });
    })
  );
}

// --- Ontdekken: eigen scherm, bereikbaar vanuit Mijn lijst ---

function toonOntdekScherm({ terugNaarPlek = false } = {}) {
  app.innerHTML = `
    <header class="kop">${terugKnop('#/films', 'Mijn lijst')}</header>
    ${schermKop('Ontdekken', 'Iets nieuws om te kijken')}
    <div id="films-vak"></div>`;
  toonOntdekken({ terugNaarPlek });
}

const ONTDEK_SOORTEN = { film: 'Films', serie: 'Series' };
const ONTDEK_BRONNEN = { trending: 'Trending', diensten: 'Bij mijn diensten', tips: 'Tips voor mij' };
let ontdekSoort = onthoud('ontdekSoort', 'film', Object.keys(ONTDEK_SOORTEN));
let ontdekBron = onthoud('ontdekBron', 'trending', Object.keys(ONTDEK_BRONNEN));
// Wat al geladen is blijft bewaard, zodat 'terug' meteen werkt en je op dezelfde plek uitkomt.
const ontdekGeladen = new Map();
let ontdekScroll = 0;

function eigenDiensten() {
  const keuzes = leesKeuzes();
  return Object.keys(keuzes).filter((id) => keuzes[id] === 'abonnement').map(Number);
}

async function toonOntdekken({ terugNaarPlek = false } = {}) {
  const filmsVak = document.getElementById('films-vak');
  if (!filmsVak) return;
  if (!leesSleutel()) {
    filmsVak.innerHTML = '<p class="leeg">Om te ontdekken heeft de app je TMDB-sleutel nodig. <a href="#/instellingen">Sleutel instellen</a></p>';
    return;
  }
  const nr = schermNr;
  const eigen = eigenDiensten();
  const keuzeKnoppen = (id, opties, gekozen) =>
    `<div class="keuzes" id="${id}">${Object.entries(opties)
      .map(([k, naam]) => `<button class="keuze${k === gekozen ? ' actief' : ''}" data-k="${k}">${naam}</button>`)
      .join('')}</div>`;
  filmsVak.innerHTML = `
    <div class="ontdek-keuzes">
      ${keuzeKnoppen('ontdek-soort', ONTDEK_SOORTEN, ontdekSoort)}
      ${keuzeKnoppen('ontdek-bron', ONTDEK_BRONNEN, ontdekBron)}
    </div>
    <p class="zacht ontdek-uitleg">${
      ontdekBron === 'trending'
        ? `${ONTDEK_SOORTEN[ontdekSoort]} waar deze week veel over gepraat wordt.`
        : ontdekBron === 'diensten'
          ? `Populaire ${ONTDEK_SOORTEN[ontdekSoort].toLowerCase()} die je met je eigen abonnementen kunt kijken.`
          : `${ONTDEK_SOORTEN[ontdekSoort]} die lijken op wat je 4 of 5 sterren gaf. Wat al op je lijst staat, zie je hier niet.`
    }</p>
    <div id="ontdek-vak"></div>
  `;
  const kies = (id, zet) =>
    document.getElementById(id).addEventListener('click', (e) => {
      const knop = e.target.closest('[data-k]');
      if (!knop) return;
      zet(knop.dataset.k);
      schermNr += 1;
      toonOntdekken();
    });
  kies('ontdek-soort', (k) => bewaarKeuze('ontdekSoort', (ontdekSoort = k)));
  kies('ontdek-bron', (k) => bewaarKeuze('ontdekBron', (ontdekBron = k)));

  const vak = document.getElementById('ontdek-vak');
  if (ontdekBron === 'diensten' && !eigen.length) {
    vak.innerHTML = '<p class="leeg">Kies eerst in <a href="#/instellingen">Instellingen</a> bij Mijn diensten welke abonnementen je hebt.</p>';
    return;
  }

  const mijnTitels = await alleTitels();
  if (nr !== schermNr) return;
  const favorieten = ontdekBron === 'tips' ? kiesFavorieten(mijnTitels, ontdekSoort) : [];
  if (ontdekBron === 'tips' && !favorieten.length) {
    vak.innerHTML = `<p class="leeg">Geef eerst een ${ontdekSoort === 'film' ? 'film' : 'serie'} die je gezien hebt 4 of 5 sterren. Daarop baseert de app je tips.</p>`;
    return;
  }

  // Tips worden opnieuw berekend als je favorieten of je lijst veranderen.
  // ('nagekeken': sinds de controle per titel, zodat een eerder bewaarde, ongefilterde bladzijde niet meer telt.)
  const sleutel = `${ontdekSoort}|${ontdekBron}|${eigen.join(',')}|taal|${ontdekBron === 'diensten' ? 'nagekeken|' : ''}${
    ontdekBron === 'tips' ? `${favorieten.map((f) => `${f.tmdbId}:${f.sterren}`).join(',')}|${mijnTitels.length}` : ''
  }`;
  const laad = async (pagina) => {
    if (ontdekBron === 'trending') return haalTrending(ontdekSoort, pagina);
    // Het dienstenfilter van TMDB is ruim: per titel nakijken of hij echt bij jouw abonnementen staat.
    if (ontdekBron === 'diensten') return alleenBijJou(await haalOpDiensten(ontdekSoort, eigen, pagina), eigen, 99, () => nr === schermNr);
    // Lukt het bij één favoriet niet, dan tellen de andere gewoon mee.
    const per = await Promise.all(
      favorieten.map((favoriet) =>
        haalAanbevelingen(favoriet.soort, favoriet.tmdbId)
          .then((aanbevolen) => ({ favoriet, aanbevolen }))
          .catch((fout) => {
            if (fout instanceof SleutelFout) throw fout;
            return { favoriet, aanbevolen: [] };
          })
      )
    );
    return combineerTips(per, new Set(mijnTitels.map(titelSleutel)));
  };

  let stand = ontdekGeladen.get(sleutel);
  let eersteFout = null;
  // De eerste bladzijde blijft de hele dag bewaard, ook als je de app sluit.
  if (!stand) {
    // Mislukt het ophalen, dan meteen de melding, niet nog een keer 12 seconden wachten.
    const bewaard = await vanVandaag(`ontdek:${sleutel}`, () => laad(1).catch((f) => { eersteFout = f; throw f; }));
    if (nr !== schermNr) return;
    if (bewaard?.length) {
      stand = { titels: bewaard, pagina: 1 };
      ontdekGeladen.set(sleutel, stand);
    }
  }
  if (!stand) {
    vak.innerHTML = '<p class="bezig">Ophalen…</p>';
    try {
      if (eersteFout) throw eersteFout;
      stand = { titels: await laad(1), pagina: 1 };
      ontdekGeladen.set(sleutel, stand);
    } catch (fout) {
      if (nr !== schermNr) return;
      vak.innerHTML =
        fout instanceof SleutelFout
          ? '<p class="leeg">TMDB accepteert je sleutel niet. <a href="#/instellingen">Plak hem opnieuw</a>.</p>'
          : '<p class="leeg">Ophalen lukt nu niet. Heb je internet?</p>';
      return;
    }
  }
  if (nr !== schermNr) return;

  const opLijst = new Map((await alleTitels()).map((t) => [titelSleutel(t), t]));
  if (nr !== schermNr) return;

  const metMeer = ontdekBron !== 'tips' && stand.pagina < 5;
  const teken = () => {
    vak.innerHTML = stand.titels.length
      ? `${rasterHtml(stand.titels, opLijst, undefined, (t) => t.bijJou?.[0])}
         ${metMeer ? '<button class="tweede-knop" id="meer">Meer laden</button>' : ''}
         ${ontdekBron === 'diensten' ? JUSTWATCH : ''}${BRON}`
      : `<p class="leeg">${ontdekBron === 'tips' ? 'Nog geen tips gevonden. Geef meer titels 4 of 5 sterren.' : 'Niets gevonden.'}</p>`;
    vak.querySelectorAll('.raster-titel').forEach((knop) =>
      knop.addEventListener('click', () => {
        ontdekScroll = window.scrollY;
        const t = stand.titels[Number(knop.dataset.i)];
        toonBevestigen(t, opLijst.get(titelSleutel(t)), { naam: 'Ontdekken', toon: () => toonOntdekScherm({ terugNaarPlek: true }) });
      })
    );
    document.getElementById('meer')?.addEventListener('click', async (e) => {
      const knop = e.currentTarget;
      knop.disabled = true;
      knop.textContent = 'Ophalen…';
      try {
        const extra = await laad(stand.pagina + 1);
        const al = new Set(stand.titels.map(titelSleutel));
        stand.titels.push(...extra.filter((t) => !al.has(titelSleutel(t))));
        stand.pagina += 1;
        const plek = window.scrollY;
        teken();
        window.scrollTo(0, plek);
      } catch {
        knop.disabled = false;
        knop.textContent = 'Meer laden';
        melding('Ophalen lukt nu niet');
      }
    });
  };
  teken();
  if (terugNaarPlek) window.scrollTo(0, ontdekScroll);
}

// --- Waar kijken ---

function logoHtml(d) {
  const logo = veiligeUrl(posterUrl(d.logo, 'w92'));
  return logo ? `<img src="${logo}" alt="" loading="lazy" />` : '';
}

function dienstRij(naam, lijst) {
  if (!lijst?.length) return '';
  return `
    <div class="dienst-rij">
      <span class="dienst-soort">${naam}</span>
      <ul class="dienst-lijst">${lijst.map((d) => `<li class="dienst">${logoHtml(d)}${veilig(d.naam)}</li>`).join('')}</ul>
    </div>`;
}

// Je eigen abonnementen: groot, met een knop om meteen door te klikken.
function bijJouHtml(lijst, titel) {
  if (!lijst.length) return '';
  return `
    <div class="bij-jou">
      <span class="dienst-soort">Bij jou te zien</span>
      <ul class="dienst-lijst">${lijst
        .map((d) => {
          const link = veiligeUrl(doorklikLink(d, titel.titel));
          return link
            ? `<li><a class="dienst eigen" href="${link}" target="_blank" rel="noopener noreferrer">${logoHtml(d)}Kijk op ${veilig(d.naam)} ↗</a></li>`
            : `<li class="dienst eigen">${logoHtml(d)}${veilig(d.naam)}</li>`;
        })
        .join('')}</ul>
    </div>`;
}

// Diensten die je in Instellingen hebt verborgen, met naam: zo is duidelijk waarom ze hier ontbreken.
function verborgenHtml(d, alleenDaar) {
  const keuzes = leesKeuzes();
  const metPlus = verdeelDiensten(d, keuzes).bijJou.some((x) => /^NPO Plus/i.test(x.naam));
  const namen = [...new Map([...d.abonnement, ...d.gratis, ...d.huren, ...d.kopen].filter((x) => keuzeVan(keuzes, x.id) === 'verbergen' && !(metPlus && /^NPO Start/i.test(x.naam))).map((x) => [x.id, x.naam])).values()];
  if (!namen.length) return '';
  return `<p class="zacht klein verborgen-diensten">${alleenDaar ? 'Alleen te zien bij' : 'Ook bij'} ${veilig(namen.join(', '))}: ${namen.length === 1 ? 'die dienst heb' : 'die diensten heb'} je verborgen in <a href="#/instellingen">Instellingen</a>.</p>`;
}

// De bewaarde diensten van een titel; 'bezig' als er net nieuwe worden opgehaald.
function dienstenHtml(titel, bezig = false) {
  if (!titel.dienstenOp) return `<p class="zacht">${bezig ? 'Ophalen…' : 'Nog niet bekend. Open deze titel met internet om het op te halen.'}</p>`;
  const d = titel.diensten;
  const datum = `<p class="zacht bijgewerkt">Bijgewerkt op ${veilig(datumTekst(titel.dienstenOp))}${bezig ? ' · verversen…' : ''}</p>`;
  if (!d) return `<p>Op dit moment niet te zien in Nederland.</p>${datum}${JUSTWATCH}`;
  const link = veiligeUrl(d.link);
  const v = verdeelDiensten(d, leesKeuzes());
  const rest = v.abonnement.length || v.gratis.length || v.huren.length || v.kopen.length;
  return `
    ${bijJouHtml(v.bijJou, titel)}
    ${v.bijJou.length ? '' : `<p class="niet-bij-jou">${Object.values(leesKeuzes()).includes('abonnement') ? 'Niet bij jouw abonnementen.' : 'Kies in Instellingen welke abonnementen je hebt, dan zie je hier wat bij jou te zien is.'}</p>`}
    ${dienstRij('Abonnement', v.abonnement)}
    ${dienstRij('Gratis', v.gratis)}
    ${dienstRij('Huren', v.huren)}
    ${dienstRij('Kopen', v.kopen)}
    ${verborgenHtml(d, !rest && !v.bijJou.length)}
    ${datum}
    ${link ? `<a class="alle-opties" href="${link}" target="_blank" rel="noopener noreferrer">Alle opties en links ↗</a>` : ''}
    ${JUSTWATCH}`;
}

// Bij het openen van een titel worden de diensten één keer per dag ververst (die veranderen geregeld).
// Lukt dat niet, bijvoorbeeld zonder internet, dan blijft de laatst bekende informatie staan.
async function verversDiensten(titel, bewaar, nr) {
  const vak = () => (nr === schermNr ? document.getElementById('diensten') : null);
  if (!leesSleutel()) {
    if (vak()) vak().innerHTML = dienstenHtml(titel);
    return;
  }
  try {
    // Vandaag al opgehaald? Dan is dat vers genoeg.
    if (titel.dienstenOp !== vandaag()) await werkDienstenBij(titel, await haalDiensten(titel.soort, titel.tmdbId));
  } catch {
    // Geen verbinding of TMDB doet even niet mee: dan de bewaarde versie.
  }
  if (vak()) vak().innerHTML = dienstenHtml(titel);
}

// Kijkwijzer-leeftijd en genres onder de titel. Tik op een genre: alles uit dat genre in Mijn lijst.
const LEEFTIJD_UITLEG = { AL: 'Alle leeftijden' };
// Een waardering als 7,8 (Nederlandse komma, altijd één decimaal).
const cijfer = (n) => n.toFixed(1).replace('.', ',');
function titelInfoHtml(titel) {
  const genres = [...new Set((bekendeGenres()[titelSleutel(titel)] ?? []).map((g) => categorieenVan([g])[0]).filter(Boolean))];
  const l = titel.leeftijd;
  const leeftijd = l
    ? `<span class="leeftijd leeftijd-${veilig(l)}" title="Kijkwijzer: ${veilig(LEEFTIJD_UITLEG[l] ?? `${l} jaar en ouder`)}" aria-label="Kijkwijzer: ${veilig(LEEFTIJD_UITLEG[l] ?? `${l} jaar en ouder`)}">${veilig(l)}</span>`
    : '';
  const w = titel.waardering;
  const waardering = w
    ? `<span class="waardering" aria-label="Waardering van TMDB-gebruikers: ${cijfer(w.score)} van 10, ${w.stemmen} stemmen">★ ${cijfer(w.score)} <small>TMDB</small></span>`
    : '';
  if (!leeftijd && !waardering && !genres.length) return '';
  return `${leeftijd}${waardering}${genres.map((g) => `<button class="categorie" data-genre="${veilig(g)}">${veilig(g)}</button>`).join('')}`;
}

// --- Meer zoals dit: films of series die op deze titel lijken (aanbevelingen en 'vergelijkbaar' van TMDB) ---
const MAX_LIJKT_OP = 12;
const lijktOpGeladen = new Map(); // zolang de app open is, zodat terugkomen meteen gaat
let lijktOpScroll = 0;

function kiesLijktOp(kandidaten, titel, max = MAX_LIJKT_OP) {
  const gezien = new Set([titelSleutel(titel)]);
  return kandidaten.filter((t) => {
    const k = titelSleutel(t);
    if (gezien.has(k) || t.stemmen < 20) return false;
    gezien.add(k);
    return true;
  }).slice(0, max);
}

async function toonLijktOp(titel, nr, terugNaarPlek) {
  const vak = () => (nr === schermNr ? document.getElementById('lijkt-op') : null);
  if (!leesSleutel()) return;
  const sleutel = titelSleutel(titel);
  let lijst = lijktOpGeladen.get(sleutel);
  if (!lijst) {
    try {
      lijst = kiesLijktOp(await haalLijktOp(titel.soort, titel.tmdbId), titel);
      lijktOpGeladen.set(sleutel, lijst);
    } catch {
      return; // Geen verbinding: dan staat de rij er niet.
    }
  }
  const opLijst = new Map((await alleTitels()).map((t) => [titelSleutel(t), t]));
  if (!vak() || !lijst.length) return;
  // Het hoofdgenre: het eerste dat TMDB noemt.
  const onder = (t) =>
    [t.jaar, (t.genreIds ?? []).map((g) => categorieenVan([g])[0]).find(Boolean), t.score && t.stemmen >= 10 ? `★ ${cijfer(t.score)}` : '']
      .filter(Boolean).map(veilig).join(' · ') || '&nbsp;';
  vak().innerHTML = `<p class="label">Meer zoals dit</p>${rasterHtml(lijst, opLijst, onder)}`;
  vak().querySelectorAll('.raster-titel').forEach((knop) =>
    knop.addEventListener('click', () => {
      lijktOpScroll = window.scrollY;
      const t = lijst[Number(knop.dataset.i)];
      toonBevestigen(t, opLijst.get(titelSleutel(t)), { naam: titel.titel, toon: () => toonTitel(titel.id, { terugNaarPlek: true }) });
    })
  );
  if (terugNaarPlek) window.scrollTo(0, lijktOpScroll);
}

// --- Trailer en acteurs ---

function extraHtml(titel) {
  const trailer = titel.trailer ? veiligeUrl(`https://www.youtube.com/watch?v=${encodeURIComponent(titel.trailer)}`) : '';
  const acteurs = titel.acteurs ?? [];
  return `
    ${
      trailer
        ? `<div class="trailer" id="trailer">
             <button class="trailer-voorplaat" id="trailer-start" aria-label="Speel de trailer af">
               ${titel.achtergrond ? `<img src="${veiligeUrl(posterUrl(titel.achtergrond, 'w780'))}" alt="" loading="lazy" />` : ''}
               <span class="trailer-speel" aria-hidden="true"></span>
               <span class="trailer-tekst">Trailer</span>
             </button>
           </div>
           <a class="trailer-link" href="${trailer}" target="_blank" rel="noopener noreferrer">Open in YouTube ↗</a>`
        : ''
    }
    ${
      acteurs.length
        ? `<p class="label">Acteurs</p>
           <ul class="acteurs">${acteurs
             .map((a) => {
               const foto = veiligeUrl(posterUrl(a.foto, 'w185'));
               return `<li><a class="acteur" href="#/acteur/${a.id}">
                 ${foto ? `<img src="${foto}" alt="" loading="lazy" />` : `<span class="acteur-leeg" aria-hidden="true">${veilig(a.naam.slice(0, 1))}</span>`}
                 <strong>${veilig(a.naam)}</strong>
                 ${a.rol ? `<span>${veilig(a.rol)}</span>` : ''}
               </a></li>`;
             })
             .join('')}</ul>`
        : ''
    }`;
}

// De trailer speelt in de pagina, via de privacyvriendelijke variant van YouTube (zonder
// volgcookies). Pas na je tik maakt de app contact met YouTube. Blokkeert de maker afspelen
// buiten YouTube, dan staat er een foutmelding in beeld en is er de link 'Open in YouTube'.
function speelTrailer(key) {
  const vak = document.getElementById('trailer');
  if (!vak || !/^[\w-]{6,20}$/.test(key)) return;
  const src = `https://www.youtube-nocookie.com/embed/${key}?autoplay=1&playsinline=1&rel=0&hl=nl&cc_lang_pref=nl`;
  vak.classList.add('speelt');
  vak.innerHTML = `<iframe src="${src}" title="Trailer" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
}

// Trailer en acteurs veranderen zelden: ophalen als ze er nog niet zijn, en verder eens per maand.
const EXTRA_VERVERS_DAGEN = 30;

async function verversExtra(titel, bewaar, nr) {
  if (!leesSleutel()) return;
  // Titels van vóór de voorplaat (zonder 'achtergrond') worden één keer extra bijgewerkt.
  // Series van vóór stap 15 (zonder seizoenen) ook.
  // Zonder acteurs (bijvoorbeeld omdat TMDB ze eerder even niet gaf) opnieuw proberen, hooguit één keer per dag.
  // Titels van vóór de leeftijd en waardering (zonder 'waardering') ook één keer.
  const compleet = 'achtergrond' in titel && 'waardering' in titel && (titel.soort !== 'serie' || 'seizoenen' in titel) && (titel.acteurs?.length || titel.extraOp === vandaag());
  if (titel.extraOp && compleet && dagenSinds(new Date(titel.extraOp)) < EXTRA_VERVERS_DAGEN) return;
  try {
    // De genres staan apart (niet bij je titels en niet in de backup), net als in Mijn lijst.
    const { genreIds, ...extra } = await haalTrailerEnActeurs(titel.soort, titel.tmdbId);
    onthoudGenres(titelSleutel(titel), genreIds);
    await bewaar({ ...extra, extraOp: vandaag() });
  } catch {
    return; // Geen verbinding: dan de volgende keer.
  }
  if (nr !== schermNr) return;
  document.getElementById('extra').innerHTML = extraHtml(titel);
  const info = document.getElementById('titel-info');
  if (info) info.innerHTML = titelInfoHtml(titel);
  toonTitel.tekenVoortgang?.();
}

// --- Sport ---

// --- Beeld bij sport ---

// Het clubembleem uit het voetbalschema (football-data), of de eerste letter als dat er niet is.
function embleem(p, klasse = 'embleem') {
  const url = veiligeUrl(p.logo);
  return url ? `<img class="${klasse}" src="${url}" alt="" loading="lazy" />` : `<span class="${klasse} embleem-leeg" aria-hidden="true">${veilig(p.naam.slice(0, 1))}</span>`;
}

// Grote kaart voor één wedstrijd, in de stijl van Vanavond op de NPO: beide emblemen groot in beeld.
// Liveblog van de NOS van vandaag (alleen de link, opgehaald door GitHub uit de sportpagina's van de NOS).
// Bijgewerkt in het laatste halfuur: met een rood puntje 'live'.
let liveblogs = {};
function liveblogHtml(sport) {
  const b = sport && liveblogs[sport];
  if (!b || !/^https:\/\/nos\.nl\/liveblog\//.test(b.link)) return '';
  const dag = (t) => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
  if (dag(b.begin) !== vandaag() && dag(b.laatst) !== vandaag()) return '';
  const live = Date.now() - Date.parse(b.laatst) < 30 * 60000;
  return `<a class="liveblog-link${live ? ' is-nu' : ''}" href="${veiligeUrl(b.link)}" target="_blank" rel="noopener noreferrer">${live ? '<span class="live-label">Live</span>' : ''}Liveblog bij de NOS ›</a>`;
}

// --- Sportnieuws: koppen van NOS Sport (elk uur klaargezet door GitHub, scripts/nieuws.mjs) ---
// Volgens de voorwaarden van de NOS alleen de kop, letterlijk, met duidelijke bronvermelding en een
// link naar het hele bericht bij de NOS.
let nieuwsGeladen = null; // { op, data }: hooguit 10 minuten bewaard, nieuws moet vers zijn
async function haalNieuws() {
  if (nieuwsGeladen && Date.now() - nieuwsGeladen.op < 10 * 60000) return nieuwsGeladen.data;
  const antwoord = await fetch(`${import.meta.env.BASE_URL}nieuws.json`, { cache: 'no-cache' });
  if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
  const data = await antwoord.json();
  nieuwsGeladen = { op: Date.now(), data };
  liveblogs = data.liveblogs ?? {};
  return data;
}

// De WK-stand van de Formule 1 zoals al bewaard (zonder op te halen).
function f1StandBewaard() {
  try {
    return JSON.parse(localStorage.getItem('uur:f1-stand-v3') || 'null')?.data ?? null;
  } catch {
    return null;
  }
}

// --- Sportverhalen: in eigen woorden samengevat, met bronnen; twee keer per dag geschreven door een
// geplande taak in de andere Kijkwijzer (/kijkwijzer/verhalen.json; algemeen, voor iedereen hetzelfde). Te lezen in de app, anders dan de koppen hierboven.
let verhalenGeladen = null;
async function haalVerhalen() {
  if (verhalenGeladen && Date.now() - verhalenGeladen.op < 10 * 60000) return verhalenGeladen.data;
  const antwoord = await fetch('/kijkwijzer/verhalen.json', { cache: 'no-cache' });
  if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
  const data = await antwoord.json();
  verhalenGeladen = { op: Date.now(), data };
  return data;
}

// Wat je volgt, als sporten en namen (clubs, landen, coureurs en sporters).
async function watIkVolg() {
  const keuzes = leesVoetbalKeuzes();
  const schema = keuzes.clubs.length ? await haalVoetbalSchema().catch(() => null) : null;
  const ploegen = new Map((schema?.wedstrijden ?? []).flatMap((w) => [w.thuis, w.uit]).map((p) => [p.id, p]));
  const clubs = keuzes.clubs.map((id) => ploegen.get(id)).filter(Boolean).flatMap((p) => clubNamen(p));
  const landen = keuzes.landen.map((c) => (c === 'NL' ? 'Oranje' : VOLG_LANDEN[c]?.naam));
  const codes = leesCoureurs();
  const coureurs = (f1StandBewaard()?.tabel ?? []).filter((r) => codes.includes(r.code)).flatMap((r) => [r.naam, r.kort.replace(/^\S+\.\s/, '')]);
  const sporters = Object.keys(SPORTERS).flatMap((k) => gevolgdeSporters(k).map((p) => p.naam));
  const fiets = leesFietsKeuzes();
  const sporten = [
    keuzes.clubs.length || keuzes.alles.length || keuzes.landen.length ? 'voetbal' : '',
    f1Volgen() ? 'f1' : '', leesMotorKeuzes().length ? 'motorsport' : '',
    fiets.includes('weg') || fiets.includes('mtb') ? 'wielrennen' : '', fiets.includes('veld') ? 'veldrijden' : '',
    schaatsenVolgen() ? 'schaatsen' : '', ...Object.keys(ANDERE_SPORTEN).filter(volgSport),
  ].filter(Boolean);
  return { sporten, namen: [...clubs, ...landen, ...coureurs, ...sporters].filter(Boolean) };
}

const verhaalDatum = (v) => {
  const dag = v.datum === vandaag() ? 'Vandaag' : new Date(`${v.datum}T12:00:00Z`).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Amsterdam' });
  return v.tijd ? `${dag} ${v.tijd}` : dag;
};
// Een verhaal in een lijst: foto, sport en tijd, de kop en in rood 'Lees'. De bronnen staan op de verhaalpagina.
// groot: de eerste op Vandaag, met de foto breed bovenaan. intro: alleen in het overzicht Alle verhalen.
function verhaalRegel(v, { groot = false, intro = false } = {}) {
  return `<li><a class="verhaal-regel sport-${veilig(v.sport)}${groot ? ' is-groot' : ''}" href="#/verhaal/${encodeURIComponent(v.id)}">
    <span class="verhaal-foto" data-verhaal-foto="${veilig(v.id)}" aria-hidden="true"><span>${veilig(SPORT_NAAM[v.sport] ?? 'Sport')}</span></span>
    <span class="verhaal-wat">
      <span class="verhaal-meta"><b>${veilig(SPORT_NAAM[v.sport] ?? 'Sport')}</b> · ${veilig(verhaalDatum(v))}</span>
      <strong>${veilig(v.titel)}</strong>
      ${intro && v.intro ? `<span class="verhaal-intro">${veilig(v.intro)}</span>` : ''}
      <span class="verhaal-lees">Lees ›</span>
    </span>
  </a></li>`;
}

// Een vrije foto (Wikimedia Commons) bij een verhaal: van wie het over gaat, of anders het stadion van de club.
// Eerst de sporters en trainers (een persoon heeft minstens twee woorden en is geen club of ploeg), daarna de rest.
const CLUBWOORD = /\b(FC|AFC|AS|AC|SC|SV|CF|BV|United|City|Racing|Team|Club|Real|Sporting|Olympique|Inter|Bayern|Borussia|CMA|CGM|Visma|Lidl|Ineos|Jumbo|Alpecin|Soudal|UAE|Red Bull|Aston Martin|Oranje)\b/i;
const isPersoon = (n) => String(n).trim().split(/\s+/).length >= 2 && !CLUBWOORD.test(n) && !clubInKop(n);
const fotoNamen = (v) => {
  const namen = (v.namen ?? []).slice(0, 8);
  return [...namen.filter(isPersoon).slice(0, 4), ...namen.filter((n) => !isPersoon(n)).slice(0, 2)];
};
function kiesVerhaalFoto(v, fotos, groot = true) {
  const namen = fotoNamen(v);
  const metFoto = (n) => fotos?.[n]?.foto;
  const vanWiki = (n, persoon) => ({ url: groot ? groteFoto(fotos[n].foto) : fotos[n].foto, maker: fotos[n].maker, licentie: fotos[n].licentie, wat: n, persoon });
  // 1. Een speler, coureur of trainer. 2. Het stadion van de club. 3. Wat er verder op Wikipedia staat.
  const persoon = namen.filter(isPersoon).find(metFoto);
  if (persoon) return vanWiki(persoon, true);
  const club = namen.map((n) => clubInKop(n)).find(Boolean) ?? clubInKop(v.titel);
  if (club?.foto) return { url: club.foto, maker: club.maker, licentie: club.licentie, wat: club.plek, persoon: false };
  const ander = namen.find(metFoto);
  return ander ? vanWiki(ander, false) : null;
}

// Zet de foto's in een lijst verhalen (één vraag aan Wikipedia voor alle namen samen).
async function vulVerhaalFotos(vak, verhalen) {
  await laadSportFotos().catch(() => null); // voor de clubs (wie geen persoon is)
  const namen = [...new Set(verhalen.flatMap(fotoNamen))].slice(0, 50);
  const [fotos] = await Promise.all([namen.length ? haalCoureurFotos(namen).catch(() => ({})) : {}, laadSportFotos().catch(() => null)]);
  for (const v of verhalen) {
    const plek = vak.querySelector(`[data-verhaal-foto="${CSS.escape(v.id)}"]`);
    if (!plek) continue;
    const f = kiesVerhaalFoto(v, fotos, plek.closest('.is-groot') !== null);
    const url = f && veiligeUrl(f.url);
    if (!url) continue;
    plek.innerHTML = `<img src="${url}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="${f.persoon ? 'is-persoon' : ''}" title="${veilig(`Foto: ${f.wat} · ${f.maker} · ${f.licentie} (Wikimedia Commons)`)}" />`;
    plek.classList.add('met-foto');
  }
}

async function verhalenHtml() {
  const data = await haalVerhalen();
  const lijst = verhalenVoorJou(data.verhalen, await watIkVolg(), 3);
  verhalenHtml.laatste = lijst;
  return lijst.length ? `<ol class="verhalen op-vandaag">${lijst.map((v) => verhaalRegel(v)).join('')}</ol>` : '';
}

// Laatste koppen op Vandaag: drie verse koppen (hooguit acht uur oud) van NOS Sport,
// letterlijk met bron, tijd en link (NOS-voorwaarden artikel 7). Twee over wat jij volgt, en het nieuwste van de NOS.
async function laatsteKoppenHtml() {
  const data = await haalNieuws();
  const grens = new Date(Date.now() - 8 * 3600000).toISOString();
  const vers = (data?.items ?? []).filter((x) => x.titel && x.link && x.tijd >= grens);
  if (!vers.length) return '';
  const keuzes = leesVoetbalKeuzes();
  const schema = keuzes.clubs.length ? await haalVoetbalSchema().catch(() => null) : null;
  const ploegen = new Map((schema?.wedstrijden ?? []).flatMap((w) => [w.thuis, w.uit]).map((p) => [p.id, p]));
  const clubs = keuzes.clubs.map((id) => ploegen.get(id)).filter(Boolean);
  const voorJou = nieuwsVoorJou(vers, { clubs, alles: keuzes.alles, f1: f1Volgen(), }, 2);
  const gezien = new Set(voorJou.map((x) => x.link));
  const lijst = [...voorJou, ...vers.filter((x) => !x.bron && !gezien.has(x.link))].slice(0, 3).sort((a, b) => b.tijd.localeCompare(a.tijd));
  const tijd = (x) => new Date(x.tijd).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' });
  return `<h3 class="label sport-label laatste-label">Laatste koppen</h3>
    <ul class="laatste-koppen">${lijst
      .map((x) => `<li><a href="${veiligeUrl(x.link)}" target="_blank" rel="noopener noreferrer"><span class="kop-meta"><b>${veilig(x.bron ?? 'NOS')}</b> · ${veilig(tijd(x))}</span>${veilig(x.titel)}</a></li>`)
      .join('')}</ul>`;
}

// Alle verhalen: eerst wat bij jou past, daarna de rest, per dag.
async function toonVerhalen({ plek = null } = {}) {
  const nr = schermNr;
  app.innerHTML = `
    <header class="kop">${terugKnop('#/', 'Vandaag')}</header>
    ${schermKop('Sportnieuws', 'Lees in de app')}
    <p class="zacht verhalen-uitleg">Twee keer per dag, 's ochtends en 's avonds laat, vat Kijkwijzer het belangrijkste sportnieuws in eigen woorden samen. Bij elk verhaal staan de bronnen, met een link naar het hele bericht.</p>
    <div id="verhalen-lijst"><p class="leeg">Laden…</p></div>`;
  let data;
  try {
    data = await haalVerhalen();
  } catch {
    data = null;
  }
  if (nr !== schermNr) return;
  const vak = document.getElementById('verhalen-lijst');
  const alle = (data?.verhalen ?? []).filter((v) => v?.id && v.titel && v.artikel?.length && vers(v, new Date(), 8));
  if (!alle.length) {
    vak.innerHTML = '<p class="leeg">Er staan nog geen verhalen klaar. Kijk vanavond of morgenochtend nog eens.</p>';
    return;
  }
  const volg = await watIkVolg();
  const voorJou = volg.sporten.length || volg.namen.length ? verhalenVoorJou(alle, volg, 6).filter((v) => v.score > 0) : [];
  const ids = new Set(voorJou.map((v) => v.id));
  const rest = alle.filter((v) => !ids.has(v.id)).sort((a, b) => `${b.datum}${b.tijd ?? ''}`.localeCompare(`${a.datum}${a.tijd ?? ''}`));
  if (nr !== schermNr) return;
  vak.innerHTML = `
    ${voorJou.length ? `<h3 class="nieuws-sub"><span>Voor jou</span><small>Over jouw clubs, sporters en sporten</small></h3><ol class="verhalen">${voorJou.map((v) => verhaalRegel(v, { intro: true })).join('')}</ol>` : ''}
    ${rest.length ? `<h3 class="nieuws-sub"><span>${voorJou.length ? 'Ander sportnieuws' : 'Alle verhalen'}</span><small>Het nieuwste eerst</small></h3><ol class="verhalen">${rest.map((v) => verhaalRegel(v, { intro: true })).join('')}</ol>` : ''}`;
  if (plek != null) window.scrollTo(0, plek);
  vulVerhaalFotos(vak, [...voorJou, ...rest]);
}

// De uitslag van één F1-sessie (vanuit Vandaag), met dezelfde opmaak als onderaan Formule 1 bij Sport.
async function toonF1Uitslag(jaar, ronde, soort) {
  const nr = schermNr;
  const kop = `<header class="kop">${terugKnop('#/', 'Vandaag')}</header>`;
  app.innerHTML = `${kop}<p class="leeg">Uitslag ophalen…</p>`;
  const u = await haalF1SessieUitslag(jaar, ronde, soort).catch(() => null);
  if (nr !== schermNr) return;
  if (!u) {
    app.innerHTML = `${kop}${schermKop(soort, 'Formule 1')}<p class="leeg">De uitslag staat er nog niet. Die komt meestal een paar uur na afloop binnen; probeer het straks nog eens.</p>`;
    return;
  }
  app.innerHTML = `${kop}${schermKop(soort, `Formule 1 · ronde ${u.ronde}`, u.race)}<div id="f1-uitslag">${uitslagHtml(u)}</div>`;
  const fotos = await haalCoureurFotos(u.coureurs.slice(0, 3).map((c) => c.wiki)).catch(() => ({}));
  const vak = document.getElementById('f1-uitslag');
  if (Object.keys(fotos).length && nr === schermNr && vak) vak.innerHTML = uitslagHtml(u, fotos);
}

// Eén verhaal, te lezen in de app, met de bronnen eronder.
async function toonVerhaal(id) {
  const nr = schermNr;
  app.innerHTML = `<header class="kop">${terugKnop('#/verhalen', 'Sportnieuws')}</header><p class="leeg">Laden…</p>`;
  let v;
  try {
    v = (await haalVerhalen()).verhalen?.find((x) => x?.id === id);
  } catch {
    v = null;
  }
  if (nr !== schermNr) return;
  if (!v || !v.artikel?.length) {
    app.innerHTML = `<header class="kop">${terugKnop('#/verhalen', 'Sportnieuws')}</header><p class="leeg">Dit verhaal staat er niet meer. Oudere verhalen worden na een paar dagen opgeruimd.</p>`;
    return;
  }
  const woorden = v.artikel.join(' ').split(/\s+/).length;
  const bronnen = (v.bronnen ?? []).filter((b) => veiligeUrl(b.url)?.startsWith('https://'));
  app.innerHTML = `
    <header class="kop">${terugKnop('#/verhalen', 'Sportnieuws')}</header>
    <article class="verhaal sport-${veilig(v.sport)}">
      <div class="verhaal-beeld" id="verhaal-beeld"><span>${veilig(SPORT_NAAM[v.sport] ?? 'Sport')}</span></div>
      <p class="verhaal-meta"><b>${veilig(SPORT_NAAM[v.sport] ?? 'Sport')}</b> · ${veilig(verhaalDatum(v))} · ${Math.max(1, Math.round(woorden / 200))} min lezen</p>
      <h1>${veilig(v.titel)}</h1>
      ${v.intro ? `<p class="verhaal-lead">${veilig(v.intro)}</p>` : ''}
      ${v.artikel.map((a) => `<p>${veilig(a)}</p>`).join('')}
      <section class="verhaal-bronnen">
        <h2>Bronnen</h2>
        <p class="zacht">Kijkwijzer vatte dit samen uit deze berichten. Lees daar het hele verhaal.</p>
        <ul>${bronnen.map((b) => `<li><a href="${veiligeUrl(b.url)}" target="_blank" rel="noopener noreferrer">${veilig(b.naam || new URL(b.url).hostname)} ↗</a></li>`).join('')}</ul>
      </section>
      <p class="bron" id="verhaal-fotobron"></p>
    </article>`;
  // Een vrije foto (Wikimedia Commons) van wie het verhaal over gaat (liefst een speler), of het stadion van de club.
  await laadSportFotos().catch(() => null);
  const namen = fotoNamen(v);
  const fotos = namen.length ? await haalCoureurFotos(namen).catch(() => ({})) : {};
  if (nr !== schermNr) return;
  const f = kiesVerhaalFoto(v, fotos);
  if (!f || !veiligeUrl(f.url)) return;
  document.getElementById('verhaal-beeld').innerHTML = `<img src="${veiligeUrl(f.url)}" alt="" decoding="async" referrerpolicy="no-referrer" class="${f.persoon ? 'is-persoon' : ''}" />`;
  document.getElementById('verhaal-fotobron').textContent = `Foto: ${f.wat} · ${f.maker} · ${f.licentie} (Wikimedia Commons)`;
}

// Een club uit fotos.json die in de kop genoemd wordt (korte of volledige naam, als los woord).
function clubInKop(titel) {
  const kaal = (n) => String(n ?? '').replace(/\b(FC|AFC|SC|SV|AC|CF|CFC|BV|NV|1\.)\b/g, '').replace(/\s+/g, ' ').trim();
  const woord = (n) => n.length >= 3 && new RegExp(`(^|[^\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u').test(titel);
  return Object.values(sportFotos?.clubs ?? {}).find((c) => c.foto && [c.naam, kaal(c.vol), kaal(c.naam)].some((n) => n && woord(n))) ?? null;
}

// --- Live standen (aan/uit in Instellingen bij Sport) ---
const liveAan = () => onthoud('liveStanden', 'aan', ['aan', 'uit']) === 'aan';
const liveWedstrijden = new Map(); // id → wedstrijd, voor de plekken die nu op het scherm staan

// Een (nog lege) plek voor de stand; de stand zelf vult werkLiveBij() in.
function liveVak(w) {
  if (!liveAan() || !bronVoor(w) || !vanVandaagNog(w)) return '';
  liveWedstrijden.set(String(w.id), w);
  return `<span class="live-stand" data-live="${veilig(w.id)}" hidden></span>`;
}

const liveCache = new Map(); // bron|liga|dag → { op, standen }
// 'vers': er is een wedstrijd bezig, dan hooguit 50 seconden oud; anders is wat er is goed genoeg.
async function haalStanden({ bron, liga }, dag, vers, wedstrijden = []) {
  const sleutel = `${bron}|${liga}|${dag}`;
  const bewaard = liveCache.get(sleutel);
  if (bewaard && (!vers || Date.now() - bewaard.op < 50000)) return bewaard.standen;
  if (bron === 'tsdb') {
    const standen = await haalTsdbStanden(liga, wedstrijden, bewaard?.standen ?? []);
    liveCache.set(sleutel, { op: Date.now(), standen });
    return standen;
  }
  const adres = bron === 'oldb' ? `https://api.openligadb.de/getmatchdata/${liga}` : `https://site.api.espn.com/apis/site/v2/sports/soccer/${liga}/scoreboard?dates=${dag.replaceAll('-', '')}`;
  const antwoord = await fetch(adres);
  if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
  const data = await antwoord.json();
  const standen = bron === 'oldb' ? uitOpenLigaDB(data) : uitEspn(data);
  liveCache.set(sleutel, { op: Date.now(), standen });
  return standen;
}

// TheSportsDB: het live-overzicht van alle voetbal (gratis), gefilterd op de competitie. Een wedstrijd die
// begonnen is maar daar niet (meer) in staat, zoeken we los op, voor de eindstand; is die al bekend, dan niet opnieuw.
async function haalTsdbStanden(liga, wedstrijden, eerder) {
  const antwoord = await fetch('https://www.thesportsdb.com/api/v1/json/123/livescore.php?s=Soccer');
  if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
  const data = await antwoord.json();
  const standen = uitTsdb((data.livescore ?? []).filter((e) => String(e.idLeague) === String(liga)));
  for (const w of wedstrijden) {
    if (!String(w.id).startsWith('tsdb-') || standen.some((s) => s.id === String(w.id))) continue;
    if (Date.now() < new Date(w.start).getTime()) continue;
    const klaar = eerder.find((s) => s.id === String(w.id) && s.toestand === 'klaar');
    if (klaar) { standen.push(klaar); continue; }
    try {
      const los = await fetch(`https://www.thesportsdb.com/api/v1/json/123/lookupevent.php?id=${encodeURIComponent(String(w.id).slice(5))}`);
      if (los.ok) standen.push(...uitTsdb((await los.json()).events));
    } catch {
      // Geen stand voor deze wedstrijd; de rest gewoon wel.
    }
  }
  return standen;
}

// Vult de standen in bij de wedstrijden die nu op het scherm staan. Vraagt alleen iets op als een
// wedstrijd bezig is (of net klaar), en per competitie maar één keer.
let liveBezig = false;
// Het scorebord: twee grote cijfers. Verandert een cijfer sinds de vorige keer (een doelpunt),
// dan rolt het door zoals op een klapbord.
function zetScorebord(el, thuis, uit) {
  const oud = el.dataset.score?.split('-');
  const nieuw = [String(thuis), String(uit)];
  if (oud && oud[0] === nieuw[0] && oud[1] === nieuw[1]) return;
  el.dataset.score = nieuw.join('-');
  el.classList.add('scorebord');
  el.setAttribute('aria-label', `Stand ${nieuw.join(' – ')}`);
  const cijfer = (n, i) => `<span class="cijfer${oud && oud[i] !== n ? ' klap' : ''}" aria-hidden="true">${veilig(n)}</span>`;
  el.innerHTML = `${cijfer(nieuw[0], 0)}<span class="streep" aria-hidden="true">–</span>${cijfer(nieuw[1], 1)}`;
}
async function werkLiveBij() {
  if (liveBezig || !liveAan() || document.visibilityState !== 'visible') return;
  const plekken = [...document.querySelectorAll('[data-live]')];
  const wedstrijden = [...new Set(plekken.map((p) => liveWedstrijden.get(p.dataset.live)).filter(Boolean))];
  if (!wedstrijden.some((w) => vanVandaagNog(w))) return;
  liveBezig = true;
  try {
    const groepen = new Map();
    for (const w of wedstrijden.filter((x) => vanVandaagNog(x))) {
      const b = bronVoor(w);
      const sleutel = `${b.bron}|${b.liga}|${w.start.slice(0, 10)}`;
      if (!groepen.has(sleutel)) groepen.set(sleutel, { b, dag: w.start.slice(0, 10), wedstrijden: [] });
      groepen.get(sleutel).wedstrijden.push(w);
    }
    for (const g of groepen.values()) {
      let standen;
      try {
        standen = await haalStanden(g.b, g.dag, g.wedstrijden.some((w) => inLiveVenster(w)), g.wedstrijden);
      } catch {
        // De vaste bron lukt nu niet: dan de reserve, en anders geen stand (de rest gewoon wel).
        if (!g.b.reserve) continue;
        try {
          standen = await haalStanden(g.b.reserve, g.dag, g.wedstrijden.some((w) => inLiveVenster(w)));
        } catch {
          continue;
        }
      }
      for (const w of g.wedstrijden) {
        const s = vindStand(w, standen);
        const t = standTekst(s);
        for (const p of document.querySelectorAll(`[data-live="${CSS.escape(String(w.id))}"]`)) {
          p.hidden = !t;
          if (!t) continue;
          p.classList.toggle('is-live', t.live);
          p.innerHTML = p.closest('.tegel')
            ? `<b>${veilig(t.tekst.split(' · ')[0].replace('-', ' – '))}</b><small>${t.live ? `Live${t.tekst.includes(' · ') ? ` · ${veilig(t.tekst.split(' · ')[1])}` : ''}` : 'Eindstand'}</small>`
            : t.live ? `<span class="live-label">Live</span> ${veilig(t.tekst)}` : `Eindstand ${veilig(t.tekst)}`;
          // Tribune: de hele regel of kaart krijgt het rode live-balkje, en op een wedstrijdkaart
          // staat de stand groot tussen de clubs.
          const kaart = p.closest('.sportkaart, .agenda-regel, .wedstrijd');
          kaart?.classList.toggle('is-live', t.live);
          const tegen = kaart?.querySelector('.sportkaart-tegen');
          if (tegen) zetScorebord(tegen, s.doelThuis, s.doelUit);
        }
      }
    }
  } finally {
    liveBezig = false;
  }
}
// Na elk nieuw scherm, elke minuut zolang de app in beeld is, en als hij terug in beeld komt.
let liveTimer;
new MutationObserver(() => {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(werkLiveBij, 400);
}).observe(document.getElementById('app'), { childList: true, subtree: true });
setInterval(werkLiveBij, 60000);
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && werkLiveBij());

// Vrije foto's van stadions en circuits (fotos.json, 's nachts klaargezet door GitHub uit Wikimedia
// Commons). Met klein de plek, de maker en de licentie, want dat vraagt de licentie. Geen foto: de tekening.
let sportFotos = null;
function laadSportFotos() {
  if (sportFotos) return Promise.resolve(sportFotos);
  return haalKlaargezet('fotos').then((d) => (sportFotos = d ?? {}), () => (sportFotos = {}));
}
const stadionVan = (w) => sportFotos?.clubs?.[w?.thuis?.id]?.foto ? sportFotos.clubs[w.thuis.id] : null;
const circuitVan = (id) => (id && sportFotos?.circuits?.[id]?.foto ? sportFotos.circuits[id] : null);
function sportFoto(f) {
  if (!f) return '';
  const bron = [f.plek, f.maker, f.licentie].filter(Boolean).join(' · ');
  return `<img class="sportfoto" src="${veiligeUrl(f.foto)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="fotobron">📷 ${veilig(bron)}</span>`;
}


// Typen met het toetsenbord van de iPhone: de balk onderin even weg. Safari laat een vaste balk na het
// sluiten van het toetsenbord soms midden in beeld hangen; door hem te verbergen en daarna opnieuw te
// tonen (en de pagina een duwtje te geven) staat hij weer onderaan.
const isTypveld = (el) => el?.matches?.('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), textarea, select');
document.addEventListener('focusin', (e) => {
  if (isTypveld(e.target)) document.body.classList.add('typt');
});
document.addEventListener('focusout', (e) => {
  if (!isTypveld(e.target)) return;
  setTimeout(() => {
    if (isTypveld(document.activeElement)) return; // naar het volgende veld: blijf weg
    document.body.classList.remove('typt');
    window.scrollTo(window.scrollX, window.scrollY);
    zetBalkRecht();
  }, 250);
});

// Vangnet: de iPhone zet de zwevende balk soms halverwege het scherm (Safari denkt dan dat het scherm
// korter is, bijvoorbeeld na het toetsenbord). Na elk scherm, bij terugkomen in de app en bij draaien
// meten we waar hij staat; hangt hij duidelijk te hoog, dan schuift hij terug naar onderen.
function zetBalkRecht() {
  const balk = document.querySelector('.balk');
  if (!balk || document.body.classList.contains('typt')) return;
  balk.style.removeProperty('translate');
  const r = balk.getBoundingClientRect();
  if (!r.height) return;
  const normaal = parseFloat(getComputedStyle(balk).bottom) || 10; // afstand tot de onderkant (veilige rand + 10)
  const vv = window.visualViewport;
  const kort = Math.min(screen.width, screen.height);
  const lang = Math.max(screen.width, screen.height);
  const schermHoogte = window.innerWidth <= kort + 1 ? lang : kort;
  // Waar de onderkant echt is: het zichtbare deel volgens Safari, of anders (als dat ook niet klopt) het scherm zelf.
  const onder = Math.max(vv ? vv.offsetTop + vv.height : 0, window.innerHeight, navigator.standalone || matchMedia('(display-mode: standalone)').matches ? schermHoogte : 0);
  const teHoog = onder - normaal - r.bottom;
  if (teHoog > onder * 0.2) balk.style.translate = `0 ${Math.round(teHoog)}px`;
}
for (const gebeurtenis of ['resize', 'orientationchange', 'pageshow', 'hashchange']) window.addEventListener(gebeurtenis, () => requestAnimationFrame(zetBalkRecht));
window.visualViewport?.addEventListener('resize', () => requestAnimationFrame(zetBalkRecht));
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && setTimeout(zetBalkRecht, 300));
setTimeout(zetBalkRecht, 1500);
// Een staande foto van een persoon: het vak wordt wat hoger en de foto wordt op het hoofd en de
// schouders gesneden, zodat het gezicht helemaal in beeld is (geen vage randen).
document.addEventListener('load', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || !img.classList.contains('is-persoon')) return;
  const vak = img.parentElement;
  if (!vak?.matches('.verhaal-beeld, .is-groot .verhaal-foto')) return;
  if (img.naturalHeight > img.naturalWidth * 0.95) vak.classList.add('staand');
}, true);
// Laadt een foto niet (offline, of weg bij Wikimedia), dan de kaart zonder foto.
document.addEventListener('error', (e) => {
  if (e.target?.parentElement?.classList?.contains('verhaal-foto')) {
    // Foto bij een verhaal niet te laden: dan het vlak in de kleur van de sport.
    e.target.parentElement.classList.remove('met-foto');
    e.target.remove();
    return;
  }
  if (e.target?.parentElement?.classList?.contains('f1-logo')) {
    // Fotootje van het F1-logo niet te laden: dan de rode tegel met F1.
    e.target.parentElement.classList.add('zonder-foto');
    e.target.remove();
    return;
  }
  if (e.target?.classList?.contains('autofoto')) {
    // Auto niet te laden: de foto en het bronregeltje weg; de kaart blijft donker met de finishvlag.
    e.target.parentElement?.querySelector('.fotobron')?.remove();
    e.target.remove();
    return;
  }
  if (!e.target?.classList?.contains('sportfoto')) return;
  const kaart = e.target.parentElement;
  kaart?.querySelector('.fotobron')?.remove();
  kaart?.classList.remove('met-foto');
  e.target.remove();
}, true);

function wedstrijdKaart(w, zenders, mijn, label) {
  const z = eenZender(zenders, mijn);
  const wanneer = [dagNaam(nlDagVan(w), vandaag()), aftrap(w.start), z ? z.kanaal || z.naam : ''].filter(Boolean).join(' · ');
  return `
    <div class="sportkaart voetbalkaart${stadionVan(w) ? ' met-foto' : ''}">
      ${sportFoto(stadionVan(w))}
      <div class="sportkaart-beeld">${embleem(w.thuis, 'embleem-groot')}<span class="sportkaart-tegen">–</span>${embleem(w.uit, 'embleem-groot')}</div>
      <div class="kijktip-tekst">
        <span class="kijktip-label">${veilig(label)}</span>
        <strong>${veilig(w.thuis.naam)} – ${veilig(w.uit.naam)}</strong>
        ${liveVak(w)}
        <span>${veilig(wanneer)}</span>
      </div>
    </div>`;
}

// De eerstvolgende wedstrijd van een van je clubs (nog niet afgelopen).
function volgendeVanMijnClub(wedstrijden, keuzes, nu = new Date()) {
  return (
    wedstrijden
      .filter((w) => w.status !== 'FINISHED' && new Date(w.start).getTime() + 2 * 3600000 > nu.getTime())
      .filter((w) => keuzes.clubs.includes(w.thuis.id) || keuzes.clubs.includes(w.uit.id))
      .sort((a, b) => a.start.localeCompare(b.start))[0] ?? null
  );
}

// Label met de zender. Tik erop en je ziet in de gids van die zender op welk kanaal het komt.
function zenderChip(z, mijn, kort = false) {
  const tekst = `${veilig(z.kanaal || z.naam)}${z.zeker ? '' : kort ? '?' : ' (onder voorbehoud)'}`;
  const klasse = `zender-chip${mijn.includes(z.naam) ? ' mijn' : ''}`;
  const gids = ZENDER_GIDS[z.naam];
  return gids
    ? `<a class="${klasse} met-gids" href="${veiligeUrl(gids)}" target="_blank" rel="noopener noreferrer" aria-label="${veilig(z.naam)}: bekijk in de gids op welk kanaal">${tekst} ›</a>`
    : `<span class="${klasse}">${tekst}</span>`;
}

// Racen: eigen tekening (geen logo's van de raceklassen): schuine strepen in de kleur van de klasse
// en een rood-witte curbstone, met groot de afkorting. Gebruikt op de grote kaart, bij de
// eerstvolgende race in Sport, en klein als tegel in de week en bij het sportnieuws.
const RACE_MERK = { f1: 'F1', motogp: 'MotoGP', dtm: 'DTM', gtwc: 'GT', wec: 'WEC' };
const RACE_TEKENING = `<svg class="race-tekening" viewBox="0 0 400 190" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
  <path d="M262 0 H318 L196 190 H140 Z" class="streep" />
  <path d="M328 0 H338 L216 190 H206 Z" fill="#f3f1ec" />
  <path d="M350 0 H380 L258 190 H228 Z" class="streep" opacity="0.55" />
  <path d="M-10 172 C110 132 250 206 410 128" stroke="#e10600" stroke-width="12" fill="none" />
  <path d="M-10 172 C110 132 250 206 410 128" stroke="#f3f1ec" stroke-width="12" stroke-dasharray="18 18" fill="none" />
</svg>`;
// Het F1-logo is een fotootje van de auto van Max Verstappen (vrije foto, Wikimedia Commons);
// is die foto er (nog) niet, dan de rode tegel met F1.
function f1Logo(klasse) {
  const titel = AUTO_WIKI.red_bull;
  const f = bewaardeFoto(titel);
  const foto = f && veiligeUrl(f.foto);
  if (!foto) return '';
  return `<span class="${klasse} f1-logo" aria-hidden="true" title="${veilig(['Foto: ' + titel, f.maker, f.licentie].filter(Boolean).join(' · '))}"><img src="${foto}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><b>F1</b></span>`;
}
const raceTegel = (serie, klasse) =>
  (serie === 'f1' && f1Logo(klasse)) || `<span class="${klasse} livery livery-${veilig(serie)}" aria-hidden="true"><b>${veilig(RACE_MERK[serie] ?? '')}</b></span>`;

// Getekende bergen (eigen tekening, geen foto) als achtergrond voor de koerskaart.
const BERGEN = `<svg class="sportkaart-tekening" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path d="M0 150 L70 70 L110 110 L170 30 L230 105 L270 75 L330 130 L400 60 L400 190 L0 190 Z" fill="#2a2d34" />
  <path d="M0 175 L60 120 L120 160 L190 95 L250 150 L320 110 L400 160 L400 190 L0 190 Z" fill="#1d1f24" />
  <path d="M150 52 L170 30 L190 54 L180 50 L170 60 L160 50 Z" fill="#f3f1ec" opacity="0.8" />
  <path d="M0 186 C80 170 140 182 210 172 S330 160 400 176" stroke="#ff4d3d" stroke-width="3" fill="none" stroke-dasharray="10 8" />
</svg>`;

// Getekende ijsbaan (eigen tekening) als achtergrond voor de schaatskaart.
const IJSBAAN = `<svg class="sportkaart-tekening" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <rect x="30" y="70" width="340" height="150" rx="75" fill="none" stroke="#3a4a5c" stroke-width="22" />
  <rect x="30" y="70" width="340" height="150" rx="75" fill="none" stroke="#dfe9f3" stroke-width="2" opacity="0.5" />
  <rect x="52" y="92" width="296" height="106" rx="53" fill="none" stroke="#dfe9f3" stroke-width="2" opacity="0.35" />
  <path d="M150 70 L150 92 M250 198 L250 220" stroke="#ff4d3d" stroke-width="4" />
</svg>`;

// Getekende achtergronden (eigen tekeningen) voor tennis, darten en vechtsport.
const TENNISBAAN = `<svg class="sportkaart-tekening" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path d="M90 60 L310 60 L380 190 L20 190 Z" fill="#1f4a6b" />
  <path d="M90 60 L310 60 L380 190 L20 190 Z M118 60 L52 190 M282 60 L348 190 M104 100 L296 100 M200 100 L200 150 M68 150 L332 150" fill="none" stroke="#e8eef3" stroke-width="2.5" opacity="0.7" />
  <path d="M60 128 L340 128" stroke="#f3f1ec" stroke-width="4" opacity="0.9" />
  <circle cx="300" cy="84" r="9" fill="#d7f04a" />
</svg>`;
const DARTBORD = `<svg class="sportkaart-tekening" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <circle cx="300" cy="105" r="88" fill="#1a1a1a" stroke="#3a3a3a" stroke-width="6" />
  <circle cx="300" cy="105" r="70" fill="none" stroke="#2f7d46" stroke-width="10" stroke-dasharray="22 22" />
  <circle cx="300" cy="105" r="70" fill="none" stroke="#c8321f" stroke-width="10" stroke-dasharray="22 22" stroke-dashoffset="22" />
  <circle cx="300" cy="105" r="42" fill="none" stroke="#c8321f" stroke-width="7" stroke-dasharray="13 13" />
  <circle cx="300" cy="105" r="12" fill="#2f7d46" /><circle cx="300" cy="105" r="5" fill="#c8321f" />
  <path d="M190 60 L292 101" stroke="#f3f1ec" stroke-width="4" stroke-linecap="round" /><path d="M182 55 L196 50 L194 66 Z" fill="#ff4d3d" />
</svg>`;
const RING = `<svg class="sportkaart-tekening" viewBox="0 0 400 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path d="M40 190 L80 70 L320 70 L360 190 Z" fill="#26282e" />
  <path d="M30 120 L370 120 M45 95 L355 95 M60 70 L340 70" stroke="#ff4d3d" stroke-width="4" opacity="0.85" />
  <path d="M80 60 L80 190 M320 60 L320 190" stroke="#f3f1ec" stroke-width="8" stroke-linecap="round" />
</svg>`;
const VECHT_TEKEN = { kick: '🦵', mma: '🤼', boks: '🥊' };
const SPORT_TEKENING = { schaats: [IJSBAAN, 'ijskaart'], tennis: [TENNISBAAN, 'tenniskaart'], darts: [DARTBORD, 'dartkaart'], vecht: [RING, 'vechtkaart'] };

// Een kalender (fietsen of schaatsen): de eerstvolgende als grote kaart, daaronder de volgende zes;
// de rest achter 'Hele kalender', zodat de pagina kort blijft.
const KALENDER_KORT = 6;
function kalenderHtml(kal, mijn, { tekening = BERGEN, kaartKlasse = 'koerskaart', label = 'Eerstvolgende', pauze = '' } = {}) {
  const komend = komendeKoersen(kal.koersen, vandaag());
  if (!komend.length) return '<p class="leeg">De kalender voor het volgende seizoen volgt.</p>';
  // Begint het pas over meer dan een maand: zeggen dat het seizoen nog moet beginnen.
  const dagenTot = (Date.parse(`${komend[0].van}T12:00:00Z`) - Date.parse(`${vandaag()}T12:00:00Z`)) / 86400000;
  const regel = (k, i, lijst) => {
    const kijk = mijn.length ? kanIkKijken(k, mijn) : '';
    // Dezelfde serie als de regel ervoor (of de grote kaart): niet nog eens noemen.
    const vorige = i === 0 ? komend[0] : lijst[i - 1];
    // Zelfde serie, andere ronde: alleen 'Ronde 4'.
    const serie = (x) => x.soort.split(' · ')[0];
    const soort = vorige.soort === k.soort ? '' : serie(vorige) === serie(k) ? k.soort.split(' · ').slice(1).join(' · ') : k.soort;
    return `
      <li class="koers koers-${kijk || 'onbekend'}">
        <div class="koers-kop">
          <span class="koers-datum">${veilig(koersDatum(k))}</span>
          ${soort ? `<span class="koers-soort">${veilig(soort)}</span>` : ''}
        </div>
        <strong>${veilig(k.naam)}</strong>
        <div class="koers-zenders">${k.zenders
          .map((z) => zenderChip(z, mijn, true))
          .join('')}</div>
        ${k.noot ? `<span class="zacht koers-noot">${veilig(k.noot)}</span>` : ''}
      </li>`;
  };
  const [eerst] = komend;
  return `
    ${dagenTot > 31 && pauze ? `<p class="zacht sport-uitleg">${veilig(pauze)}</p>` : ''}
    <div class="sportkaart ${kaartKlasse}">
      ${tekening}
      <div class="kijktip-tekst">
        <span class="kijktip-label">${veilig(label)} · ${veilig(eerst.soort)}</span>
        <strong>${veilig(eerst.naam)}</strong>
        <span>${veilig(koersDatum(eerst))} · ${veilig(eerst.zenders.map((z) => z.naam + (z.zeker ? '' : '?')).join(', '))}</span>
        ${eerst.noot ? `<span class="kaart-noot">${veilig(eerst.noot)}</span>` : ''}
      </div>
    </div>
    <ul class="koersen">${komend.slice(1, KALENDER_KORT + 1).map(regel).join('')}</ul>
    ${komend.length > KALENDER_KORT + 1 ? `<details class="kalender-meer"><summary class="stil-link">Hele kalender (nog ${komend.length - KALENDER_KORT - 1}) ›</summary><ul class="koersen">${komend.slice(KALENDER_KORT + 1).map((k, i) => regel(k, i + KALENDER_KORT, komend.slice(1))).join('')}</ul></details>` : ''}
    <p class="bron">Bron: ${veilig(kal.bron ?? `UCI WorldTour-kalender ${kal.seizoen}`)}</p>`;
}

const FIETS_PAUZE = {
  weg: `Het wegseizoen zit erop. Dit is de kalender voor ${WIELRENNEN.seizoen}.`,
  veld: 'Het veldritseizoen moet nog beginnen.',
  mtb: `Het MTB-seizoen begint in het voorjaar. Dit is de kalender voor ${MOUNTAINBIKE.seizoen}.`,
};

// Welk fietsonderdeel open staat: je laatste keuze, anders het onderdeel met de eerstvolgende wedstrijd.
function kiesFietsDeel(gevolgd) {
  const bewaard = onthoud('fietsDeel', '', gevolgd);
  if (bewaard) return bewaard;
  const eerst = (d) => komendeKoersen(FIETS_KALENDERS[d].koersen, vandaag())[0]?.van ?? '9999';
  return [...gevolgd].sort((a, b) => eerst(a).localeCompare(eerst(b)))[0];
}

// Vechtsport: bovenaan Alles en per onderdeel een knop (als je er meer dan één volgt), daaronder de kalender.
function vechtsportHtml(mijn, vecht) {
  const gevolgd = leesVechtKeuzes();
  if (!gevolgd.length) return '<p class="leeg">Je volgt geen vechtsport. Kies in <a href="#/instellingen">Instellingen</a> kickboksen, MMA of boksen.</p>';
  const opties = gevolgd.length > 1 ? ['alles', ...gevolgd] : gevolgd;
  const open = onthoud('vechtDeel', opties[0], opties);
  const kal = (delen) => kalenderHtml(vechtKalender(vecht, delen), mijn, { tekening: RING, kaartKlasse: 'vechtkaart' });
  const naam = (d) => (d === 'alles' ? 'Alles' : VECHT_DELEN[d]);
  return `
    ${opties.length > 1 ? `<div class="keuzes klein fiets-delen vecht-delen">${opties.map((d) => `<button class="keuze${d === open ? ' actief' : ''}" data-vecht="${d}">${naam(d)}</button>`).join('')}</div>` : ''}
    ${opties.map((d) => `<div data-vecht-vak="${d}"${d === open ? '' : ' hidden'}>${kal(d === 'alles' ? gevolgd : [d])}</div>`).join('')}`;
}

function fietsenHtml(mijn) {
  const gevolgd = leesFietsKeuzes();
  if (!gevolgd.length) return '<p class="leeg">Je volgt geen fietssport. Kies in <a href="#/instellingen">Instellingen</a> Weg, Veld of MTB.</p>';
  const open = kiesFietsDeel(gevolgd);
  return `
    ${gevolgd.length > 1 ? `<div class="keuzes klein fiets-delen" id="fiets-delen">${gevolgd.map((d) => `<button class="keuze${d === open ? ' actief' : ''}" data-deel="${d}">${FIETS_DELEN[d]}</button>`).join('')}</div>` : ''}
    ${gevolgd.map((d) => `<div class="fiets-deel" data-deel-vak="${d}"${d === open ? '' : ' hidden'}>${kalenderHtml(FIETS_KALENDERS[d], mijn, { label: 'Eerstvolgende', pauze: FIETS_PAUZE[d] })}</div>`).join('')}`;
}

// Een bestand dat GitHub elke ochtend klaarzet; één keer per dag opgehaald en daarna bewaard.
function haalKlaargezet(naam) {
  return vanVandaag(naam, async () => {
    const antwoord = await fetch(`${import.meta.env.BASE_URL}${naam}.json`, { cache: 'no-cache' });
    return antwoord.ok ? antwoord.json() : null;
  }, new Date(), { versie: HUIDIG_SCRIPT ?? '' });
}

// Het schema van football-data, aangevuld met andere wedstrijden van je clubs (beker, Europa League).
// Dezelfde wedstrijd uit twee bronnen: hetzelfde nummer, of dezelfde aftrap waarbij zowel de
// thuisploeg als de uitploeg overeenkomen ('Ajax' en 'Ajax Amsterdam', 'FC Midtjylland' en 'Midtjylland').
const naamKaal = (n) => (n ?? '').toLowerCase().replace(/\b(fc|afc|sc|sv|ac|cf)\b/g, '').replace(/\s+/g, ' ').trim();
function lijktOp(x, y) {
  const [a, b] = [naamKaal(x), naamKaal(y)];
  return Boolean(a && b) && (a === b || a.includes(b) || b.includes(a) || a.split(' ')[0] === b.split(' ')[0]);
}
function zelfdeWedstrijd(a, b) {
  if (a.id === b.id) return true;
  return a.start.slice(0, 16) === b.start.slice(0, 16) && lijktOp(a.thuis.naam, b.thuis.naam) && lijktOp(a.uit.naam, b.uit.naam);
}

async function haalVoetbal() {
  const schema = await haalKlaargezet('voetbal');
  if (!schema) return null;
  const alleExtra = leesExtra()?.wedstrijden ?? [];
  // Staat een wedstrijd van je club ook in het hele schema (Europa League, Conference League),
  // dan de versie van je club houden: die is als 'Jouw club' gemarkeerd.
  const basis = schema.wedstrijden.filter((w) => !alleExtra.some((x) => zelfdeWedstrijd(w, x)));
  const extra = alleExtra.filter((w) => !alBekend(w, basis));
  return extra.length || basis.length !== schema.wedstrijden.length
    ? { ...schema, wedstrijden: [...basis, ...extra].sort((a, b) => a.start.localeCompare(b.start)) }
    : schema;
}

// Alleen het schema van football-data (voor het kiezen van clubs per competitie).
function haalVoetbalSchema() {
  return haalKlaargezet('voetbal');
}

const EXTRA = 'extraWedstrijden';
function leesExtra() {
  try {
    return JSON.parse(localStorage.getItem(EXTRA) || 'null');
  } catch {
    return null;
  }
}

// Eén keer per dag (op de achtergrond) de eerstvolgende wedstrijd van elk van je clubs bij
// TheSportsDB opvragen, voor wat football-data gratis niet heeft, zoals de beker.
let extraBezig = false;
async function werkExtraWedstrijdenBij() {
  if (!sportOpVandaag()) return;
  const keuzes = leesVoetbalKeuzes();
  const sleutel = `${dagSleutel()}|${keuzes.clubs.join(',')}`;
  if (extraBezig || !keuzes.clubs.length || leesExtra()?.sleutel === sleutel) return;
  extraBezig = true;
  try {
    await extraOphalen(keuzes, sleutel);
  } finally {
    extraBezig = false;
  }
}

async function extraOphalen(keuzes, sleutel) {
  const schema = await haalVoetbalSchema();
  if (!schema) return;
  const ploegen = new Map(schema.wedstrijden.flatMap((w) => [w.thuis, w.uit]).filter((p) => p.id).map((p) => [p.id, p]));
  const clubs = keuzes.clubs.map((id) => ploegen.get(id)).filter(Boolean);
  let koppelingen = {};
  let veranderd = false;
  try {
    koppelingen = JSON.parse(localStorage.getItem('clubKoppelingen') || '{}');
  } catch {
    koppelingen = {};
  }
  const uit = await haalExtraWedstrijden(clubs, koppelingen);
  try {
    localStorage.setItem('clubKoppelingen', JSON.stringify(uit.koppelingen));
    veranderd = JSON.stringify(leesExtra()?.wedstrijden ?? []) !== JSON.stringify(uit.wedstrijden);
    // Niet helemaal gelukt (bijvoorbeeld te veel vragen tegelijk): de volgende keer opnieuw proberen.
    localStorage.setItem(EXTRA, JSON.stringify({ sleutel: uit.compleet ? sleutel : '', wedstrijden: uit.wedstrijden, op: new Date().toISOString(), gelukt: uit.gelukt, clubs: clubs.length }));
  } catch {
    return;
  }
  // Alleen als er echt iets nieuws is, en zonder naar boven te springen: dit kan pas na een minuut
  // klaar zijn, als je allang aan het scrollen bent.
  if (!veranderd) return;
  const plek = window.scrollY;
  if (document.getElementById('sport-vandaag')) {
    schermNr += 1;
    toonVandaag({ plek });
  } else if (document.getElementById('voetbal') || document.getElementById('week')) {
    await route();
    window.scrollTo(0, plek);
  }
}

// --- Standen: voetbal (football-data, 's nachts klaargezet in standen.json) en het F1-kampioenschap ---
const STAND_CODES = ['DED', 'CL', 'PL', 'BL1', 'PD', 'SA'];
// Logo's van de competities bij football-data (de Eredivisie heet daar 'ED').
const COMPETITIE_LOGO = { DED: 'ED', CL: 'CL', PL: 'PL', BL1: 'BL1', PD: 'PD', SA: 'SA' };

// Kleuren per competitie voor de kaarten op Vandaag.
const STAND_KLEUR = {
  DED: ['#ff7a1a', '#a8360c'], CL: ['#1d3fa0', '#0b1e5b'], PL: ['#8a2bb5', '#3d0b5c'], BL1: ['#d3172e', '#5a0410'],
  PD: ['#ff5a4e', '#8a1d1d'], SA: ['#1a64d6', '#0a1f4d'], f1: ['#e10600', '#2a0606'], KNVB: ['#c99a1e', '#4d3502'],
};

// De bekerpagina: de lopende ronde, eerst wat nog komt, dan de uitslagen.
async function toonBeker(code) {
  const nr = schermNr;
  app.innerHTML = `
    <header class="kop">${terugKnop('#/sport', 'Sport')}</header>
    ${schermKop('Beker', COMPETITIES[code].naam)}
    <div id="stand"><p class="bezig">Ophalen…</p></div>`;
  const schema = await haalVoetbal();
  if (nr !== schermNr) return;
  const b = schema?.bekers?.[code];
  const vak = document.getElementById('stand');
  if (!b?.duels?.length) {
    vak.innerHTML = '<p class="leeg">Er is nu geen bekerronde bekend. Zodra de volgende ronde is ingepland, staat hij hier.</p>';
    return;
  }
  const namen = mijnClubNamen(schema, leesVoetbalKeuzes());
  const komt = b.duels.filter((d) => !d.klaar);
  const klaar = b.duels.filter((d) => d.klaar).reverse();
  const zenders = COMPETITIES[code].zenders.map((z) => z.naam).join(', ');
  vak.innerHTML = `
    <div class="beker-kop" style="--van:${STAND_KLEUR[code][0]};--tot:${STAND_KLEUR[code][1]}">
      <span class="beker-trofee" aria-hidden="true">🏆</span>
      <span><strong>${veilig(rondeNaam(b.ronde))}</strong><small>Seizoen ${veilig(b.seizoen)} · ${komt.length ? `nog ${komt.length} ${komt.length === 1 ? 'duel' : 'duels'}` : 'ronde gespeeld'}${zenders ? ` · ${veilig(zenders)}` : ''}</small></span>
    </div>
    ${komt.length ? `<p class="label sport-label">Nog te spelen</p><ul class="beker-lijst">${komt.map((d) => bekerDuelHtml(d, namen)).join('')}</ul>` : ''}
    ${klaar.length ? `<p class="label sport-label">Uitslagen</p><ul class="beker-lijst">${klaar.map((d) => bekerDuelHtml(d, namen)).join('')}</ul>` : ''}
    <p class="bron">Bron: TheSportsDB · bijgewerkt ${veilig(new Date(schema.op).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' }))}</p>`;
}

// --- Bekers: geen stand, wel de lopende ronde met uitslagen (voetbal.json › bekers, 's nachts klaargezet) ---
const BEKER_RONDE = { 64: '1/32 finale', 32: '1/16 finale', 16: 'Achtste finale', 8: 'Kwartfinale', 4: 'Halve finale', 2: 'Finale' };
const rondeNaam = (r) => BEKER_RONDE[r] ?? `Ronde ${r}`;
// Je clubs als namen (de beker komt van TheSportsDB, met andere nummers dan football-data).
function mijnClubNamen(schema, keuzes) {
  const ploegen = new Map((schema?.wedstrijden ?? []).flatMap((w) => [w.thuis, w.uit]).map((p) => [p.id, p]));
  return keuzes.clubs.map((id) => ploegen.get(id)).filter(Boolean).flatMap((p) => [p.naam, p.vol]).filter(Boolean);
}
const isMijnPloeg = (naam, namen) => namen.some((n) => lijktOp(naam, n));
// De beker volg je als je hem helemaal volgt, of als een van je clubs in de lopende ronde speelt.
function gevolgdeBekers(schema, keuzes = leesVoetbalKeuzes()) {
  const namen = mijnClubNamen(schema, keuzes);
  return Object.entries(schema?.bekers ?? {})
    .filter(([code, b]) => COMPETITIES[code] && b.duels?.length && (keuzes.alles.includes(code) || b.duels.some((d) => isMijnPloeg(d.thuis.naam, namen) || isMijnPloeg(d.uit.naam, namen))))
    .map(([code]) => code);
}
// Eén duel als regel: uitslag als hij gespeeld is, anders dag en tijd.
function bekerDuelHtml(d, namen, kort = false) {
  const kant = (p, ander) => {
    const wint = d.klaar && p.score !== null && ander.score !== null && p.score > ander.score;
    return `<span class="${[isMijnPloeg(p.naam, namen) ? 'mijn-club' : '', wint ? 'beker-winst' : ''].join(' ').trim()}">${veilig(p.naam)}</span>`;
  };
  const midden = d.klaar && d.thuis.score !== null ? `<b class="beker-score">${d.thuis.score}–${d.uit.score}${d.strafschoppen ? ' <small title="na strafschoppen">n.s.</small>' : ''}</b>` : '<span class="beker-tegen">–</span>';
  const dag = new Date(d.start).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Europe/Amsterdam' });
  const wanneer = d.klaar ? '' : `<span class="beker-wanneer">${veilig(kort ? dag : `${dag} · ${aftrap(d.start)}`)}</span>`;
  return `<li class="beker-duel${d.klaar ? ' is-klaar' : ''}">${kort ? '' : embleem({ naam: d.thuis.naam, logo: d.thuis.logo })}${kant(d.thuis, d.uit)}${midden}${kant(d.uit, d.thuis)}${kort ? '' : embleem({ naam: d.uit.naam, logo: d.uit.logo })}${wanneer}</li>`;
}

// Welke competities op Vandaag: die je helemaal volgt, en die waarin je clubs staan.
function gevolgdeStanden(standen) {
  const keuzes = leesVoetbalKeuzes();
  const clubs = new Set(keuzes.clubs);
  return STAND_CODES.filter((c) => standen?.[c]?.tabel?.length && (keuzes.alles.includes(c) || standen[c].tabel.some((r) => clubs.has(r.club.id))));
}

async function standVandaagHtml() {
  const [data, f1] = await Promise.all([
    haalPerUur('standen', async () => {
      const antwoord = await fetch(`${import.meta.env.BASE_URL}standen.json`, { cache: 'no-cache' });
      return antwoord.ok ? antwoord.json() : null;
    }),
    f1Volgen() ? haalF1Stand() : null,
  ]);
  const [schema, f1Schema] = await Promise.all([haalVoetbal().catch(() => null), f1Volgen() ? haalF1().catch(() => null) : null]);
  const kaart = (code, kop, sub, podium, onder, extra = '') => {
    const [a, b] = STAND_KLEUR[code];
    return `<a class="stand-kaart" href="#/stand/${code}" style="--van:${a};--tot:${b}"${extra}>
      <div class="stand-kaart-kop">${code === 'f1' ? f1Logo('stand-kaart-merk') || '<span class="stand-kaart-merk">F1</span>' : `<span class="standen-logo"><img src="https://crests.football-data.org/${COMPETITIE_LOGO[code]}.png" alt="" loading="lazy" /></span>`}<span><strong>${veilig(kop)}</strong><small>${veilig(sub)}</small></span></div>
      <ol class="stand-podium">${podium}</ol>
      ${onder}
    </a>`;
  };
  const plek = (r, beeld, naam, punten) => `<li class="plek-${r.positie}"><span class="stand-nr">${r.positie}</span>${beeld}<strong>${veilig(naam)}</strong><span class="stand-pt">${punten} pt</span></li>`;
  const kaarten = gevolgdeStanden(data?.standen).map((code) => {
    const st = data.standen[code];
    return { code, html: voetbalKaart(code, st) };
  });
  function voetbalKaart(code, st) {
    const top = st.tabel.slice(0, 3);
    return kaart(
      code,
      COMPETITIES[code].naam,
      st.speelronde ? `Speelronde ${st.speelronde}` : 'Stand',
      top.map((r) => plek(r, `<span class="stand-embleem">${r.club.logo && veiligeUrl(r.club.logo) ? `<img src="${veiligeUrl(r.club.logo)}" alt="" loading="lazy" />` : veilig(r.club.naam.slice(0, 1))}</span>`, r.club.naam, r.punten)).join(''),
      ''
    );
  }
  // Bekers: geen podium, maar de lopende ronde: eerst je eigen clubs, dan wat het eerst komt.
  const namen = mijnClubNamen(schema, leesVoetbalKeuzes());
  for (const code of gevolgdeBekers(schema)) {
    const b = schema.bekers[code];
    const eigen = (d) => isMijnPloeg(d.thuis.naam, namen) || isMijnPloeg(d.uit.naam, namen);
    const komt = b.duels.filter((d) => !d.klaar);
    const keuze = [...b.duels.filter(eigen), ...komt.filter((d) => !eigen(d)), ...b.duels.filter((d) => d.klaar && !eigen(d)).reverse()].slice(0, 3);
    const [a, z] = STAND_KLEUR[code];
    kaarten.push({ code, html: `<a class="stand-kaart beker-kaart" href="#/stand/${code}" style="--van:${a};--tot:${z}">
      <div class="stand-kaart-kop"><span class="stand-kaart-merk" aria-hidden="true">🏆</span><span><strong>${veilig(COMPETITIES[code].naam)}</strong><small>${veilig(rondeNaam(b.ronde))}${komt.length ? ` · nog ${komt.length} ${komt.length === 1 ? 'duel' : 'duels'}` : ''}</small></span></div>
      <ul class="beker-lijst beker-kort">${keuze.map((d) => bekerDuelHtml(d, namen, true)).join('')}</ul>
    </a>` });
  }
  if (f1?.tabel?.length >= 3) {
    const top = f1.tabel.slice(0, 3);
    kaarten.push({
      code: 'f1',
      html: kaart(
        'f1',
        'Formule 1',
        `Kampioenschap · na ronde ${f1.ronde}`,
        top.map((r) => plek(r, `<span class="stand-coureur" style="--team:${veilig(r.kleur)}"><span data-wiki="${veilig(r.wiki)}">${veilig(r.code || r.kort.slice(3, 6).toUpperCase())}</span>${r.vlag ? `<i>${r.vlag}</i>` : ''}</span>`, r.kort.replace(/^.\. /, ''), r.punten)).join(''),
        '<p class="stand-fotobron"></p>',
        ` data-f1-wiki="${veilig(top.map((r) => r.wiki).join('|'))}"`
      ),
    });
  }
  if (!kaarten.length) return '';
  // De meest actuele stand vooraan: eerst een competitie waarin vandaag al een uitslag bij kwam (dan is de
  // stand net veranderd), dan een waarin vandaag nog gespeeld wordt, en daarbij voorrang voor je eigen clubs.
  // Bij gelijke stand wisselt de volgorde per keer openen, zoals voorheen.
  const nu = Date.now();
  const dag = vandaag();
  const keuzes = leesVoetbalKeuzes();
  const vanVandaag = (start) => start && nlDagVan({ start }) === dag;
  const klaar = (start, minuten = 135) => new Date(start).getTime() + minuten * 60000 <= nu;
  const gewicht = (code) => {
    let duels = [];
    if (code === 'f1') {
      const sessies = (f1Schema?.races ?? []).flatMap((r) => r.sessies ?? []).filter((x) => /^(Race|Sprint)$/.test(x.naam) && vanVandaag(x.start));
      return sessies.some((x) => klaar(x.start, x.naam === 'Race' ? 120 : 45)) ? 4 : sessies.length ? 2 : 0;
    }
    if (schema?.bekers?.[code]) duels = schema.bekers[code].duels.filter((d) => vanVandaag(d.start)).map((d) => ({ start: d.start, eigen: isMijnPloeg(d.thuis.naam, namen) || isMijnPloeg(d.uit.naam, namen) }));
    else duels = (schema?.wedstrijden ?? []).filter((w) => w.competitie === code && vanVandaag(w.start)).map((w) => ({ start: w.start, eigen: keuzes.clubs.includes(w.thuis.id) || keuzes.clubs.includes(w.uit.id) }));
    const afgelopen = duels.filter((d) => klaar(d.start));
    return (afgelopen.length ? 3 : duels.length ? 2 : 0) + (afgelopen.some((d) => d.eigen) ? 1.5 : duels.some((d) => d.eigen) ? 1 : 0);
  };
  let beurt = 0;
  try {
    beurt = (Number(localStorage.getItem('standBeurt')) || 0) + 1;
    localStorage.setItem('standBeurt', String(beurt));
  } catch {
    beurt = Math.floor(Date.now() / 3600000);
  }
  const n = kaarten.length;
  const volgorde = kaarten
    .map((k, i) => ({ ...k, g: gewicht(k.code), plek: (i - (beurt % n) + n) % n }))
    .sort((a, b) => b.g - a.g || a.plek - b.plek)
    .map((k) => k.html);
  kaarten.length = 0;
  kaarten.push(...volgorde);
  return `<div class="stand-veeg">${kaarten.join('')}</div>${kaarten.length > 1 ? `<div class="stand-stippen" aria-hidden="true">${kaarten.map((_, i) => `<span${i ? '' : ' class="aan"'}></span>`).join('')}</div>` : ''}`;
}

// De stippen onder de kaarten volgen het vegen.
function koppelStandVeeg(vak) {
  const rij = vak.querySelector('.stand-veeg');
  const stippen = [...vak.querySelectorAll('.stand-stippen span')];
  if (!rij || !stippen.length) return;
  rij.addEventListener(
    'scroll',
    () => {
      const i = Math.round(rij.scrollLeft / (rij.firstElementChild.offsetWidth + 12));
      stippen.forEach((s, j) => s.classList.toggle('aan', j === i));
    },
    { passive: true }
  );
}

// Bovenaan Voetbal: een knop naar de stand van elke competitie die bij jou voorkomt (je clubs of
// hele competities), in de volgorde van de lijst.
function standenKnoppen(wedstrijden, keuzes, schema = null) {
  const bij = new Set([...keuzes.alles, ...mijnWedstrijden(wedstrijden, keuzes).map((w) => w.competitie)]);
  const codes = STAND_CODES.filter((c) => bij.has(c));
  const bekers = gevolgdeBekers(schema, keuzes);
  if (!codes.length && !bekers.length) return '';
  return `<section class="standen-blok"><p class="standen-label">Standen</p><div class="standen-rij">${codes
    .map((c) => `<a class="standen-kaart" href="#/stand/${c}"><span class="standen-logo"><img src="https://crests.football-data.org/${COMPETITIE_LOGO[c]}.png" alt="" loading="lazy" /></span><span>${veilig(COMPETITIES[c].naam)}</span></a>`)
    .join('')}${bekers
    .map((c) => `<a class="standen-kaart" href="#/stand/${c}"><span class="standen-logo beker-logo" aria-hidden="true">🏆</span><span>${veilig(COMPETITIES[c].naam)}</span></a>`)
    .join('')}</div></section>`;
}

// Ophalen bij het openen, hooguit één keer per uur; daarna bewaard. Lukt ophalen niet (geen internet),
// dan de laatst bewaarde versie.
async function haalPerUur(sleutel, haal) {
  let bewaard = null;
  try {
    bewaard = JSON.parse(localStorage.getItem(`uur:${sleutel}`) || 'null');
  } catch {
    bewaard = null;
  }
  if (bewaard && Date.now() - bewaard.op < 3600000) return bewaard.data;
  try {
    const data = await haal();
    if (data != null) {
      try {
        localStorage.setItem(`uur:${sleutel}`, JSON.stringify({ op: Date.now(), data }));
      } catch {
        // geen opslag: dan volgende keer opnieuw
      }
    }
    return data ?? bewaard?.data ?? null;
  } catch {
    return bewaard?.data ?? null;
  }
}

// Coureurs die je volgt: hun afkorting bij de F1 (VER, NOR …). Gaat mee in de backup.
function leesCoureurs() {
  try {
    const x = JSON.parse(localStorage.getItem('f1Coureurs') || '[]');
    return Array.isArray(x) ? x.filter((c) => typeof c === 'string') : [];
  } catch {
    return [];
  }
}
function zetCoureurs(lijst) {
  try {
    localStorage.setItem('f1Coureurs', JSON.stringify(lijst));
  } catch {
    // Geen opslag: dan alleen voor nu.
  }
}
// Rond beeld van een coureur: vrije foto van Wikipedia, anders de afkorting in de teamkleur.
function coureurBeeld(r, fotos, klasse = 'coureur-foto') {
  const f = fotos[r.wiki];
  const foto = f && veiligeUrl(f.foto);
  return foto
    ? `<img class="${klasse}" src="${foto}" alt="" loading="lazy" style="--team:${veilig(r.kleur)}" />`
    : `<span class="${klasse} zonder-foto" style="--team:${veilig(r.kleur)}">${veilig(r.code)}</span>`;
}
// Maker en licentie van de getoonde foto's, zoals de licentie vraagt.
function fotoCredits(rijen, fotos) {
  return rijen
    .filter((r) => fotos[r.wiki]?.foto)
    .map((r) => {
      const f = fotos[r.wiki];
      const pagina = veiligeUrl(f.pagina);
      const tekst = `${veilig(r.naam)}: ${veilig(f.maker)}, ${veilig(f.licentie)}`;
      return pagina && /^https:\/\/commons\.wikimedia\.org\//.test(pagina) ? `<a href="${pagina}" target="_blank" rel="noopener noreferrer">${tekst}</a>` : tekst;
    })
    .join(' · ');
}

// Bovenaan Motorsport: je coureurs met hun plek in het kampioenschap en in de laatste uitslag.
async function vulMijnCoureurs(nr, u) {
  const vak = () => (nr === schermNr ? document.getElementById('mijn-coureurs') : null);
  const codes = leesCoureurs();
  if (!codes.length || !vak()) return;
  const stand = await haalF1Stand();
  const rijen = (stand?.tabel ?? []).filter((r) => codes.includes(r.code));
  if (!rijen.length || !vak()) return;
  const [fotos, nieuws] = await Promise.all([haalCoureurFotos(rijen.map((r) => r.wiki)), haalNieuws().catch(() => null), haalAutoFotos()]);
  if (!vak()) return;
  const kopVan = (r) => (nieuws?.items ?? []).find((x) => x.soort === 'f1' && noemt(x.titel, [r.naam.split(' ').slice(1).join(' ')]));
  vak().innerHTML = `
    <section class="mijn-coureurs">
      <h3 class="label sport-label">Jouw coureurs</h3>
      <ul>${rijen
        .map((r) => {
          const laatst = u?.coureurs?.find((c) => c.code === r.code);
          const auto = autoFoto(r.teamId);
          return `<li class="coureurkaart${auto ? ' met-auto' : ''}" style="--team:${veilig(r.kleur)}">
            <div class="coureur-auto">${auto || '<span class="snelheid" aria-hidden="true"></span>'}${FINISHVLAG}</div>
            <div class="coureur-rij">
              ${coureurBeeld(r, fotos)}
              <div class="coureur-wie"><strong>${veilig(r.naam)}</strong><span class="coureur-team">${veilig(r.team)}</span></div>
              <div class="coureur-cijfers">
                <b>${r.positie}e</b><small>in het WK · ${r.punten} pt</small>
                ${u ? `<small>${veilig(u.soort)} ${veilig(u.plaats || u.race)}: ${laatst ? `${laatst.positie}e` : 'buiten top tien'}</small>` : ''}
              </div>
            </div>
            ${kopVan(r) ? kopLink(kopVan(r)) : ''}
          </li>`;
        })
        .join('')}</ul>
      ${fotoCredits(rijen, fotos) ? `<details class="fotobronnen"><summary class="stil-link">Fotobronnen ›</summary><p class="bron">Wikimedia Commons: ${fotoCredits(rijen, fotos)}</p></details>` : ''}
    </section>`;
}

// Rond beeld van een sporter (wielrennen, vechtsport): vrije foto, anders de voorletters.
// Zonder vrije foto: de voorletters op een kleur per soort sport (GLORY rood, UFC antraciet, boksen goud, weg blauw, veld groen).
const sporterKleur = (info) => (/GLORY/.test(info) ? '#b3122b' : /UFC/.test(info) ? '#2a2d35' : /Boksen/.test(info) ? '#9a7410' : /^Veld/.test(info) ? '#2f6b3a' : /Tennis/.test(info) ? '#b5541c' : /Darts/.test(info) ? '#3b3f8f' : /Langebaan|Shorttrack/.test(info) ? '#2b6f8f' : '#1f5aa0');
const sporterAlsRij = (p) => ({ naam: p.naam, wiki: p.wiki, kleur: sporterKleur(p.info), code: p.naam.split(' ').filter((w) => /^\p{Lu}/u.test(w)).map((w) => w[0]).join('').slice(0, 3) });
// Een NOS-kop als link (letterlijk, met bron), zoals bij Sportnieuws.
const kopLink = (x) => `<a class="sporter-kop" href="${veiligeUrl(x.link)}" target="_blank" rel="noopener noreferrer"><span>NOS</span> ${veilig(x.titel)}</a>`;

const SPORTERS_KOP = { wielrennen: 'Jouw renners', vechtsport: 'Jouw vechters', tennis: 'Jouw tennissers', darten: 'Jouw darters', schaatsen: 'Jouw schaatsers' };
// Bovenaan Fietsen en Vechtsport: je sporters met hun nieuwste NOS-kop, en bij vechtsport het
// eerstvolgende gevecht als hun naam in de kalender staat (zoals 'UFC 323: Dvalishvili – Yan').
async function vulSporters(nr, sport, kalender = null) {
  const vak = () => (nr === schermNr ? document.getElementById(`mijn-sporters-${sport}`) : null);
  const lijst = gevolgdeSporters(sport);
  if (!lijst.length || !vak()) return;
  const nieuws = await haalNieuws().catch(() => null);
  const fotos = await haalCoureurFotos(lijst.map((p) => p.wiki));
  if (!vak()) return;
  const komend = kalender ? komendeKoersen(kalender.koersen, vandaag()) : [];
  // Alleen sporters over wie iets te melden is (een kop of een komend gevecht); de rest geen leeg blokje.
  const metNieuws = lijst
    .map((p) => ({ p, koppen: koppenOver(p, nieuws?.items, sport), gevecht: komend.find((k) => noemt(k.naam, p.woorden)) }))
    .filter((x) => x.koppen.length || x.gevecht);
  const rijen = metNieuws.map((x) => sporterAlsRij(x.p));
  if (!metNieuws.length) {
    vak().innerHTML = '';
    return;
  }
  vak().innerHTML = `
    <section class="mijn-coureurs mijn-sporters">
      <h3 class="label sport-label">${SPORTERS_KOP[sport]}</h3>
      <ul>${metNieuws
        .map(({ p, koppen, gevecht }, i) => {
          return `<li class="sporter-regel">
            <div class="sporter-boven">
              ${coureurBeeld(rijen[i], fotos)}
              <div class="coureur-wie"><strong>${veilig(p.naam)}</strong><span class="zacht">${veilig(p.info)}</span></div>
            </div>
            ${gevecht ? `<p class="sporter-gevecht">Vecht ${veilig(koersDatum(gevecht))}: <strong>${veilig(gevecht.naam)}</strong></p>` : ''}
            ${koppen.length ? koppen.map(kopLink).join('') : '<p class="zacht sporter-stil">Geen nieuws bij de NOS in de laatste twee dagen.</p>'}
          </li>`;
        })
        .join('')}</ul>
      ${fotoCredits(rijen, fotos) ? `<details class="fotobronnen"><summary class="stil-link">Fotobronnen ›</summary><p class="bron">Wikimedia Commons: ${fotoCredits(rijen, fotos)}</p></details>` : ''}
    </section>`;
}

// Bovenaan Fietsen: Wielernieuws, zoals Sportnieuws op Vandaag. De verhalen over wielrennen en veldrijden
// (die over jouw renners eerst), en daaronder de koppen van NOS en Wielerflits over jouw renners.
async function vulWielernieuws(nr) {
  const vak = () => (nr === schermNr ? document.getElementById('mijn-sporters-wielrennen') : null);
  if (!vak()) return;
  const renners = gevolgdeSporters('wielrennen');
  const [data, nieuws] = await Promise.all([haalVerhalen().catch(() => null), renners.length ? haalNieuws().catch(() => null) : null]);
  const fiets = (data?.verhalen ?? []).filter((v) => v.sport === 'wielrennen' || v.sport === 'veldrijden');
  const verhalen = verhalenVoorJou(fiets, { sporten: ['wielrennen', 'veldrijden'], namen: renners.map((p) => p.naam) }, 2);
  const gezien = new Set();
  const koppen = renners.flatMap((p) => koppenOver(p, nieuws?.items, 'wielrennen')).filter((x) => !gezien.has(x.link) && gezien.add(x.link)).slice(0, 2);
  if (!vak() || (!verhalen.length && !koppen.length)) return;
  vak().innerHTML = `
    <section class="wielernieuws">
      ${blokKop('Wielernieuws', { href: '#/verhalen', tekst: 'Alle verhalen' })}
      ${verhalen.length ? `<ol class="verhalen op-vandaag">${verhalen.map((v) => verhaalRegel(v)).join('')}</ol>` : ''}
      ${koppen.length ? `<h3 class="label sport-label">Over jouw renners</h3><div class="wieler-koppen">${koppen.map(kopLink).join('')}</div>` : ''}
    </section>`;
  vulVerhaalFotos(vak(), verhalen);
}

// Tegels om sporters te kiezen (Instellingen), eerst zonder en daarna met foto.
function sportersTegels(sport, fotos = {}) {
  const gekozen = leesSporters()[sport];
  return SPORTERS[sport].map((p) => keuzeTegel(`data-sporter="${p.id}" data-sport="${sport}"`, gekozen.includes(p.id), coureurBeeld(sporterAlsRij(p), fotos, 'keuze-foto'), p.naam)).join('');
}
async function laadSportersFotos(nr) {
  for (const sport of Object.keys(SPORTERS)) {
    const vak = nr === schermNr ? document.getElementById(`${sport}-sporters`) : null;
    if (!vak || vak.closest('[hidden]')) continue;
    const fotos = await haalCoureurFotos(SPORTERS[sport].map((p) => p.wiki));
    if (nr === schermNr && Object.keys(fotos).length) vak.innerHTML = sportersTegels(sport, fotos);
  }
}

// Kiezen in Instellingen: alle coureurs van dit seizoen als tegels met foto.
async function toonCoureursKeuze(nr) {
  const vak = () => (nr === schermNr ? document.getElementById('coureurs-keuze') : null);
  const stand = await haalF1Stand();
  if (!vak()) return;
  if (!stand?.tabel?.length) {
    vak().innerHTML = '<p class="zacht">De coureurs ophalen lukt nu niet. Heb je internet?</p>';
    return;
  }
  const tabel = [...stand.tabel].sort((a, b) => a.naam.split(' ').pop().localeCompare(b.naam.split(' ').pop(), 'nl'));
  const teken = (fotos) => {
    const gekozen = leesCoureurs();
    vak().innerHTML = `<div class="keuzes tegel-keuzes">${tabel.map((r) => keuzeTegel(`data-coureur="${veilig(r.code)}"`, gekozen.includes(r.code), coureurBeeld(r, fotos, 'keuze-foto'), r.naam)).join('')}</div>
      ${fotoCredits(tabel, fotos) ? `<details class="fotobronnen"><summary class="stil-link">Fotobronnen ›</summary><p class="bron">Wikimedia Commons: ${fotoCredits(tabel, fotos)}</p></details>` : ''}`;
  };
  teken({});
  const fotos = await haalCoureurFotos(tabel.map((r) => r.wiki));
  if (vak()) teken(fotos);
}

// De auto in beeld: van het team van je (eerste) coureur, anders van de koploper in het WK.
function mijnF1Team(stand = f1StandBewaard()) {
  const tabel = stand?.tabel ?? [];
  const codes = leesCoureurs();
  return (tabel.find((r) => codes.includes(r.code)) ?? tabel[0])?.teamId ?? '';
}
// Vrije foto van de auto (Wikimedia Commons), in kleur, met maker en licentie. Leeg als die er (nog) niet is.
function autoFoto(teamId) {
  const titel = AUTO_WIKI[teamId];
  const f = titel && bewaardeFoto(titel);
  const foto = f && veiligeUrl(groteFoto(f.foto));
  if (!foto) return '';
  return `<img class="autofoto" src="${foto}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span class="fotobron">📷 ${veilig([titel, f.maker, f.licentie].filter(Boolean).join(' · '))}</span>`;
}
// Haalt de foto's van alle auto's één keer per maand op (één vraag aan Wikipedia).
const haalAutoFotos = () => haalCoureurFotos(Object.values(AUTO_WIKI)).catch(() => ({}));
// Een geblokt finishvlagje als streep onder de foto.
const FINISHVLAG = '<span class="finishvlag" aria-hidden="true"></span>';

async function haalF1Stand() {
  return haalPerUur('f1-stand-v3', async () => {
    const antwoord = await fetch('https://api.jolpi.ca/ergast/f1/current/driverStandings.json?limit=30');
    if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
    const lijst = (await antwoord.json())?.MRData?.StandingsTable?.StandingsLists?.[0];
    if (!lijst) return null;
    return {
      ronde: Number(lijst.round),
      tabel: (lijst.DriverStandings ?? []).map((r) => ({
        positie: Number(r.position), naam: `${r.Driver.givenName} ${r.Driver.familyName}`, kort: `${(r.Driver.givenName ?? '').slice(0, 1)}. ${r.Driver.familyName}`,
        code: r.Driver.code ?? '', wiki: wikiTitel(r.Driver.url), vlag: vlagVan(r.Driver.nationality),
        team: r.Constructors?.[0]?.name ?? '', teamId: r.Constructors?.[0]?.constructorId ?? '', kleur: TEAMKLEUR[r.Constructors?.[0]?.constructorId] ?? '#888', punten: Number(r.points), zeges: Number(r.wins),
      })),
    };
  }).catch(() => null);
}

async function toonStand(code) {
  if (code === 'KNVB') return toonBeker(code);
  const nr = schermNr;
  const f1 = code === 'f1';
  const naam = f1 ? 'Formule 1' : COMPETITIES[code]?.naam ?? code;
  app.innerHTML = `
    <header class="kop">${terugKnop('#/sport', 'Sport')}</header>
    ${schermKop(f1 ? 'Kampioenschap' : 'Stand', naam)}
    <div id="stand"><p class="bezig">Ophalen…</p></div>`;
  const vak = () => (nr === schermNr ? document.getElementById('stand') : null);
  if (f1) {
    const stand = await haalF1Stand();
    if (!vak()) return;
    vak().innerHTML = stand?.tabel?.length
      ? `<p class="zacht stand-uitleg">Na ronde ${stand.ronde}</p>
         <ol class="stand-tabel f1-stand">${stand.tabel
           .map((r) => `<li class="${leesCoureurs().length ? (leesCoureurs().includes(r.code) ? 'is-mijn' : '') : r.naam.includes('Verstappen') ? 'is-oranje-rij' : ''}"><span class="stand-pos">${r.positie}</span><span class="uitslag-stip" style="--team:${veilig(r.kleur)}"></span><span class="stand-club"><strong>${veilig(r.naam)}</strong><span class="zacht">${veilig(r.team)}${r.zeges ? ` · ${r.zeges} ${r.zeges === 1 ? 'zege' : 'zeges'}` : ''}</span></span><span class="stand-punten">${r.punten}</span></li>`)
           .join('')}</ol>
         <p class="bron" id="f1-stand-bron">Bron: Jolpica F1</p>`
      : '<p class="leeg">De stand ophalen lukt nu niet. Heb je internet?</p>';
    // Maker en licentie van de foto's op de kaart 'De stand' (top drie), zoals de licentie vraagt.
    const top = (stand?.tabel ?? []).slice(0, 3);
    const fotos = await haalCoureurFotos(top.map((r) => r.wiki));
    const bron = document.getElementById('f1-stand-bron');
    const credits = top.filter((r) => fotos[r.wiki]).map((r) => {
      const f = fotos[r.wiki];
      const pagina = veiligeUrl(f.pagina);
      const tekst = `${veilig(r.naam)}: ${veilig(f.maker)}, ${veilig(f.licentie)}`;
      return pagina && /^https:\/\/commons\.wikimedia\.org\//.test(pagina) ? `<a href="${pagina}" target="_blank" rel="noopener noreferrer">${tekst}</a>` : tekst;
    });
    if (bron && nr === schermNr && credits.length) bron.innerHTML = `Bron: Jolpica F1 · Foto's (Wikimedia Commons): ${credits.join(' · ')}`;
    return;
  }
  // GitHub zet de standen elk uur klaar; de app kijkt bij het openen of er een nieuwere is (hooguit één keer per uur).
  const data = await haalPerUur('standen', async () => {
    const antwoord = await fetch(`${import.meta.env.BASE_URL}standen.json`, { cache: 'no-cache' });
    return antwoord.ok ? antwoord.json() : null;
  });
  if (!vak()) return;
  const stand = data?.standen?.[code];
  if (!stand?.tabel?.length) {
    vak().innerHTML = '<p class="leeg">De stand is nu niet beschikbaar. Probeer het later nog eens.</p>';
    return;
  }
  const mijn = new Set(leesVoetbalKeuzes().clubs);
  vak().innerHTML = `
    ${stand.speelronde ? `<p class="zacht stand-uitleg">Speelronde ${stand.speelronde}</p>` : ''}
    <div class="stand-kop" aria-hidden="true"><span></span><span>Club</span><span>G</span><span>DS</span><span>P</span></div>
    <ol class="stand-tabel">${stand.tabel
      .map(
        (r) => `<li class="${mijn.has(r.club.id) ? 'is-mijn' : ''}">
          <span class="stand-pos">${r.positie}</span>
          <span class="stand-club">${embleem(r.club)}<strong>${veilig(r.club.naam)}</strong></span>
          <span class="stand-getal">${r.gespeeld}</span>
          <span class="stand-getal">${r.doelsaldo > 0 ? '+' : ''}${r.doelsaldo}</span>
          <span class="stand-punten">${r.punten}</span>
        </li>`
      )
      .join('')}</ol>
    <p class="bron">G = gespeeld · DS = doelsaldo · P = punten · Bron: football-data.org, bijgewerkt ${veilig(new Date(data.op).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' }))}</p>`;
}

// Naam en zenders van de competitie van een wedstrijd (ook voor de aanvullende wedstrijden).
function competitieVan(w) {
  return COMPETITIES[w.competitie] ?? COMPETITIES[COMPETITIE_PER_NAAM[w.competitieNaam]] ?? { naam: w.competitieNaam ?? 'Overige wedstrijd', kort: w.competitieNaam ?? '', zenders: EXTRA_ZENDERS[w.competitieNaam] ?? [] };
}

// De volgende interland van elk land dat je volgt, één keer per dag per land.
async function haalInterlandsVanDaag() {
  const lijst = await Promise.all(
    leesVoetbalKeuzes().landen.map(async (land) => {
      // Ook 'geen interland gepland' onthouden, zodat het niet steeds opnieuw wordt gevraagd.
      const x = await vanVandaag(`interland-${land}`, async () => ({ wedstrijd: await haalInterland(land) })).catch(() => null);
      return x?.wedstrijd ?? null;
    })
  );
  // Twee van je landen tegen elkaar: één keer.
  // Oranje voorop, dan op datum.
  return lijst.filter((x, i) => x && lijst.findIndex((y) => y?.id === x.id) === i).sort((a, b) => isOranje(b.land) - isOranje(a.land) || a.start.localeCompare(b.start));
}

// De avonden op NPO 1, 2 en 3 die GitHub dagelijks klaarzet. Null als het (nog) niet bestaat.
async function haalNpo() {
  const npo = await haalKlaargezet('npo');
  return npo ? { ...npo, programmas: metKorteNamen(npo.programmas ?? []) } : null;
}

// Op welk ESPN-kanaal een Eredivisie-wedstrijd komt (door GitHub dagelijks klaargezet).
async function haalEspn() {
  const d = await haalKlaargezet('espn');
  return Array.isArray(d?.kanalen) ? d.kanalen : [];
}

// De zenders van een wedstrijd; bij de Eredivisie met het precieze ESPN-kanaal als dat bekend is.
function zendersVan(w, kanalen) {
  const c = competitieVan(w);
  const kanaal = w.competitie === 'DED' ? kanaalVoor(w, kanalen, nlDagVan(w), aftrap(w.start)) : '';
  return kanaal ? c.zenders.map((z) => (z.naam === 'ESPN' ? { ...z, kanaal } : z)) : c.zenders;
}

let voetbalWeek = 'deze';

function zenderChips(zenders, mijn) {
  return zenders
    .map((z) => zenderChip(z, mijn, true))
    .join('');
}

// Zenders als één rustige regel tekst: 'ESPN 2 · Viaplay?' (vraagteken = nog niet bevestigd).
function zenderRegel(zenders, mijn) {
  return zenders
    .map((z) => `<span class="${mijn.includes(z.naam) ? 'mijn' : ''}">${veilig(z.kanaal || z.naam)}${z.zeker ? '' : '?'}</span>`)
    .join('<span class="punt"> · </span>');
}

async function toonVoetbal(nr, mijn) {
  const vak = () => (nr === schermNr ? document.getElementById('voetbal') : null);
  const [schema, interlands] = await Promise.all([haalVoetbal(), haalInterlandsVanDaag(), laadSportFotos()]);
  if (!vak()) return;
  const keuzes = leesVoetbalKeuzes();
  const oranjeHtml = interlands
    .map(
      (l) => `<div class="oranje oranjekaart${isOranje(l.land) ? '' : ' landkaart'}">
         <span class="koers-soort">${l.land === 'NL' ? 'Oranje' : veilig(VOLG_LANDEN[l.land].naam)} · volgende interland</span>
         <strong>${veilig(l.thuis)} – ${veilig(l.uit)}</strong>
         <span class="zacht">${veilig(dagNaam(nlDagVan(l), vandaag()))} · ${veilig(aftrap(l.start))} · ${veilig(l.competitie)}</span>
         ${l.zenders.length ? `<div class="koers-zenders">${zenderChips(l.zenders, mijn)}</div>` : ''}
       </div>`
    )
    .join('');
  if (!schema) {
    vak().innerHTML = `${oranjeHtml}<p class="leeg">Het voetbalschema staat nog niet klaar. Zodra de sleutel van football-data.org in GitHub staat, verschijnt het hier (de volgende ochtend, of na de eerstvolgende nieuwe versie).</p>`;
    return;
  }
  if (!keuzes.clubs.length && !keuzes.alles.length) {
    vak().innerHTML = `${oranjeHtml}<p class="leeg">Kies in <a href="#/instellingen">Instellingen</a> bij Voetbal je clubs, landen en competities.</p>`;
    return;
  }
  const alleMijn = mijnWedstrijden(schema.wedstrijden, keuzes);
  const dagen = perDag(alleMijn.filter((w) => w.status !== 'FINISHED' || nlDagVan(w) === vandaag()));
  // Live: wat nu bezig is (van vlak voor de aftrap tot 2,5 uur erna), bij jouw clubs en competities.
  const nuBezig = alleMijn.filter((w) => inLiveVenster(w)).sort((a, b) => a.start.localeCompare(b.start));
  const eerstvolgende = alleMijn.filter((w) => new Date(w.start).getTime() > Date.now()).sort((a, b) => a.start.localeCompare(b.start))[0];
  const maandag = weekStart(vandaag());
  const volgendeMaandag = new Date(`${maandag}T12:00:00Z`);
  volgendeMaandag.setUTCDate(volgendeMaandag.getUTCDate() + 7);
  const grens = volgendeMaandag.toISOString().slice(0, 10);
  volgendeMaandag.setUTCDate(volgendeMaandag.getUTCDate() + 7);
  const naGrens = volgendeMaandag.toISOString().slice(0, 10);
  const inWeek = (d) => (voetbalWeek === 'deze' ? d.dag >= vandaag() && d.dag < grens : voetbalWeek === 'volgende' ? d.dag >= grens && d.dag < naGrens : d.dag >= naGrens);
  const kanalen = await haalEspn();
  if (!vak()) return;
  // Tegel per wedstrijd (naar het voorbeeld van Sofascore): bovenin de competitie, in het midden
  // de aftrap (of de stand), links en rechts de clubs, onderin de zender.
  const rij = (w) => {
    const c = competitieVan(w);
    const mijnClub = (p) => keuzes.clubs.includes(p.id);
    const club = (p) => `<span class="tegel-club">${embleem(p, 'tegel-embleem')}</span>`;
    const naam = (p) => `<span class="${mijnClub(p) ? 'mijn-club' : ''}">${veilig(p.naam)}</span>`;
    const logo = COMPETITIE_LOGO[w.competitie];
    const comp = logo
      ? `<img src="https://crests.football-data.org/${logo}.png" alt="" loading="lazy" /><span class="tegel-comp-naam">${veilig(c.naam)}</span>`
      : `<span class="tegel-comp-naam zichtbaar">${veilig(c.naam)}</span>`;
    const compVak = STAND_CODES.includes(w.competitie) ? `<a class="tegel-comp" href="#/stand/${w.competitie}">${comp}</a>` : `<span class="tegel-comp">${comp}</span>`;
    return `
      <li class="wedstrijd tegel${mijnClub(w.thuis) || mijnClub(w.uit) ? ' is-mijn' : ''}">
        ${compVak}
        <div class="tegel-midden">
          ${club(w.thuis)}
          <span class="tegel-stand"><span class="aftrap">${veilig(aftrap(w.start))}</span>${liveVak(w)}</span>
          ${club(w.uit)}
        </div>
        <span class="tegel-namen">${naam(w.thuis)} – ${naam(w.uit)}</span>
        <span class="tegel-zender">${zenderRegel(zendersVan(w, kanalen), mijn)}</span>
      </li>`;
  };
  const live = voetbalWeek === 'live';
  const zichtbaar = live ? (nuBezig.length ? [{ dag: vandaag(), wedstrijden: nuBezig }] : []) : dagen.filter(inWeek);
  // Hele competities die deze en volgende week niet spelen: wanneer ze weer spelen (bijvoorbeeld de beker).
  const laterHtml = keuzes.alles
    .filter((c) => COMPETITIES[c] && !COMPETITIES[c].landen)
    .map((c) => {
      const komend = schema.wedstrijden.filter((w) => w.competitie === c && w.status !== 'FINISHED' && nlDagVan(w) >= vandaag());
      if (voetbalWeek === 'later' || live || !komend.length || komend.some((w) => nlDagVan(w) < naGrens)) return '';
      const eerste = komend[0];
      const dag = new Date(eerste.start).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Amsterdam' });
      const link = c in (schema.bekers ?? {}) ? ` <a href="#/stand/${c}">Programma ›</a>` : '';
      return `<p class="later-regel"><strong>${veilig(COMPETITIES[c].naam)}</strong> speelt weer op ${veilig(dag)}${link}</p>`;
    })
    .join('');
  const uitgelicht = volgendeVanMijnClub(schema.wedstrijden, keuzes);
  vak().innerHTML = `
    ${uitgelicht && !live ? wedstrijdKaart(uitgelicht, zendersVan(uitgelicht, kanalen), mijn, `Jouw club · ${competitieVan(uitgelicht).naam}`) : ''}
    <div class="keuzes klein week-keuze" id="voetbal-week">
      <button class="keuze live-knop${live ? ' actief' : ''}${nuBezig.length ? ' is-nu' : ''}" data-week="live" aria-label="Live${nuBezig.length ? `: ${nuBezig.length} bezig` : ''}">Live <span class="live-stip" aria-hidden="true"></span></button>
      <button class="keuze${voetbalWeek === 'deze' ? ' actief' : ''}" data-week="deze">Deze week</button>
      <button class="keuze${voetbalWeek === 'volgende' ? ' actief' : ''}" data-week="volgende">Volgende week</button>
      <button class="keuze${voetbalWeek === 'later' ? ' actief' : ''}" data-week="later">Daarna</button>
    </div>
    ${
      zichtbaar.length
        ? zichtbaar
            .map((d) => `
              <section class="dag-tegels">
                <h3 class="label sport-label">${live ? 'Nu bezig' : veilig(dagNaam(d.dag, vandaag()))}</h3>
                <ul class="wedstrijden tegels">${d.wedstrijden.map(rij).join('')}</ul>
              </section>`)
            .join('')
        : live
        ? `<p class="leeg">Er is nu niets live bij jouw clubs en competities.${eerstvolgende ? ` De eerstvolgende: <strong>${veilig(eerstvolgende.thuis.naam)} – ${veilig(eerstvolgende.uit.naam)}</strong>, ${veilig(dagNaam(nlDagVan(eerstvolgende), vandaag()).toLowerCase())} om ${veilig(aftrap(eerstvolgende.start))}.` : ''}</p>`
        : `<p class="leeg">Geen wedstrijden ${voetbalWeek === 'deze' ? 'meer deze week' : voetbalWeek === 'volgende' ? 'volgende week' : 'na volgende week'} bij jouw keuzes.</p>`
    }
    ${laterHtml}
    ${live && nuBezig.length && !liveAan() ? '<p class="bron">Zet Live standen aan in Instellingen, bij Sport, dan zie je hier de stand.</p>' : ''}
    ${live && nuBezig.length ? '<p class="bron">De stand wordt elke minuut bijgewerkt.</p>' : ''}
    ${voetbalWeek === 'later' && zichtbaar.length ? `<p class="bron">Het schema loopt ongeveer vier weken vooruit; later volgen er meer wedstrijden.</p>` : ''}
    <div class="oranje-onder">${oranjeHtml}</div>
    ${standenKnoppen(schema.wedstrijden, keuzes, schema)}
    <p class="bron">Een vraagteken achter een zender: nog niet bevestigd.<br>Bron: football-data.org en TheSportsDB · bijgewerkt ${veilig(new Date(schema.op).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Amsterdam' }))}</p>`;
  document.getElementById('voetbal-week').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-week]');
    if (!knop || knop.dataset.week === voetbalWeek) return;
    voetbalWeek = knop.dataset.week;
    toonVoetbal(nr, mijn);
  });
  // In Live elke minuut opnieuw kijken wat er bezig is (een wedstrijd begint of is voorbij).
  clearTimeout(toonVoetbal.liveTimer);
  if (live) toonVoetbal.liveTimer = setTimeout(() => nr === schermNr && voetbalWeek === 'live' && document.visibilityState === 'visible' && toonVoetbal(nr, mijn), 60000);
}

function nlDagVan(w) {
  return new Date(w.start).toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' });
}

// Formule 1 en de andere raceklassen staan samen onder Motorsport (vroeger een eigen tabblad 'f1').
// 'wielrennen' heet sinds november 2026 Fietsen (weg, veld, MTB); de sleutel blijft, voor oude keuzes en backups.
const SPORT_TABS = { voetbal: 'Voetbal', motor: 'Motorsport', wielrennen: 'Fietsen', schaatsen: 'Schaatsen', tennis: 'Tennis', darten: 'Darten', vechtsport: 'Vechtsport' };
// Tabbladen van sporten die je niet volgt, staan er niet.
const zichtbareSportTabs = () =>
  Object.keys(SPORT_TABS).filter((k) => (k === 'wielrennen' ? leesFietsKeuzes().length : k === 'schaatsen' ? schaatsenVolgen() : k in ANDERE_SPORTEN ? volgSport(k) : true));
const leesSportTab = () => (onthoud('sportTab', 'voetbal', [...Object.keys(SPORT_TABS), 'f1']) === 'f1' ? 'motor' : onthoud('sportTab', 'voetbal', Object.keys(SPORT_TABS)));
let sportTab = leesSportTab();
// Tik op sport op Vandaag: Sport opent op het tabblad van die sport.
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-naar-tab]');
  if (!a || !(a.dataset.naarTab in SPORT_TABS) || e.target.closest('a[target="_blank"]')) return;
  sportTab = a.dataset.naarTab;
  bewaarKeuze('sportTab', sportTab);
  if (a.tagName === 'LI') location.hash = '#/sport';
});

async function toonSport() {
  const nr = schermNr;
  const mijn = leesSportzenders();
  // Alle drie worden geladen; de schakelaar laat er één zien, zodat wisselen meteen gaat.
  const tabs = zichtbareSportTabs();
  if (!tabs.includes(sportTab)) sportTab = 'voetbal';
  const BLOG_VAN = { voetbal: 'voetbal', motor: 'f1', wielrennen: 'wielrennen' };
  const blok = (k, inhoud) => `<section class="sport-blok" data-sport="${k}"${k === sportTab ? '' : ' hidden'}>${BLOG_VAN[k] ? `<div class="liveblog-vak" data-blog="${BLOG_VAN[k]}"></div>` : ''}${inhoud}</section>`;
  app.innerHTML = `
    ${schermKop('Sport', '', '', { balk: true })}
    <div class="segment ${tabs.length > 4 ? 'sport-tabs-veel' : `sport-tabs-${tabs.length}`}" id="sport-tabs" role="tablist">${tabs
      .map((k) => `<button role="tab" aria-selected="${k === sportTab}" data-tab="${k}">${SPORT_TABS[k]}</button>`)
      .join('')}</div>
    ${blok('voetbal', '<div id="voetbal"><p class="bezig">Schema ophalen…</p></div>')}
    ${blok(
      'motor',
      `${
        f1Volgen()
          ? `<div id="mijn-coureurs"></div>
             <section class="motor-serie">
               <h3 class="label sport-label">Formule 1</h3>
               <div id="f1"><p class="bezig">Schema ophalen…</p></div>
             </section>`
          : ''
      }
      <div id="motor"></div>
      ${f1Volgen() ? '<div id="f1-uitslag"></div>' : ''}`
    )}
    ${tabs.includes('wielrennen') ? blok('wielrennen', `<div id="mijn-sporters-wielrennen"></div>${fietsenHtml(mijn)}`) : ''}
    ${tabs.includes('schaatsen') ? blok('schaatsen', '<div id="mijn-sporters-schaatsen"></div>' + kalenderHtml(SCHAATSEN, mijn, { tekening: IJSBAAN, kaartKlasse: 'ijskaart', pauze: 'Het schaatsseizoen moet nog beginnen.' })) : ''}
    ${tabs.includes('tennis') ? blok('tennis', '<div id="mijn-sporters-tennis"></div>' + kalenderHtml(TENNIS, mijn, { tekening: TENNISBAAN, kaartKlasse: 'tenniskaart' })) : ''}
    ${tabs.includes('darten') ? blok('darten', '<div id="mijn-sporters-darten"></div>' + kalenderHtml(DARTEN, mijn, { tekening: DARTBORD, kaartKlasse: 'dartkaart' })) : ''}
    ${tabs.includes('vechtsport') ? blok('vechtsport', `<div id="mijn-sporters-vechtsport"></div><div id="vechtsport">${vechtsportHtml(mijn, {})}</div>`) : ''}
    ${mijn.length ? '' : '<p class="bron sport-tip">Kies in <a href="#/instellingen">Instellingen</a> je sportzenders, dan zie je wat jij live kunt volgen.</p>'}
  `;
  // De eerstvolgende UFC-avond erbij zodra die binnen is.
  if (tabs.includes('wielrennen')) vulWielernieuws(nr);
  for (const s of ['schaatsen', 'tennis', 'darten']) if (tabs.includes(s)) vulSporters(nr, s);
  if (tabs.includes('vechtsport')) {
    haalVecht().then((vecht) => {
      vulSporters(nr, 'vechtsport', vechtKalender(vecht));
      const vak = document.getElementById('vechtsport');
      if ((vecht.ufc || vecht.boks) && vak && nr === schermNr) vak.innerHTML = vechtsportHtml(mijn, vecht);
    });
  }
  // Het gekozen tabblad in beeld (bij veel tabbladen kun je de rij opzij vegen).
  document.querySelector('#sport-tabs [aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  document.getElementById('fiets-delen')?.addEventListener('click', (e) => {
    const knop = e.target.closest('[data-deel]');
    if (!knop) return;
    bewaarKeuze('fietsDeel', knop.dataset.deel);
    document.querySelectorAll('#fiets-delen [data-deel]').forEach((b) => b.classList.toggle('actief', b === knop));
    document.querySelectorAll('[data-deel-vak]').forEach((v) => (v.hidden = v.dataset.deelVak !== knop.dataset.deel));
  });
  // Vechtsport: Alles of één onderdeel (het vak wordt opnieuw gevuld als UFC en boksen binnen zijn, dus via het vak zelf).
  document.getElementById('vechtsport')?.addEventListener('click', (e) => {
    const knop = e.target.closest('[data-vecht]');
    if (!knop) return;
    bewaarKeuze('vechtDeel', knop.dataset.vecht);
    knop.closest('.vecht-delen').querySelectorAll('[data-vecht]').forEach((b) => b.classList.toggle('actief', b === knop));
    document.querySelectorAll('[data-vecht-vak]').forEach((v) => (v.hidden = v.dataset.vechtVak !== knop.dataset.vecht));
  });
  document.getElementById('sport-tabs').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-tab]');
    if (!knop || knop.dataset.tab === sportTab) return;
    sportTab = knop.dataset.tab;
    bewaarKeuze('sportTab', sportTab);
    document.querySelectorAll('#sport-tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === sportTab)));
    knop.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    document.querySelectorAll('[data-sport]').forEach((b) => (b.hidden = b.dataset.sport !== sportTab));
    window.scrollTo(0, 0);
  });
  haalNieuws()
    .then(() => {
      if (nr !== schermNr) return;
      for (const v of document.querySelectorAll('.liveblog-vak')) v.innerHTML = liveblogHtml(v.dataset.blog);
    })
    .catch(() => {});
  toonVoetbal(nr, mijn);
  toonMotorsport(nr);
  if (!f1Volgen()) return;
  let schema;
  try {
    [schema] = await Promise.all([haalF1(), laadSportFotos(), haalF1Stand(), Promise.race([haalAutoFotos(), new Promise((r) => setTimeout(r, 2500))])]);
  } catch {
    if (nr === schermNr) document.getElementById('f1').innerHTML = '<p class="leeg">Het schema ophalen lukt nu niet. Heb je internet?</p>';
    return;
  }
  if (nr !== schermNr) return;
  // Onderaan Motorsport: de nieuwste uitslag (race, sprint of kwalificatie).
  haalF1Uitslag(schema.races).then(async (u) => {
    vulMijnCoureurs(nr, u);
    const vak = document.getElementById('f1-uitslag');
    if (!u || !vak || nr !== schermNr) return;
    vak.innerHTML = uitslagHtml(u);
    // Daarna de vrije foto's van Wikipedia voor de top drie (lukt dat niet, dan blijven de rondjes).
    const fotos = await haalCoureurFotos(u.coureurs.slice(0, 3).map((c) => c.wiki));
    if (Object.keys(fotos).length && nr === schermNr && vak.isConnected) vak.innerHTML = uitslagHtml(u, fotos);
  });
  const komend = komendeRaces(schema.races);
  const [volgende, ...rest] = komend;
  const auto = autoFoto(mijnF1Team());
  const beeldKlasse = auto ? ' met-auto' : circuitVan(volgende?.circuit) ? ' met-foto' : '';
  document.getElementById('f1').innerHTML = volgende
    ? `
      <div class="race-volgend livery livery-f1${beeldKlasse}">
        ${auto ? auto + FINISHVLAG : circuitVan(volgende.circuit) ? sportFoto(circuitVan(volgende.circuit)) : RACE_TEKENING}<span class="livery-merk" aria-hidden="true">F1</span>
        <p class="race-ronde">Ronde ${volgende.ronde} · eerstvolgende</p>
        <h3>${veilig(volgende.naam)}</h3>
        <p class="zacht">${veilig([volgende.plaats, volgende.land].filter(Boolean).join(', '))}</p>
        <div id="f1-wk-strook"></div>
        <ul class="sessies">${volgende.sessies
          .map((x) => `<li class="${x.naam === 'Race' ? 'is-race' : ''}"><span>${veilig(x.naam)}</span><span>${veilig(nlTijd(x))}</span></li>`)
          .join('')}</ul>
      </div>
      ${
        rest.length
          ? `<p class="label sport-label">Rest van het seizoen</p>
             <ul class="races">${rest
               .map((r) => `<li><span class="race-nr">${r.ronde}</span><span class="race-naam">${veilig(r.naam)}</span><span class="race-dag">${veilig(nlTijd(r.sessies.at(-1)))}</span></li>`)
               .join('')}</ul>`
          : ''
      }
      <p class="bron">Bron: Jolpica F1</p>`
    : '<p class="leeg">Het seizoen zit erop. Het schema voor volgend jaar verschijnt hier zodra het bekend is.</p>';
  if (volgende) vulWkStrook(nr);
}

// In de kaart van de eerstvolgende race: de top drie van het WK, met foto en teamkleur.
async function vulWkStrook(nr) {
  const stand = await haalF1Stand();
  const top = (stand?.tabel ?? []).slice(0, 3);
  const vak = () => (nr === schermNr ? document.getElementById('f1-wk-strook') : null);
  if (!top.length || !vak()) return;
  const teken = (fotos = {}) => {
    if (!vak()) return;
    vak().innerHTML = `<p class="wk-kop">Strijd om het WK</p><ol class="wk-strook">${top
      .map((r) => `<li class="${leesCoureurs().includes(r.code) ? 'is-mijn' : ''}" style="--team:${veilig(r.kleur)}">${coureurBeeld(r, fotos, 'wk-foto')}<span><b>${veilig(r.kort.replace(/^\S+\.\s/, '') || r.naam)}</b><small>${r.positie}e · ${r.punten} pt</small></span></li>`)
      .join('')}</ol>`;
  };
  teken();
  const fotos = await haalCoureurFotos(top.map((r) => r.wiki));
  if (Object.keys(fotos).length) teken(fotos);
}

// De laatste uitslag van de Formule 1: de top drie naast elkaar, de rest van de top tien in te klappen.
function uitslagHtml(u, fotos = {}) {
  const mijnC = leesCoureurs();
  const rondje = (c) => {
    const f = fotos[c.wiki];
    const foto = f && veiligeUrl(f.foto);
    return `<span class="podium-rondje${foto ? ' met-foto' : ''}" style="--team:${veilig(c.kleur)}">${foto ? `<img src="${foto}" alt="" loading="lazy" />` : `<b>${veilig(c.code)}</b>`}${c.vlag ? `<span class="podium-vlag" aria-hidden="true">${c.vlag}</span>` : ''}</span>`;
  };
  const [een, twee, drie, ...rest] = u.coureurs;
  // Foto's van Wikimedia Commons: maker en licentie erbij, zoals de licentie vraagt.
  const credits = [een, twee, drie]
    .filter((c) => c && fotos[c.wiki])
    .map((c) => {
      const f = fotos[c.wiki];
      const pagina = veiligeUrl(f.pagina);
      const tekst = `${veilig(c.naam)}: ${veilig(f.maker)}, ${veilig(f.licentie)}`;
      return pagina && /^https:\/\/commons\.wikimedia\.org\//.test(pagina) ? `<a href="${pagina}" target="_blank" rel="noopener noreferrer">${tekst}</a>` : tekst;
    });
  return `
    <section class="uitslag-kaart">
      <p class="label sport-label uitslag-kop">Formule 1 · Laatste uitslag</p>
      <p class="uitslag-plaats">${veilig(u.plaats || u.race)}</p>
      <p class="uitslag-sessie">${veilig(u.soort)} · Eindstand</p>
      <ol class="podium">${[een, twee, drie]
        .filter(Boolean)
        .map(
          (c) => `
        <li class="${mijnC.includes(c.code) ? 'is-mijn' : ''}">
          <div class="podium-boven"><span class="podium-nr">${c.positie}</span>${rondje(c)}</div>
          <strong>${veilig(c.naam)}</strong>
          <span class="podium-tijd">${veilig(c.tijd)}</span>
        </li>`
        )
        .join('')}</ol>
      ${
        rest.length
          ? `<details class="uitslag-meer"><summary class="stil-link">Top tien ›</summary><ol class="uitslag-lijst">${rest
              .map((c) => `<li class="${mijnC.includes(c.code) ? 'is-mijn' : ''}"><span class="uitslag-nr">${c.positie}</span><span class="uitslag-stip" style="--team:${veilig(c.kleur)}"></span><span class="uitslag-naam">${c.vlag} ${veilig(c.naam)}</span><span class="uitslag-tijd">${veilig(c.tijd)}</span></li>`)
              .join('')}</ol></details>`
          : ''
      }
      <a class="standen-knop stand-f1" href="#/stand/f1">🏆 Stand kampioenschap ›</a>
      <details class="uitslag-bronnen"><summary>Bronnen ›</summary><p>Uitslag: Jolpica F1${credits.length ? `<br />Foto's (Wikimedia Commons): ${credits.join(' · ')}` : ''}</p></details>
    </section>`;
}

// Motorsport: per gekozen raceklasse het eerstvolgende weekend met alle onderdelen, en wat daarna komt.
async function toonMotorsport(nr) {
  const vak = () => (nr === schermNr ? document.getElementById('motor') : null);
  const keuzes = leesMotorKeuzes();
  if (!keuzes.length) {
    // Alleen als je niets volgt een uitleg; volg je de Formule 1, dan geen extra tekst.
    if (vak()) vak().innerHTML = f1Volgen() ? '' : `<p class="leeg">Je volgt nog geen motorsport. Kies in <a href="#/instellingen">Instellingen</a> bij Sport → Motorsport wat je volgt.</p>`;
    return;
  }
  const schema = await haalKlaargezet('motorsport');
  if (!vak()) return;
  if (!schema) {
    vak().innerHTML = '<p class="leeg">Het schema is nu even niet beschikbaar. Probeer het later nog eens.</p>';
    return;
  }
  const mijn = leesSportzenders();
  vak().innerHTML = `${keuzes
    .map((k) => {
      const serie = SERIES[k];
      const [volgende, ...rest] = komendeMotorraces(schema, [k]);
      const zender = serie.zenders.map((z) => zenderChip(z, mijn, true)).join('');
      if (!volgende) return `<section class="motor-serie"><h3 class="label sport-label">${veilig(serie.naam)}</h3><p class="leeg-klein">Het seizoen zit erop. De nieuwe kalender verschijnt hier zodra die bekend is.</p></section>`;
      return `
        <section class="motor-serie">
          <div class="race-volgend livery livery-${k}">
            ${RACE_TEKENING}<span class="livery-merk" aria-hidden="true">${veilig(RACE_MERK[k] ?? '')}</span>
            <p class="race-ronde">${veilig(serie.naam)}${volgende.ronde ? ` · ronde ${volgende.ronde}` : ''}${volgende.reeks ? ` · ${veilig(volgende.reeks)}` : ''} · eerstvolgende</p>
            <h3>${veilig(volgende.naam)}</h3>
            <p class="zacht">${veilig([volgende.plaats, volgende.land].filter(Boolean).join(', '))}</p>
            <ul class="sessies">${volgende.sessies
              .map((x) => `<li class="${/^(Race|Sprintrace)/.test(x.naam) ? 'is-race' : ''}"><span>${veilig(x.naam)}</span><span>${veilig(nlTijd(x))}</span></li>`)
              .join('')}</ul>
            <p class="motor-zender">${zender}</p>
          </div>
          ${
            rest.length
              ? `<ul class="races">${rest
                  .slice(0, 5)
                  .map((r) => `<li><span class="race-nr">${r.ronde ?? ''}</span><span class="race-naam">${veilig(r.naam)}${r.reeks ? ` <span class="zacht">${veilig(r.reeks)}</span>` : ''}</span><span class="race-dag">${veilig(nlTijd(r.sessies.at(-1)))}</span></li>`)
                  .join('')}</ul>`
              : ''
          }
        </section>`;
    })
    .join('')}
    <p class="bron">Bron: TheSportsDB</p>`;
}

// --- Eén acteur ---

// Wat al opgehaald is blijft bewaard zolang de app open is, zodat 'terug' meteen werkt.
const acteurGeladen = new Map();
let acteurScroll = 0;

async function toonActeur(id, { terugNaarPlek = false } = {}) {
  const nr = schermNr;
  if (!leesSleutel()) {
    location.hash = '#/instellingen';
    return;
  }
  const terug = '<header class="kop"><button class="terug" id="terug">‹ Terug</button></header>';
  const koppelTerug = () => document.getElementById('terug').addEventListener('click', () => (binnenApp ? history.back() : (location.hash = '#/films')));
  let acteur = acteurGeladen.get(id);
  if (!acteur) {
    app.innerHTML = `${terug}<p class="bezig">Ophalen…</p>`;
    koppelTerug();
    try {
      acteur = await haalActeur(id);
      acteurGeladen.set(id, acteur);
    } catch (fout) {
      if (nr !== schermNr) return;
      document.querySelector('.bezig').outerHTML =
        fout instanceof SleutelFout
          ? '<p class="leeg">TMDB accepteert je sleutel niet. <a href="#/instellingen">Plak hem opnieuw</a>.</p>'
          : '<p class="leeg">Ophalen lukt nu niet. Heb je internet?</p>';
      return;
    }
  }
  const opLijst = new Map((await alleTitels()).map((t) => [titelSleutel(t), t]));
  if (nr !== schermNr) return;

  const foto = veiligeUrl(posterUrl(acteur.foto, 'w185'));
  const jaar = acteur.geboren.slice(0, 4);
  app.innerHTML = `
    ${terug}
    <section class="acteur-kop">
      ${foto ? `<img src="${foto}" alt="" />` : `<span class="acteur-leeg groot" aria-hidden="true">${veilig(acteur.naam.slice(0, 1))}</span>`}
      <h2>${veilig(acteur.naam)}</h2>
      ${jaar || acteur.plaats ? `<p class="zacht">${[jaar && `Geboren in ${veilig(jaar)}`, acteur.plaats && veilig(acteur.plaats)].filter(Boolean).join(' · ')}</p>` : ''}
    </section>
    <p class="label acteur-label">Speelde in</p>
    ${
      acteur.rollen.length
        ? `${rasterHtml(acteur.rollen, opLijst, (t) => [t.jaar, t.rol].filter(Boolean).map(veilig).join(' · ') || '&nbsp;')}${BRON}`
        : '<p class="leeg">Geen films of series gevonden.</p>'
    }
  `;
  koppelTerug();
  app.querySelectorAll('.raster-titel').forEach((knop) =>
    knop.addEventListener('click', () => {
      acteurScroll = window.scrollY;
      const t = acteur.rollen[Number(knop.dataset.i)];
      toonBevestigen(t, opLijst.get(titelSleutel(t)), { naam: acteur.naam, toon: () => toonActeur(id, { terugNaarPlek: true }) });
    })
  );
  if (terugNaarPlek) window.scrollTo(0, acteurScroll);
}

// --- Eén titel van je lijst ---

async function toonTitel(id, { naarSterren = false, terugNaarPlek = false } = {}) {
  const nr = schermNr;
  const titel = await haalTitel(id);
  if (nr !== schermNr) return;
  if (!titel) {
    location.hash = '#/';
    return;
  }
  const bewaar = async (wijzigingen) => {
    Object.assign(titel, wijzigingen);
    await titelBijwerken(id, wijzigingen);
  };

  app.innerHTML = `
    <header class="kop">
      ${terugKnop('#/films')}
      <button class="link-knop deel-knop" id="samen" aria-expanded="false">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l4 4-1.4 1.4L13 6.8V15h-2V6.8L9.4 8.4 8 7zM5 11h3v2H7v6h10v-6h-1v-2h3v10H5z" /></svg>
        Samen kijken
      </button>
    </header>
    <section class="samen" id="samen-vak" hidden>
      <p class="samen-kop">Nodig iemand uit</p>
      <p class="zacht">Stel eventueel een dag en tijd voor. Je verstuurt het bericht zelf, via WhatsApp, Berichten of mail.</p>
      <div class="samen-wanneer">
        <label>Dag<input type="date" id="samen-datum" min="${vandaag()}" /></label>
        <label>Tijd<input type="time" id="samen-tijd" step="300" /></label>
      </div>
      <p class="samen-voorbeeld" id="samen-voorbeeld"></p>
      <button class="hoofdknop" id="samen-deel">Deel uitnodiging</button>
    </section>
    <section class="bevestig">
      ${posterHtml(titel, 'poster-groot')}
      <h2>${veilig(titel.titel)}</h2>
      <p>${soortJaar(titel)}${titel.origineel && titel.origineel !== titel.titel ? ` · ${veilig(titel.origineel)}` : ''}</p>
      <div class="titel-info" id="titel-info">${titelInfoHtml(titel)}</div>
      ${titel.beschrijving ? `<p class="beschrijving">${veilig(titel.beschrijving)}</p>` : ''}

      <div class="mijn-blok">
        <p class="label">Op mijn lijst</p>
        <div class="keuzes" id="statussen">
          ${STATUSSEN.map((s) => `<button class="keuze" data-s="${s}">${{ Gezien: '✓ Gezien', Gestopt: '× Gestopt' }[s] ?? s}</button>`).join('')}
        </div>
        <div id="voortgang"></div>

        <div id="gezien-deel">
          <p class="label">Mijn oordeel</p>
          <div class="sterren" id="sterren" role="radiogroup" aria-label="Sterren"></div>

          <p class="label" id="datum-label">${titel.status === 'Gestopt' ? 'Gestopt op' : 'Gezien op'}</p>
          <div class="datum-regel">
            <input type="date" id="kijkdatum" value="${veilig(titel.kijkdatum)}" max="${vandaag()}" aria-label="Kijkdatum" />
            <button class="link-knop" id="datum-weg"${titel.kijkdatum ? '' : ' hidden'}>Wissen</button>
          </div>
          <p class="zacht datum-tekst" id="datum-tekst">${titel.kijkdatum ? veilig(datumTekst(titel.kijkdatum)) : 'Nog niet ingevuld'}</p>
        </div>

        <p class="label">Notitie</p>
        <textarea id="notitie" rows="3" placeholder="Bijvoorbeeld: tip van …, of wat je ervan vond">${veilig(titel.notitie)}</textarea>
        <p class="opgeslagen" id="opgeslagen">&nbsp;</p>
      </div>

      <p class="label">Waar kijken</p>
      <div id="diensten" class="diensten">${dienstenHtml(titel, true)}</div>

      <div id="extra">${extraHtml(titel)}</div>

      <div id="lijkt-op"></div>

      <button class="verwijder" id="verwijder">Verwijder van mijn lijst</button>
    </section>
  `;

  // Sterren en kijkdatum horen bij Gezien en Gestopt; bij Wil ik zien blijven ze uit beeld.
  const tekenStatus = () => {
    document.querySelectorAll('#statussen .keuze').forEach((k) => k.classList.toggle('actief', k.dataset.s === titel.status));
    document.getElementById('gezien-deel').hidden = !isAfgerond(titel);
    document.getElementById('datum-label').textContent = titel.status === 'Gestopt' ? 'Gestopt op' : 'Gezien op';
  };
  const tekenSterren = () => {
    document.getElementById('sterren').innerHTML = [1, 2, 3, 4, 5]
      .map(
        (n) =>
          `<button class="ster${titel.sterren >= n ? ' aan' : ''}" data-n="${n}" role="radio" aria-checked="${titel.sterren === n}" aria-label="${n} ${n === 1 ? 'ster' : 'sterren'}">★</button>`
      )
      .join('');
  };
  const tekenDatum = () => {
    document.getElementById('kijkdatum').value = titel.kijkdatum;
    document.getElementById('datum-weg').hidden = !titel.kijkdatum;
    document.getElementById('datum-tekst').textContent = titel.kijkdatum ? datumTekst(titel.kijkdatum) : 'Nog niet ingevuld';
  };
  tekenStatus();
  tekenSterren();
  // Via 'Geef sterren' gekomen: meteen naar de sterren.
  if (naarSterren) document.getElementById('sterren').scrollIntoView({ block: 'center' });
  // Je hebt de titel bekeken: dan is het 'nieuw'-label niet meer nodig.
  if (titel.nieuwBij?.length) bewaar({ nieuwBij: [] });
  verversDiensten(titel, bewaar, nr);
  verversExtra(titel, bewaar, nr);
  toonLijktOp(titel, nr, terugNaarPlek);
  document.getElementById('extra').addEventListener('click', (e) => {
    if (e.target.closest('#trailer-start')) speelTrailer(titel.trailer);
  });
  document.getElementById('titel-info').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-genre]');
    if (!knop) return;
    // Naar het deel van Mijn lijst waar deze titel staat, met dat genre gekozen.
    filmsTab = isAfgerond(titel) ? 'gezien' : 'wil';
    bewaarKeuze('filmsTab', filmsTab);
    soort = 'alle';
    bewaarKeuze('soort', soort);
    categorie = knop.dataset.genre;
    filmsZoek = '';
    location.hash = '#/films';
  });

  document.getElementById('statussen').addEventListener('click', async (e) => {
    const knop = e.target.closest('.keuze');
    if (!knop || knop.dataset.s === titel.status) return;
    const wijziging = statusWijziging(titel, knop.dataset.s);
    await bewaar(wijziging);
    tekenStatus();
    tekenDatum();
    tekenVoortgang();
    // Net op Gezien gezet: de sterren staan er nu, meteen in beeld.
    if (titel.status === 'Gezien' && !titel.sterren) document.getElementById('sterren').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // Waar ben je? Bij series die je nog niet helemaal gezien hebt. Vink je een aflevering af,
  // dan staat de serie op Vandaag bij Verder kijken.
  const tekenVoortgang = () => {
    const vak = document.getElementById('voortgang');
    if (titel.soort !== 'serie' || isAfgerond(titel)) {
      vak.innerHTML = '';
      return;
    }
    const v = titel.voortgang ?? beginVoortgang();
    const seizoenen = titel.seizoenen ?? [];
    const dit = seizoenen.find((x) => x.nr === v.seizoen);
    const volgende = volgendeAflevering(v, seizoenen);
    const opties = (van, tot, gekozen) =>
      Array.from({ length: tot - van + 1 }, (_, i) => van + i)
        .map((n) => `<option value="${n}"${n === gekozen ? ' selected' : ''}>${n}</option>`)
        .join('');
    vak.innerHTML = `
      <p class="label">Waar ben je?</p>
      <p class="voortgang-nu">${
        v.aflevering
          ? `Seizoen ${v.seizoen} · aflevering ${v.aflevering}${dit ? ` van ${dit.afleveringen}` : ''}`
          : `Seizoen ${v.seizoen} · nog niet begonnen`
      }</p>
      ${
        volgende
          ? `<button class="hoofdknop" id="volgende">✓ ${volgende.seizoen !== v.seizoen ? `Seizoen ${volgende.seizoen}, aflevering 1` : `Aflevering ${volgende.aflevering}`} gezien</button>`
          : `<div class="klaar"><p>Je hebt alle afleveringen gezien.</p><button class="hoofdknop" id="naar-gezien">Zet op Gezien</button></div>`
      }
      <div class="voortgang-kies">
        <label>Seizoen ${
          seizoenen.length
            ? `<select id="v-seizoen">${seizoenen.map((x) => `<option value="${x.nr}"${x.nr === v.seizoen ? ' selected' : ''}>${x.nr}</option>`).join('')}</select>`
            : `<input id="v-seizoen" type="number" inputmode="numeric" min="1" value="${v.seizoen}" />`
        }</label>
        <label>Aflevering ${
          dit
            ? `<select id="v-aflevering">${opties(0, dit.afleveringen, v.aflevering)}</select>`
            : `<input id="v-aflevering" type="number" inputmode="numeric" min="0" value="${v.aflevering}" />`
        }</label>
      </div>
      ${titel.voortgang ? '<button class="link-knop" id="niet-verder">Niet meer bij Verder kijken</button>' : ''}`;
    document.getElementById('volgende')?.addEventListener('click', async () => {
      await bewaar({ voortgang: volgende });
      tekenVoortgang();
    });
    document.getElementById('niet-verder')?.addEventListener('click', async () => {
      await bewaar({ voortgang: undefined }); // Dexie haalt een veld met undefined weg
      tekenVoortgang();
      melding('Staat niet meer bij Verder kijken');
    });
    document.getElementById('naar-gezien')?.addEventListener('click', async () => {
      await bewaar(statusWijziging(titel, 'Gezien'));
      tekenStatus();
      tekenDatum();
      tekenVoortgang();
      melding('Op Gezien gezet. Geef hem nog sterren?');
    });
    const kies = async () => {
      const seizoen = Math.max(1, parseInt(document.getElementById('v-seizoen').value, 10) || 1);
      const max = seizoenen.find((x) => x.nr === seizoen)?.afleveringen ?? Infinity;
      // Ander seizoen gekozen: dan begin je daar bij aflevering 0.
      const aflevering = seizoen !== v.seizoen ? 0 : Math.min(max, Math.max(0, parseInt(document.getElementById('v-aflevering').value, 10) || 0));
      await bewaar({ voortgang: { seizoen, aflevering } });
      tekenVoortgang();
    };
    document.getElementById('v-seizoen').addEventListener('change', kies);
    document.getElementById('v-aflevering').addEventListener('change', kies);
  };
  tekenVoortgang();
  toonTitel.tekenVoortgang = tekenVoortgang;

  document.getElementById('sterren').addEventListener('click', async (e) => {
    const knop = e.target.closest('.ster');
    if (!knop) return;
    const n = Number(knop.dataset.n);
    // Nog een keer op dezelfde ster tikken haalt het oordeel weg.
    await bewaar({ sterren: titel.sterren === n ? 0 : n });
    tekenSterren();
  });

  document.getElementById('kijkdatum').addEventListener('change', async (e) => {
    await bewaar({ kijkdatum: e.target.value });
    tekenDatum();
  });
  document.getElementById('datum-weg').addEventListener('click', async () => {
    await bewaar({ kijkdatum: '' });
    tekenDatum();
  });

  // De notitie bewaart vanzelf, kort nadat je stopt met typen.
  const notitie = document.getElementById('notitie');
  const opgeslagen = document.getElementById('opgeslagen');
  let timer;
  const bewaarNotitie = async () => {
    clearTimeout(timer);
    if (notitie.value === titel.notitie) return;
    await bewaar({ notitie: notitie.value });
    opgeslagen.textContent = 'Opgeslagen';
  };
  notitie.addEventListener('input', () => {
    opgeslagen.innerHTML = '&nbsp;';
    clearTimeout(timer);
    timer = setTimeout(bewaarNotitie, 800);
  });
  notitie.addEventListener('blur', bewaarNotitie);
  toonTitel.bewaarOpenstaand = bewaarNotitie;

  // Samen kijken: de uitnodiging met de diensten zoals je ze nu ziet (eigen abonnementen eerst).
  const samenVak = document.getElementById('samen-vak');
  const samenKnop = document.getElementById('samen');
  const uitnodiging = () =>
    uitnodigingTekst(titel, {
      datum: document.getElementById('samen-datum').value,
      tijd: document.getElementById('samen-tijd').value,
      verdeeld: titel.diensten ? verdeelDiensten(titel.diensten, leesKeuzes()) : null,
    });
  const toonVoorbeeld = () => (document.getElementById('samen-voorbeeld').textContent = uitnodiging());
  samenKnop.addEventListener('click', () => {
    samenVak.hidden = !samenVak.hidden;
    samenKnop.setAttribute('aria-expanded', String(!samenVak.hidden));
    if (!samenVak.hidden) toonVoorbeeld();
  });
  samenVak.addEventListener('input', toonVoorbeeld);
  document.getElementById('samen-deel').addEventListener('click', async () => {
    try {
      const uitkomst = await deel(uitnodiging());
      if (uitkomst === 'gekopieerd') melding('Tekst gekopieerd. Plak hem waar je wilt.');
      if (uitkomst === 'gedeeld') {
        samenVak.hidden = true;
        samenKnop.setAttribute('aria-expanded', 'false');
      }
    } catch {
      melding('Delen lukt hier niet');
    }
  });

  document.getElementById('verwijder').addEventListener('click', async () => {
    await bewaarNotitie();
    const kopie = { ...titel };
    await titelVerwijderen(id);
    toonTitel.bewaarOpenstaand = null;
    if (binnenApp) history.back();
    else location.hash = '#/films';
    melding(`"${kopie.titel}" verwijderd`, {
      tekst: 'Ongedaan maken',
      actie: async () => {
        await titelTerugzetten(kopie);
        // Staat je lijst of Vandaag open, dan meteen bijwerken.
        if (['', '#/', '#/films'].includes(location.hash)) route();
      },
    });
  });
}

// --- Instellingen ---

// Keuzetegel met beeld (logo, vlag of teken) en naam, naar het voorbeeld van Sofascore.
// Gewoon een .keuze-knop, zodat aan- en uitzetten precies werkt als voorheen.
function keuzeTegel(data, aan, beeld, naam) {
  return `<button class="keuze keuze-tegel${aan ? ' actief' : ''}" ${data} aria-pressed="${aan}"><span class="keuze-beeld">${beeld}</span><span class="keuze-naam">${veilig(naam)}</span></button>`;
}
const VLAG = { EN: '🏴\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}', SC: '🏴\u{E0067}\u{E0062}\u{E0073}\u{E0063}\u{E0074}\u{E007F}' };
const vlag = (c) => (c === 'NLV' ? vlag('NL') : VLAG[c]) ?? [...c].map((l) => String.fromCodePoint(0x1f1e6 + l.charCodeAt(0) - 65)).join('');
// Oranje: het mannen- en het vrouwenelftal (de Leeuwinnen) krijgen allebei de oranje kaart.
const isOranje = (land) => land === 'NL' || land === 'NLV';
const competitieBeeld = (c) =>
  COMPETITIE_LOGO[c] ? `<img src="https://crests.football-data.org/${COMPETITIE_LOGO[c]}.png" alt="" loading="lazy" />` : `<span class="keuze-teken">${c === 'EC' || c === 'WC' || c === 'UNL' ? '🌍' : '🏆'}</span>`;
const SPORT_TEKEN = { weg: '🚴', veld: '🚲', mtb: '🚵', schaatsen: '⛸️', tennis: '🎾', darten: '🎯', vechtsport: '🥊', kick: '🦵', mma: '🤼', boks: '🥊' };

async function toonClubsKeuze(nr) {
  const schema = await haalVoetbalSchema();
  const vak = nr === schermNr ? document.getElementById('clubs-keuze') : null;
  if (!vak) return;
  if (!schema) {
    vak.innerHTML = '<p class="zacht">Zodra het voetbalschema klaarstaat, kies je hier je clubs.</p>';
    return;
  }
  const per = ploegenPerCompetitie(schema.wedstrijden);
  const gekozen = new Set(leesVoetbalKeuzes().clubs);
  vak.innerHTML = '<input type="search" class="club-zoek" id="club-zoek" placeholder="Zoek een club" autocomplete="off" />' + Object.entries(per)
    .map(
      ([c, ploegen]) => `
      <p class="label clubs-kop" data-kop-van="${c}">${veilig(COMPETITIES[c].naam)}</p>
      <div class="keuzes tegel-keuzes" data-clubs-van="${c}">${ploegen
        .map((p) => keuzeTegel(`data-club="${p.id}"`, gekozen.has(p.id), embleem(p, 'keuze-logo'), p.naam))
        .join('')}</div>`
    )
    .join('') + '<p class="zacht klein">Je ziet ploegen die de komende twee weken spelen. Een club in meerdere competities kies je één keer.</p>';
  // Zoeken: alleen de clubs met die letters, lege competities verdwijnen.
  document.getElementById('club-zoek').addEventListener('input', (e) => {
    const z = e.target.value.trim().toLowerCase();
    for (const groep of vak.querySelectorAll('[data-clubs-van]')) {
      let iets = false;
      for (const k of groep.querySelectorAll('[data-club]')) {
        const ja = !z || k.textContent.toLowerCase().includes(z);
        k.hidden = !ja;
        iets ||= ja;
      }
      groep.hidden = !iets;
      vak.querySelector(`[data-kop-van="${groep.dataset.clubsVan}"]`).hidden = !iets;
    }
  });
  vak.addEventListener('click', (e) => {
    const knop = e.target.closest('[data-club]');
    if (!knop) return;
    const id = /^\d+$/.test(knop.dataset.club) ? Number(knop.dataset.club) : knop.dataset.club;
    gekozen.has(id) ? gekozen.delete(id) : gekozen.add(id);
    vak.querySelectorAll(`[data-club="${id}"]`).forEach((k) => k.classList.toggle('actief', gekozen.has(id)));
    zetVoetbalKeuzes({ ...leesVoetbalKeuzes(), clubs: [...gekozen] });
    document.getElementById('voetbal-stand').textContent = voetbalStand();
  });
}


// Licht of donker. Het wisselen zelf gebeurt in thema.js, dat al laadt vóór de app.
const WEERGAVEN = { donker: 'Altijd donker', avond: "Donker 's avonds", iphone: 'Zoals mijn iPhone', licht: 'Altijd licht' };

function weergave() {
  return onthoud('weergave', 'donker', Object.keys(WEERGAVEN));
}

// Korte stand onder het ingeklapte blok, zodat je zonder openklappen ziet wat je hebt gekozen.
function dienstenStand() {
  const k = Object.values(leesKeuzes());
  const abo = k.filter((x) => x === 'abonnement').length;
  const weg = k.filter((x) => x === 'verbergen').length;
  if (!abo && !weg) return 'Nog niets gekozen';
  return [abo && `${abo} ${abo === 1 ? 'abonnement' : 'abonnementen'}`, weg && `${weg} verborgen`].filter(Boolean).join(' · ');
}

async function toonDienstenKeuze(nr) {
  const vak = () => (nr === schermNr ? document.getElementById('diensten-keuze') : null);
  let alle;
  try {
    alle = await haalAlleDiensten();
  } catch {
    if (vak()) vak().innerHTML = '<p class="zacht">Diensten ophalen lukt nu niet. Heb je internet?</p>';
    return;
  }
  if (!vak()) return;
  const keuzes = leesKeuzes();
  const lijst = beperkDiensten(alle, keuzes);
  const regel = (d) => `
    <li class="dienst-keuze" data-id="${d.id}">
      <span class="dienst-naam">${logoHtml(d)}${veilig(d.naam)}</span>
      <span class="keuzes klein">${Object.entries(KEUZES)
        .map(([k, naam]) => `<button class="keuze${keuzeVan(keuzes, d.id) === k ? ' actief' : ''}" data-keuze="${k}">${naam}</button>`)
        .join('')}</span>
    </li>`;
  vak().innerHTML = `
    <div class="alles-knoppen">
      <button class="keuze" data-alles="verbergen">Verberg alles behalve mijn abonnementen</button>
      <button class="keuze" data-alles="tonen">Toon alles</button>
    </div>
    <ul class="diensten-lijst">${lijst.map(regel).join('')}</ul>`;
  vak().addEventListener('click', (e) => {
    const alles = e.target.closest('[data-alles]');
    if (alles) {
      zetAlleKeuzes(alle.map((d) => d.id), alles.dataset.alles);
      const nu = leesKeuzes();
      vak().querySelectorAll('.dienst-keuze').forEach((li) =>
        li.querySelectorAll('.keuze').forEach((k) => k.classList.toggle('actief', k.dataset.keuze === keuzeVan(nu, Number(li.dataset.id))))
      );
      document.getElementById('diensten-stand').textContent = dienstenStand();
      melding(alles.dataset.alles === 'verbergen' ? 'Alles verborgen behalve je abonnementen' : 'Alle diensten worden weer getoond');
      return;
    }
    const knop = e.target.closest('[data-keuze]');
    if (!knop) return;
    const li = knop.closest('.dienst-keuze');
    zetKeuze(Number(li.dataset.id), knop.dataset.keuze);
    li.querySelectorAll('.keuze').forEach((k) => k.classList.toggle('actief', k === knop));
    document.getElementById('diensten-stand').textContent = dienstenStand();
  });
}

function backupTekst() {
  const laatste = laatsteBackup();
  if (!laatste) return 'Nog geen backup gemaakt.';
  const dagen = dagenSinds(laatste);
  const wanneer = dagen === 0 ? 'vandaag' : dagen === 1 ? 'gisteren' : `${dagen} dagen geleden`;
  return `Laatste backup: ${laatste.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })} (${wanneer}).`;
}

const aantalTekst = (n) => (n === 1 ? '1 titel' : `${n} titels`);

function tvStand(soort) {
  const v = leesTvVoorkeuren()[soort];
  if (!v.length) return 'Geen voorkeur';
  return soort === 'genres' ? v.map((k) => TV_GENRES[k].naam).join(', ') : v.join(', ');
}

// De drie soorten app als grote keuzes, met een eigen beeldje (ook in de welkomststappen).
const SOORT_ICOON = {
  alles: '<svg viewBox="0 0 26 26" aria-hidden="true"><rect x="2" y="5" width="13" height="16" rx="2" class="vlak"/><circle cx="19" cy="13" r="5.5" class="lijn rood"/></svg>',
  films: '<svg viewBox="0 0 26 26" aria-hidden="true"><rect x="5" y="3" width="16" height="20" rx="2" class="vlak"/><path d="M9 8h8" class="lijn donker"/></svg>',
  sport: '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="9" class="lijn"/><path d="M13 4v18" class="lijn"/><circle cx="13" cy="13" r="2.6" class="stip"/></svg>',
};
function appSoortHtml() {
  const nu = appSoort();
  return `<div class="app-soort" data-groep="soort" role="radiogroup" aria-label="Soort app">${Object.entries(APP_SOORTEN)
    .map(
      ([k, x]) => `<button class="soort-optie${k === nu ? ' actief' : ''}" data-app-soort="${k}" role="radio" aria-checked="${k === nu}">
        <span class="soort-icoon">${SOORT_ICOON[k]}</span>
        <span class="soort-wat"><b>${veilig(x.naam)}</b><small>${veilig(x.uitleg)}</small></span>
        <i class="soort-vink" aria-hidden="true"></i>
      </button>`
    )
    .join('')}</div>`;
}
function koppelAppSoort(vak, naWijziging) {
  vak?.addEventListener('click', (e) => {
    const knop = e.target.closest('[data-app-soort]');
    if (!knop || knop.dataset.appSoort === appSoort()) return;
    zetAppSoort(knop.dataset.appSoort);
    for (const k of vak.querySelectorAll('[data-app-soort]')) {
      k.classList.toggle('actief', k === knop);
      k.setAttribute('aria-checked', String(k === knop));
    }
    zetBalk();
    if (sportOpVandaag()) werkExtraWedstrijdenBij();
    naWijziging?.();
  });
}

function fietsenStand() {
  const namen = { weg: 'Wielrennen', veld: 'Veldrijden', mtb: 'Mountainbiken' };
  const k = [...leesFietsKeuzes().map((d) => namen[d]), ...(schaatsenVolgen() ? ['Schaatsen'] : []), ...['tennis', 'darten'].filter(volgSport).map((x) => ANDERE_SPORTEN[x]), ...leesVechtKeuzes().map((d) => VECHT_DELEN[d])];
  return k.length ? k.join(', ') : 'Niets gekozen';
}

// Per sport in Instellingen: volg je hem, en hoeveel sporters je gekozen hebt.
function sportAan(k) {
  return k === 'fietsen' ? leesFietsKeuzes().length > 0 : k === 'vechtsport' ? leesVechtKeuzes().length > 0 : k === 'schaatsen' ? schaatsenVolgen() : volgSport(k);
}
function sportStand(k) {
  if (!sportAan(k)) return 'Niet gevolgd';
  const n = leesSporters()[k === 'fietsen' ? 'wielrennen' : k]?.length ?? 0;
  const delen = k === 'fietsen' ? leesFietsKeuzes().map((d) => ({ weg: 'Weg', veld: 'Veld', mtb: 'MTB' })[d]).join(', ') : k === 'vechtsport' ? leesVechtKeuzes().map((d) => VECHT_DELEN[d]).join(', ') : 'Gevolgd';
  return n ? `${delen} · ${n} ${n === 1 ? 'sporter' : 'sporters'}` : delen;
}

function motorStand() {
  const n = leesCoureurs().length;
  const k = [...(f1Volgen() ? [`Formule 1${n ? ` (${n} ${n === 1 ? 'coureur' : 'coureurs'})` : ''}`] : []), ...leesMotorKeuzes().map((x) => SERIES[x].naam)];
  return k.length ? k.join(', ') : 'Nog niets gekozen';
}

// Korte samenvattingen rechts in een regel van Instellingen.
function voetbalStand() {
  const k = leesVoetbalKeuzes();
  const delen = [
    k.clubs.length ? (k.clubs.length === 1 ? '1 club' : `${k.clubs.length} clubs`) : '',
    ...k.alles.map((c) => COMPETITIES[c]?.kort ?? COMPETITIES[c]?.naam).filter(Boolean),
    ...k.landen.map((c) => VOLG_LANDEN[c]?.naam).filter(Boolean),
  ].filter(Boolean);
  return delen.length ? delen.join(', ') : 'Nog niets gekozen';
}
function tvStandKort() {
  const v = leesTvVoorkeuren();
  const n = v.genres.length + v.omroepen.length;
  return n ? [tvStand('genres'), tvStand('omroepen')].filter((t) => t !== 'Geen voorkeur').join(' · ') : 'Geen voorkeur';
}
function backupKort() {
  const laatste = laatsteBackup();
  if (!laatste) return 'Nog geen backup';
  const dagen = dagenSinds(laatste);
  return dagen === 0 ? 'Vandaag gemaakt' : dagen === 1 ? 'Gisteren gemaakt' : `${dagen} dagen geleden`;
}

// Uitleg en invulveld voor een eigen TMDB-sleutel.
function eigenSleutelFormulier() {
  return `<p>Kijkwijzer haalt titels, posters en waar je iets kunt kijken op bij TMDB, een gratis filmdatabase. Daarvoor heb je een eigen, gratis sleutel nodig. Dat is eenmalig ongeveer vijf minuten werk.</p>
             <details class="uitklap stappen" open>
               <summary><span class="uitklap-kop">Zo vraag je de sleutel aan</span></summary>
               <ol>
                 <li>Maak een gratis account op <a href="https://www.themoviedb.org/signup" target="_blank" rel="noopener noreferrer">themoviedb.org</a> en bevestig je e-mailadres.</li>
                 <li>Ga naar <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer">Instellingen → API</a> en kies <b>Een API-sleutel aanvragen</b> (Create / Request an API key) en dan <b>Developer</b>.</li>
                 <li>Vul het formulier in. Gebruik: <b>persoonlijk</b>. Naam van de app: <b>Kijkwijzer</b>. Adres: <b>${veilig(location.origin + import.meta.env.BASE_URL)}</b>. Omschrijving: <b>Mijn eigen kijklijst</b>.</li>
                 <li>Kopieer daarna op dezelfde pagina het <b>API Read Access Token</b> (een lange tekst die begint met eyJ) en plak het hieronder.</li>
               </ol>
             </details>
             <p class="zacht">De sleutel blijft op deze telefoon en gaat nergens anders heen dan naar TMDB.</p>
             <form id="sleutel-form">
               <textarea id="sleutel-veld" rows="3" placeholder="Plak hier je sleutel" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
               <p class="fout" id="sleutel-fout" hidden></p>
               <button class="hoofdknop" type="submit">Bewaar sleutel</button>
             </form>`;
}

async function toonInstellingen({ welkom = null } = {}) {
  const nr = schermNr;
  const sleutel = leesSleutel();
  const aantal = (await alleTitels()).length;
  if (nr !== schermNr) return;
  app.innerHTML = `
    <header class="kop">${terugKnop('#/')}</header>
    <header class="kop"><h1>Instellingen</h1></header>
    <div class="instellingen">

    <section class="blok profiel-blok">
      <div data-groep="naam" class="kaart profiel-kaart">
        <a class="profiel-knop" href="#/profiel" aria-label="Je profiel" id="profiel-letter">${avatarHtml('avatar-middel')}</a>
        <label class="profiel-naam">
          <span class="zacht klein-label">Je naam</span>
          <input id="naam-veld" value="${veilig(leesNaam())}" maxlength="40" placeholder="Je voornaam" autocomplete="given-name" />
        </label>
      </div>
      <p class="zacht onder-kaart uitleg">Alleen op deze telefoon en in je backup. Hij staat bij je profiel, rechtsboven.</p>
      <p class="label instel-sub">Wat wil je volgen?</p>
      ${appSoortHtml()}
      <p class="zacht onder-kaart uitleg">Wat je niet kiest, verdwijnt uit beeld. Je lijst en keuzes blijven bewaard, ook als je wisselt.</p>
    </section>

    <section class="blok">
      <h2>Vandaag</h2>
      <div class="kaart inrichten-vak" data-groep="vandaag" id="inrichten-instellingen">${inrichtenHtml()}</div>
      <p class="zacht onder-kaart uitleg">Welke blokken je op Vandaag ziet, en in welke volgorde. Dit kan ook onderaan Vandaag zelf.</p>
    </section>

    <section class="blok"${filmsAan() ? '' : ' hidden'}>
      <h2>Kijken</h2>
      <div class="kaart">
      <div data-groep="sleutel">
      <details class="uitklap" id="sleutel-uitklap"${sleutel ? '' : ' open'}>
        <summary><span class="uitklap-kop">TMDB-sleutel</span><span class="zacht uitklap-stand">${eigenSleutel() ? `eigen sleutel, eindigt op ${veilig(sleutel.slice(-4))}` : sleutel ? 'gedeelde sleutel' : 'Nog niet ingesteld'}</span></summary>
        <div class="uitklap-inhoud">
      ${
        eigenSleutel()
          ? `<p><span class="zacht">Je eigen ${soortSleutel(sleutel) === 'token' ? 'Read Access Token' : 'API Key'} · eindigt op ${veilig(sleutel.slice(-4))} · alleen op deze telefoon</span></p>
             <div class="knoppen-rij">
               <button class="tweede-knop" id="sleutel-test">Test de sleutel</button>
               <button class="link-knop" id="sleutel-weg">${heeftGedeeldeSleutel() ? 'Weer de gedeelde gebruiken' : 'Verwijderen'}</button>
             </div>`
          : heeftGedeeldeSleutel()
            ? `<p><span class="zacht">De app gebruikt de gedeelde sleutel. Je hoeft niets te doen.</span></p>
               <div class="knoppen-rij"><button class="tweede-knop" id="sleutel-test">Test de sleutel</button></div>
               <details class="uitklap stappen">
                 <summary><span class="uitklap-kop">Liever je eigen sleutel?</span></summary>
                 ${eigenSleutelFormulier()}
               </details>`
            : eigenSleutelFormulier()
      }
        </div>
      </details>
      </div>
      <div data-groep="diensten">
      ${
        sleutel
          ? `<details class="uitklap" id="diensten-uitklap">
               <summary><span class="uitklap-kop">Streamingdiensten</span><span class="zacht uitklap-stand" id="diensten-stand">${veilig(dienstenStand())}</span></summary>
               <p class="zacht uitklap-uitleg uitleg"><b>Abonnement</b> als je hem hebt, <b>Tonen</b> om hem bij een titel te zien, <b>Verbergen</b> als hij je niet interesseert.</p>
               <div id="diensten-keuze"><p class="zacht">Diensten ophalen…</p></div>
               <p class="zacht klein nieuw-uitleg">Eén keer per dag kijkt de app of titels op Wil ik zien nieuw bij je abonnementen te zien zijn. Je ziet dat op Vandaag.</p>
               <button class="tweede-knop" id="nieuw-nu">Nu controleren</button>
               <p class="zacht klein" id="nieuw-uitkomst" hidden></p>
             </details>`
          : '<p class="rij zacht">Streamingdiensten kies je zodra je TMDB-sleutel is ingesteld.</p>'
      }
      </div>
      <div data-groep="tv">
      <details class="uitklap" id="tv-uitklap">
        <summary><span class="uitklap-kop">Tv-tips</span><span class="zacht uitklap-stand" id="tv-stand">${veilig(tvStandKort())}</span></summary>
        <p class="zacht uitklap-uitleg uitleg">Daar stemt Vanavond op de NPO de tips op af. Nieuws en jeugd worden nooit een tip.</p>
        <p class="label clubs-kop">Genres</p>
        <div class="keuzes" id="tv-genres">${Object.entries(TV_GENRES)
          .map(([k, g]) => `<button class="keuze${leesTvVoorkeuren().genres.includes(k) ? ' actief' : ''}" data-genre="${k}">${veilig(g.naam)}</button>`)
          .join('')}</div>
        <p class="label clubs-kop tv-omroepen-kop">Omroepen</p>
        <div class="keuzes" id="tv-omroepen"><p class="zacht">Omroepen ophalen…</p></div>
      </details>
      </div>
      </div>
    </section>

    <section class="blok"${sportOpVandaag() ? '' : ' hidden'}>
      <h2>Sport</h2>
      <div class="kaart">
      <div data-groep="voetbal">
      <details class="uitklap" id="voetbal-uitklap">
        <summary><span class="uitklap-kop">Voetbal</span><span class="zacht uitklap-stand" id="voetbal-stand">${veilig(voetbalStand())}</span></summary>
        <p class="label clubs-kop">Je clubs</p>
        <p class="zacht uitklap-uitleg uitleg">Van je clubs zie je in Sport alle wedstrijden, in elke competitie.</p>
        <div id="clubs-keuze"><p class="zacht">Clubs ophalen…</p></div>
      
        <p class="label clubs-kop voetbal-meer">Hele competities</p>
        <p class="zacht uitklap-uitleg uitleg">Zet een competitie aan om er álle wedstrijden van te zien.</p>
        <div class="keuzes tegel-keuzes" id="voetbal-alles">${Object.entries(COMPETITIES)
          .filter(([, x]) => !x.landen)
          .map(([c, x]) => keuzeTegel(`data-competitie="${c}"`, leesVoetbalKeuzes().alles.includes(c), competitieBeeld(c), x.naam))
          .join('')}</div>
      
        <p class="label clubs-kop voetbal-meer">Landen en toernooien</p>
        <p class="zacht uitklap-uitleg uitleg">Van je landen zie je de eerstvolgende interland, ook oefen- en kwalificatieduels.</p>
        <div class="keuzes tegel-keuzes" id="voetbal-landen">${Object.entries(VOLG_LANDEN)
          .map(([c, x]) => keuzeTegel(`data-land="${c}"`, leesVoetbalKeuzes().landen.includes(c), `<span class="keuze-shirt">${landShirt(c)}<span class="shirt-vlag">${vlag(c)}</span></span>`, x.naam))
          .join('')}</div>
        <p class="label clubs-kop">Alle wedstrijden van een toernooi</p>
        <div class="keuzes tegel-keuzes" id="voetbal-toernooien">${Object.entries(COMPETITIES)
          .filter(([, x]) => x.landen)
          .map(([c, x]) => keuzeTegel(`data-competitie="${c}"`, leesVoetbalKeuzes().alles.includes(c), competitieBeeld(c), x.naam))
          .join('')}</div>
      
      </details>
      </div>
      <div data-groep="motorsport">
      <details class="uitklap" id="motorsport-uitklap">
        <summary><span class="uitklap-kop">Motorsport</span><span class="zacht uitklap-stand" id="motorsport-stand">${veilig(motorStand())}</span></summary>
        <p class="zacht uitklap-uitleg uitleg">Welke raceklassen volg je? Die staan dan in Sport, op Vandaag en in Deze week.</p>
        <div class="keuzes tegel-keuzes" id="motorsport-keuze">${[['f1', { naam: 'Formule 1' }], ...Object.entries(SERIES)]
          .map(([k, x]) => {
            const aan = k === 'f1' ? f1Volgen() : leesMotorKeuzes().includes(k);
            return keuzeTegel(`data-serie="${k}"`, aan, (k === 'f1' && f1Logo('keuze-merk')) || `<span class="keuze-merk livery-${k}">${veilig(RACE_MERK[k] ?? x.naam)}</span>`, x.naam);
          })
          .join('')}</div>
        <div id="coureurs-blok"${f1Volgen() ? '' : ' hidden'}>
          <p class="label clubs-kop voetbal-meer">Je coureurs</p>
          <p class="zacht uitklap-uitleg uitleg">Je coureurs staan bovenaan Motorsport, met hun plek in het WK en de laatste uitslag, en vallen op in de uitslag en de stand.</p>
          <div id="coureurs-keuze"><p class="zacht">Coureurs ophalen…</p></div>
        </div>
        <p class="zacht klein">${Object.values(SERIES)
          .filter((x) => x.uitleg)
          .map((x) => `${veilig(x.naam)}: ${veilig(x.uitleg)}`)
          .join(' · ')}</p>
      </details>
      </div>
      <div data-groep="fietsen" id="andere-sporten">
      <details class="uitklap" id="fietsen-uitklap">
        <summary><span class="uitklap-kop">Fietsen</span><span class="zacht uitklap-stand" data-stand="fietsen">${veilig(sportStand('fietsen'))}</span></summary>
        <p class="zacht uitklap-uitleg uitleg">Wat je volgt, staat in Sport, op Vandaag en in Deze week.</p>
        <div class="keuzes tegel-keuzes">${Object.keys(FIETS_DELEN)
          .map((k) => keuzeTegel(`data-volg="${k}"`, leesFietsKeuzes().includes(k), `<span class="keuze-teken">${SPORT_TEKEN[k]}</span>`, { weg: 'Wielrennen (weg)', veld: 'Veldrijden', mtb: 'Mountainbiken' }[k]))
          .join('')}</div>
        <div id="wielrennen-blok"${leesFietsKeuzes().length ? '' : ' hidden'}>
          <p class="label clubs-kop voetbal-meer">Je renners</p>
          <p class="zacht uitklap-uitleg uitleg">Is er nieuws over ze, dan staan ze bovenaan Fietsen in Sport, met hun nieuwste kop bij de NOS of Wielerflits.</p>
          <div class="keuzes tegel-keuzes" id="wielrennen-sporters">${sportersTegels('wielrennen')}</div>
        </div>
      </details>
      ${[
        ['schaatsen', 'Schaatsen', 'Je schaatsers', 'Is er nieuws over ze, dan staan ze bovenaan Schaatsen in Sport, met hun nieuwste kop bij de NOS.'],
        ['tennis', 'Tennis', 'Je tennissers', 'Is er nieuws over ze, dan staan ze bovenaan Tennis in Sport, met hun nieuwste kop bij de NOS.'],
        ['darten', 'Darten', 'Je darters', 'Is er nieuws over ze, dan staan ze bovenaan Darten in Sport, met hun nieuwste kop bij de NOS.'],
        ['vechtsport', 'Vechtsport', 'Je vechters', 'Is er nieuws over ze, dan staan ze bovenaan Vechtsport in Sport, met hun nieuwste kop bij de NOS en hun eerstvolgende gevecht als dat in de kalender staat.'],
      ]
        .map(
          ([k, naam, kop, zin]) => `
      <details class="uitklap" id="${k}-uitklap">
        <summary><span class="uitklap-kop">${naam}</span><span class="zacht uitklap-stand" data-stand="${k}">${veilig(sportStand(k))}</span></summary>
        <p class="zacht uitklap-uitleg uitleg">Volg je ${naam.toLowerCase()}, dan staat het in Sport, op Vandaag en in Deze week.</p>
        <div class="keuzes tegel-keuzes">${k === 'vechtsport'
          ? Object.entries(VECHT_DELEN).map(([d, x]) => keuzeTegel(`data-volg="${d}"`, leesVechtKeuzes().includes(d), `<span class="keuze-teken">${VECHT_TEKEN[d]}</span>`, x)).join('')
          : keuzeTegel(`data-volg="${k}"`, sportAan(k), `<span class="keuze-teken">${SPORT_TEKEN[k]}</span>`, `${naam} volgen`)}</div>
        <div id="${k}-blok"${sportAan(k) ? '' : ' hidden'}>
          <p class="label clubs-kop voetbal-meer">${kop}</p>
          <p class="zacht uitklap-uitleg uitleg">${zin}</p>
          <div class="keuzes tegel-keuzes" id="${k}-sporters">${sportersTegels(k)}</div>
        </div>
      </details>`
        )
        .join('')}
      </div>
      <div data-groep="sportzenders">
      <details class="uitklap" id="sportzenders-uitklap">
        <summary><span class="uitklap-kop">Sportzenders</span><span class="zacht uitklap-stand" id="sportzenders-stand">${veilig(leesSportzenders().join(', ') || 'Nog niets gekozen')}</span></summary>
        <p class="zacht uitklap-uitleg uitleg">Dan laat Sport zien wat jij live kunt volgen. NOS valt onder de gewone NPO-zenders.</p>
        <div class="keuzes" id="sportzenders">${SPORTZENDERS.map(
          (z) => `<button class="keuze${leesSportzenders().includes(z) ? ' actief' : ''}" data-zender="${z}" aria-pressed="${leesSportzenders().includes(z)}">${z}</button>`
        ).join('')}</div>
      </details>
      </div>
      <div data-groep="live" class="rij">
        <span><span class="rij-kop">Live standen</span></span>
        <div class="keuzes schakelaar" id="live-standen">
          <button class="keuze${liveAan() ? ' actief' : ''}" data-live-keuze="aan">Aan</button>
          <button class="keuze${liveAan() ? '' : ' actief'}" data-live-keuze="uit">Uit</button>
        </div>
      </div>
      <div data-groep="live" class="rij">
        <span><span class="rij-kop">Afgelopen sport op Vandaag</span></span>
        <div class="keuzes schakelaar" id="afgelopen-sport">
          <button class="keuze${afgelopenTonen() ? ' actief' : ''}" data-afgelopen="tonen">Met uitslag</button>
          <button class="keuze${afgelopenTonen() ? '' : ' actief'}" data-afgelopen="verbergen">Weglaten</button>
        </div>
      </div>
      </div>
    </section>

    <section class="blok" id="over-blok">
      <h2>Over de app</h2>
      <p class="payoff-regel"><strong aria-label="Kijkwijzer">K<b class="ijk" aria-hidden="true"><span>I<i class="oog l"></i></span><span>J<i class="oog r"></i></span></b>KWIJZER</strong> Van aftrap tot aftiteling.</p>
      <div class="kaart">
      <details class="uitklap" id="backup-blok">
        <summary><span class="uitklap-kop">Backup</span><span class="zacht uitklap-stand" id="backup-stand">${veilig(backupKort())}</span></summary>
        <div class="uitklap-inhoud backup-inhoud">
        <p class="backup-status" id="backup-status">${backupTekst()}</p>
        <button class="hoofdknop" id="backup-maken"${aantal ? '' : ' disabled'}>Backup maken</button>
        <label class="tweede-knop bestand-knop">Backup terugzetten
          <input type="file" id="backup-bestand" accept="application/json,.json" hidden />
        </label>
        <div id="terugzet-vak"></div>
        <details class="uitklap uitklap-klein">
          <summary><span class="uitklap-kop">Hoe werkt het?</span></summary>
          <p class="zacht">Je lijst staat alleen op deze telefoon. Tik op Backup maken en kies in het deelmenu <b>Bewaar in Bestanden</b> en dan iCloud Drive of Google Drive, of kies de <b>Drive</b>-app. De telefoon onthoudt de map. Je TMDB-sleutel zit niet in de backup; op een nieuwe telefoon plak je hem opnieuw.</p>
        </details>
        </div>
      </details>
      <div data-groep="weergave">
      <details class="uitklap" id="weergave-uitklap">
        <summary><span class="uitklap-kop">Weergave</span><span class="zacht uitklap-stand" id="weergave-stand">${veilig(WEERGAVEN[weergave()])}</span></summary>
        <div class="uitklap-inhoud">
        <div class="keuzes" id="weergave">
          ${Object.entries(WEERGAVEN)
            .map(([k, naam]) => `<button class="keuze${k === weergave() ? ' actief' : ''}" data-weergave="${k}">${naam}</button>`)
            .join('')}
        </div>
        <p class="zacht klein uitleg">Donker 's avonds: van 20:00 tot 7:00 donker, en altijd als je iPhone op donker staat.</p>
        </div>
      </details>
      </div>
      </div>
      <div class="over-links">
        <button class="link-knop" id="wat-is-nieuw">Wat is nieuw</button>
        <button class="link-knop" id="welkom-opnieuw">Welkomststappen opnieuw doorlopen</button>
      </div>
      ${BRON}
      <p class="versie">Versie van ${__VERSIE__}</p>
    </section>
    </div>
  `;

  // De lijst met diensten pas ophalen als je het blok openklapt.
  document.getElementById('diensten-uitklap')?.addEventListener(
    'toggle',
    (e) => {
      if (e.target.open) toonDienstenKeuze(nr);
    },
    { once: true }
  );

  document.getElementById('nieuw-nu')?.addEventListener('click', async (e) => {
    const knop = e.currentTarget;
    const uitkomst = document.getElementById('nieuw-uitkomst');
    knop.disabled = true;
    knop.textContent = 'Controleren…';
    const n = await controleerNieuw({ nu: true });
    knop.disabled = false;
    knop.textContent = 'Nu controleren';
    uitkomst.hidden = false;
    uitkomst.textContent =
      n === null
        ? 'Kies eerst hierboven bij Diensten aanpassen welke abonnementen je hebt.'
        : n === -1
          ? 'Controleren lukt nu niet. Heb je internet? Probeer het later nog eens.'
          : n
          ? `${n === 1 ? '1 titel is' : `${n} titels zijn`} nieuw bij je diensten. Kijk op Vandaag.`
          : 'Niets nieuws: je titels op Wil ik zien staan nog bij dezelfde diensten.';
  });

  document.getElementById('andere-sporten').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-volg]');
    if (!knop) return;
    const aan = !knop.classList.contains('actief');
    knop.classList.toggle('actief', aan);
    knop.setAttribute('aria-pressed', String(aan));
    const k = knop.dataset.volg;
    if (k in FIETS_DELEN) zetFietsKeuzes([...document.querySelectorAll('#fietsen-uitklap [data-volg].actief')].map((x) => x.dataset.volg));
    else if (k in VECHT_DELEN) zetVechtKeuzes([...document.querySelectorAll('#vechtsport-uitklap [data-volg].actief')].map((x) => x.dataset.volg));
    else bewaarKeuze(k, aan ? 'aan' : 'uit');
    const sport = k in FIETS_DELEN ? 'fietsen' : k in VECHT_DELEN ? 'vechtsport' : k;
    document.querySelector(`[data-stand="${sport}"]`).textContent = sportStand(sport);
    document.getElementById(`${sport === 'fietsen' ? 'wielrennen' : sport}-blok`).hidden = !sportAan(sport);
    laadSportersFotos(nr);
  });
  for (const k of ['fietsen', 'schaatsen', 'tennis', 'darten', 'vechtsport']) {
    document.getElementById(`${k}-uitklap`).addEventListener('toggle', (e) => e.target.open && laadSportersFotos(nr), { once: true });
  }
  for (const id of Object.keys(SPORTERS).map((s) => `${s}-sporters`)) {
    document.getElementById(id).addEventListener('click', (e) => {
      const knop = e.target.closest('[data-sporter]');
      if (!knop) return;
      const aan = !knop.classList.contains('actief');
      knop.classList.toggle('actief', aan);
      knop.setAttribute('aria-pressed', String(aan));
      const sport = knop.dataset.sport;
      zetSporters(sport, [...document.querySelectorAll(`#${sport}-sporters .actief`)].map((k) => k.dataset.sporter));
      const vak = document.querySelector(`[data-stand="${sport === 'wielrennen' ? 'fietsen' : sport}"]`);
      if (vak) vak.textContent = sportStand(sport === 'wielrennen' ? 'fietsen' : sport);
    });
  }

  document.getElementById('motorsport-uitklap').addEventListener('toggle', (e) => e.target.open && !document.getElementById('coureurs-blok').hidden && toonCoureursKeuze(nr), { once: true });
  document.getElementById('coureurs-keuze').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-coureur]');
    if (!knop) return;
    const aan = !knop.classList.contains('actief');
    knop.classList.toggle('actief', aan);
    knop.setAttribute('aria-pressed', String(aan));
    zetCoureurs([...document.querySelectorAll('#coureurs-keuze .actief')].map((k) => k.dataset.coureur));
    document.getElementById('motorsport-stand').textContent = motorStand();
  });
  document.getElementById('motorsport-keuze').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-serie]');
    if (!knop) return;
    const aan = !knop.classList.contains('actief');
    knop.classList.toggle('actief', aan);
    knop.setAttribute('aria-pressed', String(aan));
    if (knop.dataset.serie === 'f1') {
      zetF1Volgen(aan);
      document.getElementById('coureurs-blok').hidden = !aan;
      if (aan && document.querySelector('#coureurs-keuze .zacht')) toonCoureursKeuze(nr);
    }
    else zetMotorKeuzes([...document.querySelectorAll('#motorsport-keuze .actief')].map((k) => k.dataset.serie).filter((k) => k !== 'f1'));
    document.getElementById('motorsport-stand').textContent = motorStand();
  });
  const competitieKlik = (e) => {
    const knop = e.target.closest('[data-competitie]');
    if (!knop) return;
    knop.classList.toggle('actief');
    const k = leesVoetbalKeuzes();
    zetVoetbalKeuzes({ ...k, alles: [...document.querySelectorAll('[data-competitie].actief')].map((x) => x.dataset.competitie) });
    document.getElementById('voetbal-stand').textContent = voetbalStand();
  };
  document.getElementById('voetbal-alles').addEventListener('click', competitieKlik);
  document.getElementById('voetbal-toernooien').addEventListener('click', competitieKlik);
  document.getElementById('voetbal-landen').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-land]');
    if (!knop) return;
    knop.classList.toggle('actief');
    zetVoetbalKeuzes({ ...leesVoetbalKeuzes(), landen: [...document.querySelectorAll('#voetbal-landen .actief')].map((x) => x.dataset.land) });
    document.getElementById('voetbal-stand').textContent = voetbalStand();
  });
  document.getElementById('voetbal-uitklap').addEventListener('toggle', (e) => e.target.open && toonClubsKeuze(nr), { once: true });

  document.getElementById('tv-genres').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-genre]');
    if (!knop) return;
    knop.classList.toggle('actief');
    zetTvVoorkeuren({ ...leesTvVoorkeuren(), genres: [...document.querySelectorAll('#tv-genres .actief')].map((x) => x.dataset.genre) });
    document.getElementById('tv-stand').textContent = tvStandKort();
  });
  // De omroepen komen uit de gids zelf, zodat de lijst altijd klopt.
  document.getElementById('tv-uitklap').addEventListener(
    'toggle',
    async (e) => {
      if (!e.target.open) return;
      const vak = document.getElementById('tv-omroepen');
      const npo = await haalNpo();
      const gekozen = leesTvVoorkeuren().omroepen;
      const alle = [...new Set([...omroepenIn(npo?.programmas ?? []), ...gekozen])].filter((o) => !['NOS', 'NPO', 'NPO Zapp'].includes(o)).sort((a, b) => a.localeCompare(b));
      if (!alle.length) {
        vak.innerHTML = '<p class="zacht">De tv-gids is nu niet beschikbaar. Probeer het later nog eens.</p>';
        return;
      }
      vak.innerHTML = alle.map((o) => `<button class="keuze${gekozen.includes(o) ? ' actief' : ''}" data-omroep="${veilig(o)}">${veilig(o)}</button>`).join('');
      vak.addEventListener('click', (k) => {
        const knop = k.target.closest('[data-omroep]');
        if (!knop) return;
        knop.classList.toggle('actief');
        zetTvVoorkeuren({ ...leesTvVoorkeuren(), omroepen: [...vak.querySelectorAll('.actief')].map((x) => x.dataset.omroep) });
        document.getElementById('tv-stand').textContent = tvStandKort();
      });
    },
    { once: true }
  );

  document.getElementById('sportzenders').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-zender]');
    if (!knop) return;
    const aan = !knop.classList.contains('actief');
    knop.classList.toggle('actief', aan);
    knop.setAttribute('aria-pressed', String(aan));
    zetSportzenders([...document.querySelectorAll('#sportzenders .actief')].map((k) => k.dataset.zender));
    document.getElementById('sportzenders-stand').textContent = leesSportzenders().join(', ') || 'Nog niets gekozen';
  });

  const inrichtVak = document.getElementById('inrichten-instellingen');
  koppelInrichten(inrichtVak, (focus) => {
    inrichtVak.innerHTML = inrichtenHtml();
    if (focus) inrichtVak.querySelector(focus)?.focus();
  });

  document.getElementById('afgelopen-sport').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-afgelopen]');
    if (!knop) return;
    bewaarKeuze('afgelopenSport', knop.dataset.afgelopen);
    document.querySelectorAll('#afgelopen-sport .keuze').forEach((k) => k.classList.toggle('actief', k === knop));
  });
  document.getElementById('live-standen').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-live-keuze]');
    if (!knop) return;
    bewaarKeuze('liveStanden', knop.dataset.liveKeuze);
    document.querySelectorAll('#live-standen .keuze').forEach((k) => k.classList.toggle('actief', k === knop));
  });

  // Andere soort app: Instellingen opnieuw opbouwen, zodat alleen de passende blokken er staan.
  koppelAppSoort(app.querySelector('.instellingen .app-soort'), () => {
    const plek = window.scrollY;
    toonInstellingen().then(() => window.scrollTo(0, plek));
  });

  document.getElementById('weergave').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-weergave]');
    if (!knop) return;
    bewaarKeuze('weergave', knop.dataset.weergave);
    window.kijkThema?.toepassen();
    document.querySelectorAll('#weergave .keuze').forEach((k) => k.classList.toggle('actief', k === knop));
    document.getElementById('weergave-stand').textContent = WEERGAVEN[weergave()];
  });

  // Het deelmenu van de iPhone opent alleen direct na een tik. Daarom maakt de app de backup
  // al klaar zodra dit scherm opent; dan is één tik genoeg. Is hij nog niet klaar, dan eerst
  // klaarmaken en daarna nog een tik.
  const maakKnop = document.getElementById('backup-maken');
  let bestand = null;
  // 'versie' telt de wijzigingen: een bestand dat klaar komt terwijl je al iets anders veranderde,
  // wordt niet gebruikt.
  let versie = 0;
  const klaarmaken = () => {
    const v = versie;
    return maakBackupBestand().then(
      (b) => (bestand = v === versie ? b : null),
      () => (bestand = null)
    );
  };
  if (aantal) klaarmaken();
  // Verandert er iets in Instellingen (diensten, voetbal, weergave…), dan een verse backup
  // klaarmaken, zodat die keuzes er ook in zitten.
  let opnieuw;
  const instellingen = app.querySelector('.instellingen');
  const verversBackup = (e) => {
    if (!aantal || e.target.closest?.('#backup-blok')) return;
    // Meteen het oude bestand vergeten (tik je nu op Backup maken, dan wordt hij vers gemaakt),
    // en na een korte pauze een nieuw klaarmaken.
    versie += 1;
    bestand = null;
    if (!maakKnop.disabled) maakKnop.textContent = 'Backup maken';
    clearTimeout(opnieuw);
    opnieuw = setTimeout(() => {
      if (!maakKnop.disabled && !bestand) klaarmaken();
    }, 300);
  };
  instellingen?.addEventListener('click', verversBackup);
  instellingen?.addEventListener('change', verversBackup);
  instellingen?.addEventListener('input', verversBackup);
  maakKnop.addEventListener('click', async () => {
    if (!bestand) {
      maakKnop.disabled = true;
      maakKnop.textContent = 'Backup klaarmaken…';
      await klaarmaken();
      maakKnop.disabled = false;
      if (!bestand) {
        maakKnop.textContent = 'Backup maken';
        melding('Backup klaarmaken lukte niet. Probeer het nog eens.');
        return;
      }
      maakKnop.textContent = `Bewaar backup (${aantalTekst(aantal)})`;
      return;
    }
    try {
      if (await bewaarBackup(bestand)) {
        maakKnop.textContent = 'Backup maken';
        document.getElementById('backup-status').textContent = backupTekst();
        document.getElementById('backup-stand').textContent = backupKort();
        melding('Backup bewaard');
        bestand = null;
        klaarmaken(); // een verse voor de volgende keer
      }
    } catch {
      melding('Bewaren lukte niet. Probeer het nog eens.');
    }
  });

  document.getElementById('backup-bestand').addEventListener('change', async (e) => {
    const gekozen = e.target.files?.[0];
    e.target.value = '';
    if (!gekozen) return;
    const vak = document.getElementById('terugzet-vak');
    let inhoud;
    try {
      inhoud = await leesBackup(gekozen);
    } catch (fout) {
      vak.innerHTML = `<div class="waarschuwing"><p>${veilig(fout.message)}</p></div>`;
      return;
    }
    const gemaakt = new Date(inhoud.gemaakt).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
    const kop = `<strong>Backup van ${veilig(gemaakt)} met ${aantalTekst(inhoud.titels.length)}</strong><br />`;
    // Terugzetten vervangt alles. Staat er al een lijst, dan eerst nu een backup daarvan
    // (in het afgelopen kwartier), zodat een verkeerd gekozen bestand nooit werk kost.
    const laatste = laatsteBackup();
    if (aantal > 0 && (!laatste || Date.now() - laatste > 15 * 60000)) {
      vak.innerHTML = `
        <div class="waarschuwing">
          <p>${kop}Terugzetten vervangt je huidige lijst van ${aantalTekst(aantal)}. Maak daarom eerst hierboven een backup van je huidige lijst (Backup maken, dan Bewaar backup) en kies daarna dit bestand opnieuw.</p>
          <button class="link-knop" id="annuleer">Sluiten</button>
        </div>`;
      document.getElementById('annuleer').addEventListener('click', () => (vak.innerHTML = ''));
      return;
    }
    vak.innerHTML = `
      <div class="waarschuwing">
        <p>${kop}${aantal ? `Je huidige lijst van ${aantalTekst(aantal)} wordt hierdoor <b>vervangen</b>.` : 'Je lijst is nu leeg.'}</p>
        <button class="gevaar-knop" id="terugzetten">${aantal ? 'Ja, vervang mijn lijst' : 'Terugzetten'}</button>
        <button class="link-knop" id="annuleer">Annuleren</button>
      </div>`;
    document.getElementById('annuleer').addEventListener('click', () => (vak.innerHTML = ''));
    document.getElementById('terugzetten').addEventListener('click', async (k) => {
      k.currentTarget.disabled = true;
      k.currentTarget.textContent = 'Bezig met terugzetten…';
      try {
        const n = await zetBackupTerug(inhoud);
        // Keuzes uit de backup (tabblad, sortering) meteen gebruiken.
        filmsTab = onthoud('filmsTab', 'wil', Object.keys(FILMS_TABS));
        sportTab = leesSportTab();
        soort = onthoud('soort', 'alle', Object.keys(SOORTEN));
        sortering = onthoud('sortering', 'toegevoegd', Object.keys(SORTERINGEN));
        sorteerPerTab = leesSorteerPerTab();
        window.kijkThema?.toepassen();
        location.hash = '#/';
        melding(`${aantalTekst(n)} teruggezet`);
      } catch {
        vak.innerHTML = '<div class="waarschuwing"><p>Terugzetten is mislukt. Je lijst is niet veranderd.</p></div>';
      }
    });
  });

  document.getElementById('sleutel-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const knop = e.submitter;
    const fout = document.getElementById('sleutel-fout');
    const tekst = document.getElementById('sleutel-veld').value.trim();
    const toonFout = (t) => {
      fout.textContent = t;
      fout.hidden = false;
    };
    if (!soortSleutel(tekst)) {
      toonFout('Dit lijkt geen TMDB-sleutel. Kopieer de API Key (32 tekens) of de Read Access Token (begint met eyJ).');
      return;
    }
    knop.disabled = true;
    knop.textContent = 'Controleren…';
    try {
      await testSleutel(tekst);
      bewaarSleutel(tekst);
      melding('Sleutel bewaard');
      location.hash = location.hash.startsWith('#/welkom') ? welkomVolgende('sleutel') : '#/films';
    } catch (f) {
      toonFout(f instanceof SleutelFout ? 'TMDB accepteert deze sleutel niet. Controleer of je hem helemaal hebt gekopieerd.' : 'Controleren lukt nu niet. Heb je internet?');
      knop.disabled = false;
      knop.textContent = 'Bewaar sleutel';
    }
  });

  document.getElementById('sleutel-test')?.addEventListener('click', async () => {
    try {
      await testSleutel(leesSleutel());
      melding('De sleutel werkt');
    } catch (f) {
      melding(f instanceof SleutelFout ? 'TMDB accepteert de sleutel niet' : 'Geen verbinding met TMDB');
    }
  });

  document.getElementById('sleutel-weg')?.addEventListener('click', () => {
    if (!confirm('Sleutel van deze telefoon verwijderen? Je kunt hem daarna opnieuw plakken.')) return;
    wisSleutel();
    route();
  });

  document.getElementById('naam-veld').addEventListener('input', (e) => {
    bewaarKeuze('naam', e.target.value.trim());
    if (!leesProfielFoto()) document.getElementById('profiel-letter').innerHTML = avatarHtml('avatar-middel');
  });
  document.getElementById('welkom-opnieuw').addEventListener('click', () => (location.hash = '#/welkom'));
  document.getElementById('wat-is-nieuw').addEventListener('click', laatWatIsNieuwZien);

  if (welkom) richtInAlsWelkomststap(welkom);
  else klapInstellingenIn();
}

// --- Profiel: je foto, je naam en wat je graag kijkt (zoals in de boekenapp) ---

// Een profielfoto: vierkant uit het midden, 400 bij 400 pixels, als klein plaatje in tekstvorm
// (zo gaat hij gewoon mee in de backup). Via een gewoon plaatje ingelezen, zodat hij rechtop blijft.
async function vierkanteFoto(bestand, maat = 400) {
  const url = URL.createObjectURL(bestand);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const kant = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(maat, kant);
    canvas.getContext('2d').drawImage(img, (img.naturalWidth - kant) / 2, (img.naturalHeight - kant) / 2, kant, kant, 0, 0, canvas.width, canvas.height);
    const tekst = canvas.toDataURL('image/jpeg', 0.85);
    if (!tekst.startsWith('data:image/jpeg')) throw new Error('Foto niet te lezen');
    return tekst;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Je beste titels: gezien, vier of vijf sterren, de hoogste en meest recente eerst.
function besteTitels(titels, soortTitel) {
  return titels
    .filter((t) => t.soort === soortTitel && t.status === 'Gezien' && (t.sterren || 0) >= 4)
    .sort((a, b) => (b.sterren || 0) - (a.sterren || 0) || (b.kijkdatum || '').localeCompare(a.kijkdatum || '') || a.titel.localeCompare(b.titel, 'nl'))
    .slice(0, 15);
}
function besteRij(kop, lijst, leeg) {
  return `<section class="profiel-sectie">
      <h2 class="vak-kop">${veilig(kop)}</h2>
      ${
        lijst.length
          ? `<ul class="beste-rij">${lijst
              .map(
                (t) => `<li><a href="#/titel/${t.id}">${posterHtml(t, 'poster-rij')}<span class="beste-titel">${veilig(t.titel)}</span><span class="beste-sterren" aria-label="${t.sterren} sterren">${'★'.repeat(t.sterren || 0)}</span></a></li>`
              )
              .join('')}</ul>`
          : `<p class="zacht klein">${leeg}</p>`
      }
    </section>`;
}
function leesKijkprofiel() {
  try {
    return localStorage.getItem('kijkprofiel') || '';
  } catch {
    return '';
  }
}

// Profiel, zoals in Uitgelezen: een profielkaart met foto (potloodje om te wijzigen), grote cijfers,
// je favoriete films en series, je clubs en sporters, en onderaan Over jou.
const POTLOOD = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M13.5 6.5l4 4" stroke="currentColor" stroke-width="2.2"/></svg>';
async function toonProfiel() {
  const nr = schermNr;
  const titels = filmsAan() ? await alleTitels() : [];
  if (nr !== schermNr) return;
  const gezien = titels.filter((t) => t.status === 'Gezien');
  const films = gezien.filter((t) => t.soort === 'film').length;
  const series = gezien.filter((t) => t.soort === 'serie').length;
  const vijf = gezien.filter((t) => t.sterren === 5).length;
  const wil = titels.filter((t) => t.status === 'Wil ik zien').length;
  const foto = leesProfielFoto();
  const naam = leesNaam();
  const kijkprofiel = leesKijkprofiel();
  const cijfer = (n, tekst) => `<div class="pf-cijfer"><strong>${n}</strong><span>${tekst}</span></div>`;
  app.innerHTML = `
    <header class="kop">${terugKnop('#/')}</header>
    <section class="profiel pf">
      <div class="pf-kaart">
        <span class="pf-merk" aria-hidden="true">Kijkwijzer<b>.</b></span>
        <div class="avatar-vak">
          ${avatarHtml('avatar-groot')}
          <input type="file" accept="image/*" id="p-foto" hidden />
          ${
            foto
              ? `<button class="foto-bewerk" id="p-foto-bewerk" aria-label="Profielfoto wijzigen" aria-expanded="false">${POTLOOD}</button>`
              : `<label class="foto-bewerk" for="p-foto" aria-label="Profielfoto toevoegen">${POTLOOD}</label>`
          }
        </div>
        ${foto ? `<div class="foto-menu" id="foto-menu" hidden><label class="foto-menu-knop" for="p-foto">Andere foto</label><button class="foto-menu-knop" id="p-foto-weg">Weghalen</button></div>` : ''}
        <div class="pf-wie">
          <h1 id="profiel-naam-kop">${veilig(naam || 'Mijn profiel')}</h1>
          <p>${foto ? '' : '<label for="p-foto" class="pf-foto-tip">Tik op het potloodje voor een foto · </label>'}${filmsAan() ? `${films === 1 ? '1 film' : `${films} films`} en ${series === 1 ? '1 serie' : `${series} series`} gezien` : 'Sportliefhebber'}</p>
        </div>
      </div>
      ${filmsAan() ? `<div class="pf-cijfers">${cijfer(films, 'Films gezien')}${cijfer(series, 'Series gezien')}${cijfer(vijf, 'Vijf sterren')}${cijfer(wil, 'Wil ik zien')}</div>` : ''}
      ${
        filmsAan()
          ? besteRij('Favoriete films', besteTitels(titels, 'film'), 'Geef een film die je zag vier of vijf sterren, dan staat hij hier.') +
            besteRij('Favoriete series', besteTitels(titels, 'serie'), 'Geef een serie die je zag vier of vijf sterren, dan staat hij hier.')
          : ''
      }
      ${sportOpVandaag() ? '<div id="pf-sport"></div>' : ''}
      <details class="pf-over" id="pf-over"${naam || kijkprofiel ? '' : ' open'}>
        <summary><h2 class="vak-kop">Over jou</h2><span class="zacht">${filmsAan() ? 'Naam en wat je graag kijkt' : 'Naam en wat je graag volgt'}</span></summary>
        <label class="veld">Naam<input id="p-naam" value="${veilig(naam)}" maxlength="40" placeholder="Je voornaam" autocomplete="given-name" /></label>
        <label class="veld">${filmsAan() ? 'Wat kijk je graag?' : 'Wat volg je graag?'}<textarea id="p-kijkprofiel" rows="5" maxlength="2000" placeholder="${filmsAan() ? 'Bijvoorbeeld: spannende series uit Scandinavië, films van Christopher Nolan, sportdocumentaires' : 'Bijvoorbeeld: Feyenoord, de klassiekers en de Formule 1'}">${veilig(kijkprofiel)}</textarea></label>
        <p class="zacht klein" id="p-opgeslagen">Alleen op deze telefoon en in je backup.</p>
      </details>
    </section>`;
  if (sportOpVandaag()) vulProfielSport(nr);
  const opgeslagen = document.getElementById('p-opgeslagen');
  let timer;
  const bewaar = () => {
    clearTimeout(timer);
    bewaarKeuze('naam', document.getElementById('p-naam').value.trim());
    bewaarKeuze('kijkprofiel', document.getElementById('p-kijkprofiel').value.trim());
    document.getElementById('profiel-naam-kop').textContent = leesNaam() || 'Mijn profiel';
    opgeslagen.textContent = 'Opgeslagen';
  };
  for (const id of ['p-naam', 'p-kijkprofiel']) {
    const veld = document.getElementById(id);
    veld.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(bewaar, 600);
    });
    veld.addEventListener('blur', bewaar);
  }
  // Het potloodje: zonder foto meteen een foto kiezen, met foto het menu Andere foto / Weghalen.
  document.getElementById('p-foto-bewerk')?.addEventListener('click', (e) => {
    const menu = document.getElementById('foto-menu');
    menu.hidden = !menu.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!menu.hidden));
  });
  document.getElementById('p-foto').addEventListener('change', async (e) => {
    const bestand = e.target.files?.[0];
    if (!bestand) return;
    try {
      bewaarKeuze('profielFoto', await vierkanteFoto(bestand));
    } catch {
      melding('Deze foto kan ik niet lezen. Kies een andere.');
      return;
    }
    melding('Profielfoto bewaard');
    toonProfiel();
  });
  document.getElementById('p-foto-weg')?.addEventListener('click', () => {
    try {
      localStorage.removeItem('profielFoto');
    } catch {
      // Geen opslag: dan blijft hij staan.
    }
    toonProfiel();
  });
}

// Je favoriete clubs, landen en sporters op het profiel, als ronde beelden om opzij te vegen.
async function vulProfielSport(nr) {
  const vak = () => (nr === schermNr ? document.getElementById('pf-sport') : null);
  const keuzes = leesVoetbalKeuzes();
  const codes = leesCoureurs();
  const [schema, stand] = await Promise.all([keuzes.clubs.length ? haalVoetbalSchema().catch(() => null) : null, codes.length ? haalF1Stand().catch(() => null) : null]);
  if (!vak()) return;
  const ploegen = new Map((schema?.wedstrijden ?? []).flatMap((w) => [w.thuis, w.uit]).map((p) => [p.id, p]));
  const clubs = keuzes.clubs.map((id) => ploegen.get(id)).filter(Boolean);
  const coureurs = (stand?.tabel ?? []).filter((r) => codes.includes(r.code));
  const groepen = [
    ['Formule 1', 'Coureurs', coureurs.map((r) => ({ naam: r.naam, wiki: r.wiki, kleur: r.kleur, code: r.code, tab: 'motor' }))],
    ...Object.keys(SPORTERS).map((sport) => [
      { wielrennen: 'Renners', vechtsport: 'Vechters', tennis: 'Tennissers', darten: 'Darters', schaatsen: 'Schaatsers' }[sport],
      null,
      gevolgdeSporters(sport).map((p) => ({ ...sporterAlsRij(p), tab: sport })),
    ]),
  ].map(([a, b, lijst]) => [b ?? a, lijst]).filter(([, lijst]) => lijst.length);
  const alle = groepen.flatMap(([, lijst]) => lijst);
  const fotos = alle.length ? await haalCoureurFotos(alle.map((r) => r.wiki)).catch(() => ({})) : {};
  if (!vak()) return;
  const persoon = (r) => `<li><a href="#/sport" data-naar-tab="${r.tab}">${coureurBeeld(r, fotos, 'pf-foto')}<span>${veilig(r.naam)}</span></a></li>`;
  const rij = (kop, inhoud) => `<div class="pf-groep"><p class="label pf-groep-kop">${kop}</p><ul class="pf-rij">${inhoud}</ul></div>`;
  const iets = clubs.length || keuzes.landen.length || alle.length;
  vak().innerHTML = `
    <section class="profiel-sectie">
      <h2 class="vak-kop">Jouw sport</h2>
      <div class="pf-groepen">
      ${clubs.length ? rij('Clubs', clubs.map((p) => `<li><a href="#/sport" data-naar-tab="voetbal">${embleem(p, 'pf-logo')}<span>${veilig(p.naam)}</span></a></li>`).join('')) : ''}
      ${keuzes.landen.length ? rij('Landen', keuzes.landen.map((c) => `<li><a href="#/sport" data-naar-tab="voetbal"><span class="pf-logo pf-vlag">${vlag(c)}</span><span>${veilig(c === 'NL' ? 'Oranje' : VOLG_LANDEN[c].naam)}</span></a></li>`).join('')) : ''}
      ${groepen.map(([kop, lijst]) => rij(kop, lijst.map(persoon).join(''))).join('')}
      </div>
      ${iets ? '' : '<p class="zacht klein">Nog geen favorieten. Kies je clubs en sporters in Instellingen, bij Sport.</p>'}
      ${fotoCredits(alle, fotos) ? `<details class="fotobronnen"><summary class="stil-link">Fotobronnen ›</summary><p class="bron">Wikimedia Commons: ${fotoCredits(alle, fotos)}</p></details>` : ''}
      <a class="stil-link" href="#/instellingen">Aanpassen in Instellingen ›</a>
    </section>`;
}

// --- Welkom: de eerste keer de app in een paar stappen op jou instellen ---
// De stappen tonen dezelfde onderdelen als Instellingen (met dezelfde knoppen), één thema per keer.
// Draait de app vanaf het beginscherm, of in de browser? (Zoals in de deelbare boekenapp.)
function opBeginscherm() {
  return window.navigator.standalone === true || window.matchMedia?.('(display-mode: standalone)').matches;
}
const opTelefoon = () => /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// In de browser eerst uitleggen hoe je de app op je beginscherm zet: de browser en de app op het
// beginscherm bewaren elk hun eigen gegevens, dus begin je liefst meteen in de app zelf.
let installatieOverslaan = false;
function toonInstalleren() {
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const deelIcoon =
    '<svg class="deel-icoon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l4 4-1.4 1.4L13 6.8V15h-2V6.8L9.4 8.4 8 7z" /><path d="M5 10h4v2H7v8h10v-8h-2v-2h4v12H5z" /></svg>';
  const UITLEG = {
    ios: {
      stappen: [`Tik onderin Safari op de deelknop ${deelIcoon}`, 'Scrol een stukje omlaag en kies <b>Zet op beginscherm</b>', 'Tik op <b>Voeg toe</b> en open Kijkwijzer vanaf je beginscherm'],
      noot: 'Gebruik Safari: in andere browsers op de iPhone ontbreekt deze keuze soms.',
    },
    android: {
      stappen: ['Tik in Chrome rechtsboven op het menu <b>⋮</b>', 'Kies <b>Toevoegen aan startscherm</b> of <b>App installeren</b>', 'Tik op <b>Installeren</b> en open Kijkwijzer vanaf je startscherm'],
      noot: 'Gebruik je Samsung Internet? Tik dan onderin op het menu en kies <b>Pagina toevoegen aan</b> en dan <b>Startscherm</b>.',
    },
  };
  let systeem = iphone ? 'ios' : 'android';
  app.innerHTML = `
    <section class="welkom-stap">
      <p class="welkom-teller">Eerst even dit</p>
      <h1>Zet Kijkwijzer op je beginscherm</h1>
      <p>Dan werkt Kijkwijzer als een gewone app: met één tik open, ook zonder internet.</p>
      <p class="label">Wat voor telefoon heb je?</p>
      <div class="keuzes" id="w-systeem">
        <button class="keuze" data-systeem="ios">iPhone of iPad</button>
        <button class="keuze" data-systeem="android">Android</button>
      </div>
      <div id="w-uitleg"></div>
      <p class="zacht">Begin daarna in de app op je beginscherm.</p>
      <div class="waarschuwing browser-gevolg">
        <p><strong>Ga je toch verder in de browser?</strong> Dan bewaart Kijkwijzer je lijst alleen in deze browser:</p>
        <ul>
          <li>je ziet hem niet terug in de app op je beginscherm;</li>
          <li>Safari wist hem vanzelf als je de site ongeveer een week niet opent;</li>
          <li>in een privévenster is alles weg zodra je het sluit.</li>
        </ul>
      </div>
      <button class="link-knop" id="w-browser">Toch verder in de browser</button>
    </section>`;
  const toon = () => {
    const u = UITLEG[systeem];
    document.querySelectorAll('#w-systeem .keuze').forEach((k) => k.classList.toggle('actief', k.dataset.systeem === systeem));
    document.getElementById('w-uitleg').innerHTML = `<ol class="installatie">${u.stappen.map((x) => `<li>${x}</li>`).join('')}</ol><p class="zacht klein">${u.noot}</p>`;
  };
  toon();
  document.getElementById('w-systeem').addEventListener('click', (e) => {
    const knop = e.target.closest('[data-systeem]');
    if (!knop) return;
    systeem = knop.dataset.systeem;
    toon();
  });
  document.getElementById('w-browser').addEventListener('click', () => {
    installatieOverslaan = true;
    // Al eerder begonnen (via 'Hoe dan?' op Vandaag): terug naar Vandaag; anders de welkomststappen.
    if (welkomGedaan()) location.hash = '#/';
    else toonWelkom('naam');
  });
}

// Wie toch in de browser blijft: een kleine herinnering op Vandaag (alleen op een telefoon).
function browserHtml() {
  if (opBeginscherm() || !opTelefoon()) return '';
  return `
    <div class="herinnering browser-herinnering">
      <p><strong>Je gebruikt Kijkwijzer nu in de browser.</strong> De browser en de app op je beginscherm bewaren elk hun eigen lijst. Zet Kijkwijzer op je beginscherm en open hem daarvandaan.</p>
      <div class="herinnering-knoppen"><a href="#/welkom/installeren">Hoe dan?</a></div>
    </div>`;
}

const WELKOM_STAPPEN = [
  { id: 'naam' },
  {
    id: 'soort',
    titel: 'Wat wil je volgen?',
    uitleg: 'De app richt zich daarnaar: wat je niet kiest, zie je niet. Je kunt dit altijd veranderen in Instellingen.',
    eigen: welkomSoort,
  },
  {
    id: 'sleutel',
    titel: 'Je sleutel voor films en series',
    uitleg: 'Titels, posters en waar je iets kunt kijken komen van TMDB, een gratis filmdatabase.',
    groepen: ['sleutel'],
    nodig: () => welkomZonderSleutel && filmsAan(),
  },
  {
    id: 'diensten',
    titel: 'Welke streamingdiensten heb je?',
    uitleg: 'Tik aan wat je hebt. Dan zie je bij elke film en serie meteen of je hem kunt kijken, en krijg je tips die bij jou te zien zijn.',
    eigen: welkomDiensten,
    nodig: () => filmsAan(),
  },
  {
    id: 'sportzenders',
    titel: 'Waar kijk je sport?',
    uitleg: 'Kies wat je hebt. Dan zie je bij elke wedstrijd of je hem live kunt volgen. Volg je een voetbalclub, land of motorsport, kies die dan ook; dat mag ook later.',
    groepen: ['voetbal', 'motorsport', 'fietsen', 'sportzenders'],
    open: ['sportzenders-uitklap'],
    nodig: () => sportOpVandaag(),
  },
  {
    id: 'tv',
    titel: 'Wat zie je graag op tv?',
    uitleg: 'Daaruit kiest de app elke avond een paar tips voor Vanavond op de NPO. Kies er een paar, of ga gewoon verder.',
    groepen: ['tv'],
    open: ['tv-uitklap'],
    nodig: () => filmsAan(),
  },
  { id: 'klaar' },
];

// Of de sleutelstap meedoet: vastgelegd bij het begin, zodat de teller niet verspringt.
let welkomZonderSleutel = !leesSleutel();

function welkomGedaan() {
  return onthoud('welkomKlaar', '', ['ja']) === 'ja';
}
function welkomAfronden() {
  bewaarKeuze('welkomKlaar', 'ja');
  markeerWatIsNieuw();
  location.hash = '#/';
}
const welkomStappen = () => WELKOM_STAPPEN.filter((st) => !st.nodig || st.nodig());
// De eerstvolgende stap die nog nodig is (de sleutelstap valt weg zodra er een sleutel is).
function welkomVolgende(id) {
  const i = WELKOM_STAPPEN.findIndex((st) => st.id === id);
  const volgende = WELKOM_STAPPEN.slice(i + 1).find((st) => !st.nodig || st.nodig());
  return `#/welkom/${(volgende ?? WELKOM_STAPPEN.at(-1)).id}`;
}
function welkomTeller(id) {
  const stappen = welkomStappen().filter((st) => st.id !== 'klaar');
  const i = stappen.findIndex((st) => st.id === id);
  return `<p class="welkom-teller">Stap ${i + 1} van ${stappen.length}</p>
    <div class="welkom-voortgang"><span style="width:${Math.round(((i + 1) / stappen.length) * 100)}%"></span></div>`;
}

function toonWelkom(id) {
  if (id === 'installeren' || (id === 'naam' && !installatieOverslaan && !opBeginscherm())) return toonInstalleren();
  const stap = WELKOM_STAPPEN.find((st) => st.id === id) ?? WELKOM_STAPPEN[0];
  if (stap.groepen) {
    toonInstellingen({ welkom: stap });
    return;
  }
  if (stap.eigen) {
    const kader = welkomKader(stap);
    app.replaceChildren(kader);
    stap.eigen(kader, schermNr);
    return;
  }
  if (stap.id === 'klaar') {
    const naam = leesNaam();
    app.innerHTML = `
      <section class="welkom-stap welkom-klaar">
        <h1>${naam ? `Klaar, ${veilig(naam)}!` : 'Klaar!'}</h1>
        <p>${filmsAan() ? 'Kijkwijzer staat op jou ingesteld. Zoek je eerste film of serie, of kijk wat er vandaag is.' : 'Kijkwijzer staat op jou ingesteld. Kijk wat er vandaag is, of bekijk het hele schema in Sport.'}</p>
        <p class="zacht">Alles wat je net koos, pas je later aan via het tandwiel rechtsboven.</p>
        ${filmsAan() ? '<a class="hoofdknop" href="#/films" id="welkom-zoek">Zoek een film of serie</a>' : ''}
        <button class="${filmsAan() ? 'tweede-knop' : 'hoofdknop'}" id="welkom-vandaag">Naar Vandaag</button>
      </section>`;
    bewaarKeuze('welkomKlaar', 'ja');
    markeerWatIsNieuw();
    document.getElementById('welkom-vandaag').addEventListener('click', welkomAfronden);
    return;
  }
  welkomZonderSleutel = !leesSleutel();
  app.innerHTML = `
    <section class="welkom-stap">
      ${welkomTeller('naam')}
      <h1>Welkom bij Kijkwijzer</h1>
      <p>Je films, series en sport, rustig op één plek. In een paar korte stappen stel je de app op jou in.</p>
      <label class="veld">Hoe heet je?<input id="welkom-naam" value="${veilig(leesNaam())}" maxlength="40" placeholder="Je voornaam" autocomplete="given-name" enterkeyhint="next" /></label>
      <p class="zacht klein">Je naam blijft op deze telefoon. Hij staat bij je profiel, rechtsboven.</p>
      <button class="hoofdknop" id="welkom-verder">Verder</button>
      <p class="welkom-onder"><a href="#/instellingen/backup">Ik heb een backup</a> · <button class="link-knop" id="welkom-later">Later instellen</button></p>
    </section>`;
  const veld = document.getElementById('welkom-naam');
  const verder = () => {
    bewaarKeuze('naam', veld.value.trim());
    location.hash = welkomVolgende('naam');
  };
  document.getElementById('welkom-verder').addEventListener('click', verder);
  veld.addEventListener('keydown', (e) => e.key === 'Enter' && verder());
  document.getElementById('welkom-later').addEventListener('click', welkomAfronden);
}

// Laat van Instellingen alleen de onderdelen van deze stap zien, met een kop en Verder.
// Instellingen: elk blok (Vandaag, Kijken, Sport, …) in en uit te klappen met een tik op de kop.
// Standaard ingeklapt, zodat je in één oogopslag alles ziet; wat je openklapt, onthoudt de telefoon.
function leesOpenBlokken() {
  try {
    const d = JSON.parse(localStorage.getItem('instellingenOpen') || '[]');
    return Array.isArray(d) ? d : [];
  } catch {
    return [];
  }
}
function klapInstellingenIn() {
  const open = new Set(leesOpenBlokken());
  // Via 'Backup maken' (of 'Ik heb een backup') binnenkomen: dat blok gaat open.
  if (location.hash === '#/instellingen/backup') {
    open.add('Over de app');
    app.querySelector('#backup-blok')?.setAttribute('open', '');
  }
  // Nog geen sleutel (en wel films): dan staat Kijken open, met de sleutel bovenaan.
  if (filmsAan() && !leesSleutel()) open.add('Kijken');
  for (const blok of app.querySelectorAll('.instellingen > section.blok')) {
    const kop = blok.querySelector(':scope > h2');
    if (!kop) continue;
    const naam = kop.textContent.trim();
    const id = `blok-${naam.toLowerCase().replace(/[^a-z]+/g, '-')}`;
    const inhoud = document.createElement('div');
    inhoud.className = 'blok-inhoud';
    inhoud.id = id;
    inhoud.append(...[...blok.childNodes].filter((n) => n !== kop));
    blok.append(inhoud);
    const knop = document.createElement('button');
    knop.className = 'blok-klap';
    knop.setAttribute('aria-controls', id);
    knop.innerHTML = `<span>${veilig(naam)}</span><span class="blok-klap-pijl" aria-hidden="true">›</span>`;
    kop.replaceChildren(knop);
    const zet = (aan) => {
      knop.setAttribute('aria-expanded', String(aan));
      inhoud.hidden = !aan;
      blok.classList.toggle('is-open', aan);
    };
    zet(open.has(naam));
    knop.addEventListener('click', () => {
      const aan = knop.getAttribute('aria-expanded') !== 'true';
      zet(aan);
      const lijst = new Set(leesOpenBlokken());
      if (aan) lijst.add(naam);
      else lijst.delete(naam);
      try {
        localStorage.setItem('instellingenOpen', JSON.stringify([...lijst]));
      } catch {
        // Geen opslag: dan alleen voor nu.
      }
    });
  }
}

function richtInAlsWelkomststap(stap) {
  const groepen = stap.groepen.map((g) => app.querySelector(`[data-groep="${g}"]`)).filter(Boolean);
  for (const details of app.querySelectorAll('[data-groep] details.uitklap')) {
    const hoort = groepen.some((g) => g.contains(details));
    if (hoort && (!stap.open || stap.open.includes(details.id))) details.open = true; // keuzes meteen zichtbaar
  }
  const kader = welkomKader(stap);
  kader.querySelector('.welkom-groepen').append(...groepen);
  app.replaceChildren(kader);
}

// Het kader van een stap: teller, vraag, uitleg, plek voor de keuzes, en Verder.
function welkomKader(stap) {
  const vorige = WELKOM_STAPPEN.slice(0, WELKOM_STAPPEN.findIndex((st) => st.id === stap.id)).filter((st) => !st.nodig || st.nodig()).at(-1);
  const kader = document.createElement('section');
  kader.className = `welkom-stap welkom-${stap.id}`;
  kader.innerHTML = `${welkomTeller(stap.id)}<h1>${veilig(stap.titel)}</h1><p>${stap.uitleg}</p><div class="kaart welkom-groepen"></div>
    <button class="hoofdknop" id="welkom-verder">Verder</button>
    <p class="welkom-onder">${vorige ? `<a href="#/welkom/${vorige.id}">‹ Vorige</a> · ` : ''}<button class="link-knop" id="welkom-later">Rest later instellen</button></p>
    <p class="zacht klein welkom-later-uitleg">Alles kun je later aanpassen via het tandwiel rechtsboven.</p>`;
  kader.querySelector('#welkom-verder').addEventListener('click', () => (location.hash = welkomVolgende(stap.id)));
  kader.querySelector('#welkom-later').addEventListener('click', welkomAfronden);
  return kader;
}

// Streamingdiensten als eenvoudige knoppen: aantikken is Abonnement.
async function welkomDiensten(kader, nr) {
  const vak = kader.querySelector('.welkom-groepen');
  vak.innerHTML = '<p class="zacht welkom-diensten">Diensten ophalen…</p>';
  let lijst;
  try {
    lijst = beperkDiensten(await haalAlleDiensten(), leesKeuzes());
  } catch {
    if (nr === schermNr) vak.innerHTML = '<p class="zacht welkom-diensten">Ophalen lukt nu niet. Ga gerust verder; je kiest ze later in Instellingen.</p>';
    return;
  }
  if (nr !== schermNr) return;
  const keuzes = leesKeuzes();
  vak.innerHTML = `<div class="keuzes welkom-diensten">${lijst
    .map((d) => {
      const aan = keuzeVan(keuzes, d.id) === 'abonnement';
      return `<button class="keuze${aan ? ' actief' : ''}" data-dienst="${d.id}" aria-pressed="${aan}">${veilig(d.naam)}</button>`;
    })
    .join('')}</div>`;
  vak.addEventListener('click', (e) => {
    const knop = e.target.closest('[data-dienst]');
    if (!knop) return;
    const aan = !knop.classList.contains('actief');
    knop.classList.toggle('actief', aan);
    knop.setAttribute('aria-pressed', String(aan));
    zetKeuze(Number(knop.dataset.dienst), aan ? 'abonnement' : 'tonen');
  });
}

// Soort app: drie grote keuzes. De stappen hierna (en de teller) passen zich meteen aan.
function welkomSoort(kader) {
  const vak = kader.querySelector('.welkom-groepen');
  vak.outerHTML = appSoortHtml();
  const keuze = kader.querySelector('.app-soort');
  // Nog nooit gekozen: dan geldt Alles, en dat staat dan ook echt vast.
  if (!onthoud('appSoort', '', Object.keys(APP_SOORTEN))) zetAppSoort(appSoort());
  koppelAppSoort(keuze, () => {
    toonWelkom('soort');
    document.querySelector(`[data-app-soort="${appSoort()}"]`)?.focus();
  });
}

// --- Schermen ---

async function route() {
  schermNr += 1;
  bevestigSluiten = null;
  // Een notitie die nog niet bewaard is, eerst opslaan.
  if (toonTitel.bewaarOpenstaand) {
    await toonTitel.bewaarOpenstaand();
    toonTitel.bewaarOpenstaand = null;
  }
  window.scrollTo(0, 0);
  const titelId = location.hash.match(/^#\/titel\/(\d+)(\/sterren)?$/);
  const acteurId = location.hash.match(/^#\/acteur\/(\d+)$/);
  const verhaalId = location.hash.match(/^#\/verhaal\/([^/]+)$/);
  const f1Uitslag = location.hash.match(/^#\/f1uitslag\/(\d{4})\/(\d+)\/(Kwalificatie|Sprint|Race)$/);
  const standCode = location.hash.match(/^#\/stand\/(DED|CL|PL|BL1|PD|SA|f1|KNVB)$/);
  const welkomStap = location.hash.match(/^#\/welkom(?:\/(\w+))?$/);
  document.body.classList.toggle('welkom-modus', Boolean(welkomStap));
  // Oude adressen (van voor de nieuwe indeling) komen uit bij Mijn lijst.
  if (location.hash === '#/zoek') history.replaceState(null, '', '#/films');
  // Wat niet bij je soort app hoort, is nergens te zien (behalve in Instellingen, waar je wisselt).
  zetBalk();
  if (location.hash === '#/sport' && !sportOpVandaag()) history.replaceState(null, '', '#/');
  if (['#/films', '#/ontdekken', '#/opmaat'].includes(location.hash) && !filmsAan()) history.replaceState(null, '', '#/');
  const plek =
    { '#/films': 'films', '#/ontdekken': 'ontdekken', '#/opmaat': 'opmaat', '#/week': 'week', '#/sport': 'sport', '#/instellingen': 'instellingen', '#/instellingen/backup': 'instellingen', '#/profiel': 'profiel', '#/verhalen': 'vandaag' }[location.hash] || (standCode ? 'stand' : titelId || acteurId ? 'films' : 'vandaag');
  document.querySelectorAll('.balk a').forEach((a) => a.classList.toggle('actief', a.dataset.plek === (['ontdekken', 'opmaat'].includes(plek) ? 'films' : plek === 'stand' ? 'sport' : plek)));
  // Naar een ander tabblad onderin: een openstaande zoekterm vergeten, zodat je bij terugkomen je lijst ziet.
  // (Een titel of acteur openen vanuit het zoeken hoort bij Mijn lijst; dan blijft hij staan.)
  if (!['films', 'ontdekken', 'opmaat', 'stand'].includes(plek)) {
    filmsZoek = '';
    laatsteZoekterm = '';
  }
  if (welkomStap) toonWelkom(welkomStap[1] ?? 'naam');
  else if (location.hash === '#/profiel') toonProfiel();
  else if (location.hash === '#/verhalen') toonVerhalen({ plek: neemTerugPlek() });
  else if (verhaalId) toonVerhaal(decodeURIComponent(verhaalId[1]));
  else if (f1Uitslag) toonF1Uitslag(f1Uitslag[1], f1Uitslag[2], f1Uitslag[3]);
  else if (plek === 'instellingen') toonInstellingen().then(() => location.hash === '#/instellingen/backup' && document.getElementById('backup-blok')?.scrollIntoView());
  else if (plek === 'sport') toonSport();
  else if (plek === 'week') toonWeek();
  else if (standCode) toonStand(standCode[1]);
  else if (titelId) toonTitel(Number(titelId[1]), { naarSterren: Boolean(titelId[2]) });
  else if (acteurId) toonActeur(Number(acteurId[1]));
  else if (plek === 'films') toonFilms();
  else if (plek === 'ontdekken') toonOntdekScherm();
  else if (plek === 'opmaat') toonOpMaat();
  else toonVandaag({ plek: neemTerugPlek() });
}
function neemTerugPlek() {
  const p = terugPlek;
  terugPlek = null;
  return p;
}

// Gaat de app naar de achtergrond, dan een half getypte notitie meteen bewaren.
const bewaarNu = () => toonTitel.bewaarOpenstaand?.();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') bewaarNu();
});
window.addEventListener('pagehide', bewaarNu);

vraagBlijvendeOpslag();
ruimOudeDagenOp();

// Titels van vóór stap 11 hebben nog geen acteurs (en trailer). Die vult de app op de
// achtergrond aan, één voor één, zodat zoeken op acteur voor je hele lijst werkt.
// Alleen deze gegevens worden toegevoegd; je eigen status, sterren en notities blijven zoals ze zijn.
async function vulActeursAan() {
  if (!leesSleutel()) return;
  // Ook titels waarbij de acteurs eerder leeg bleven (hooguit één keer per dag opnieuw).
  const zonder = (await alleTitels()).filter((t) => !t.extraOp || (!t.acteurs?.length && t.extraOp !== vandaag()));
  for (const t of zonder.slice(0, 100)) {
    try {
      await titelBijwerken(t.id, { ...(await haalTrailerEnActeurs(t.soort, t.tmdbId)), extraOp: vandaag() });
    } catch (fout) {
      // Kent TMDB de titel niet meer: niet steeds opnieuw proberen, door met de volgende.
      if (fout?.name === 'NietGevonden') await titelBijwerken(t.id, { extraOp: vandaag() });
      else return; // Geen internet of sleutel geweigerd: de volgende keer verder.
    }
    await new Promise((klaar) => setTimeout(klaar, 300)); // rustig aan richting TMDB
  }
}
setTimeout(async () => {
  await vulActeursAan();
  await controleerNieuw();
}, 3000);
// Bekerwedstrijden en dergelijke van je clubs: los daarvan, want TheSportsDB wil rustig gevraagd worden.
// Ook als de app terug in beeld komt (op de iPhone start hij dan niet opnieuw op).
setTimeout(werkExtraWedstrijdenBij, 1500);
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && werkExtraWedstrijdenBij());

// Op de iPhone blijft de app vaak dagen open in de achtergrond. Komt hij terug op een nieuwe dag,
// dan Vandaag, Deze week en Sport opnieuw opbouwen en de dagelijkse controles opnieuw doen.
let dagBijOpenen = vandaag();
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || vandaag() === dagBijOpenen) return;
  dagBijOpenen = vandaag();
  ruimOudeDagenOp();
  if (['', '#/', '#/week', '#/sport'].includes(location.hash)) route();
  await vulActeursAan();
  await controleerNieuw();
});

// Terug uit een sportverhaal: weer op de plek waar je was (Vandaag of Alle verhalen), niet bovenaan.
let verhaalTerug = null;
let terugPlek = null;
const isVerhaal = (h) => /^#\/(verhaal|f1uitslag)\//.test(h);
const kaleHash = (h) => (h && h !== '#' ? h : '#/');
window.addEventListener('hashchange', (e) => {
  binnenApp = true;
  const van = kaleHash(new URL(e.oldURL).hash);
  const naar = kaleHash(location.hash);
  if (isVerhaal(naar) && !isVerhaal(van)) verhaalTerug = { hash: van, plek: window.scrollY };
  else if (isVerhaal(van) && verhaalTerug?.hash === naar) terugPlek = verhaalTerug.plek;
  route();
});
Promise.resolve(route()).finally(openingNaarApp);

// Wat is nieuw: met een foto van het stadion van je eerste club (of zomaar een), als die er is.
async function laatWatIsNieuwZien() {
  const fotos = await laadSportFotos().catch(() => ({}));
  const clubs = leesVoetbalKeuzes().clubs;
  const f = fotos?.clubs?.[clubs.find((id) => fotos.clubs?.[id]?.foto)] ?? Object.values(fotos?.clubs ?? {}).find((x) => x.foto);
  toonWatIsNieuw({ foto: (f && veiligeUrl(f.foto)) || '' });
}
// Alleen voor wie de app al gebruikte (welkomststappen gedaan), en alleen op Vandaag.
if (welkomGedaan() && moetWatIsNieuwTonen()) {
  setTimeout(() => {
    if (['', '#/'].includes(location.hash) && !document.querySelector('.wn-laag')) laatWatIsNieuwZien();
  }, 2400);
}
