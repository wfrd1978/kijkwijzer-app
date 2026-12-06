// Haalt het voetbalschema op bij football-data.org en zet het klaar als public/voetbal.json.
// Draait in GitHub (bij elke push en één keer per dag), met de sleutel als GitHub-geheim
// FOOTBALL_DATA_KEY. De app zelf mag football-data niet rechtstreeks aanroepen.
// Zonder sleutel of bij een storing wordt er niets geschreven en gaat het online zetten gewoon door.
import { writeFile } from 'node:fs/promises';
import { houdVorige, leesVorige } from './vorige.mjs';
import { LANDEN } from '../src/voetbal.js';

const SLEUTEL = process.env.FOOTBALL_DATA_KEY;
// Eredivisie, Champions League, Premier League, Bundesliga, LaLiga, Serie A (gratis bij football-data).
const COMPETITIES = ['DED', 'CL', 'PL', 'BL1', 'PD', 'SA'];
const DAGEN_VOORUIT = 29;
const WACHT = 7000; // de gratis versie staat 10 vragen per minuut toe

if (!SLEUTEL) {
  console.log('Geen FOOTBALL_DATA_KEY: voetbalschema overgeslagen.');
  await houdVorige('voetbal');
  process.exit(0);
}

const dag = (d) => d.toISOString().slice(0, 10);
const van = new Date(Date.now() - 86400000);
const tot = new Date(Date.now() + DAGEN_VOORUIT * 86400000);
const ploeg = (t) => ({ id: t?.id ?? null, naam: t?.shortName || t?.name || 'Nog onbekend', vol: t?.name ?? '', logo: t?.crest ?? '' });

const wacht = (ms) => new Promise((klaar) => setTimeout(klaar, ms));
// Eén competitie ophalen. Te veel vragen (429, bijvoorbeeld omdat de andere app net dezelfde
// sleutel gebruikte): één minuut wachten en het nog één keer proberen.
async function haalCompetitie(code, adres = `https://api.football-data.org/v4/competitions/${code}/matches?dateFrom=${dag(van)}&dateTo=${dag(tot)}`) {
  for (let poging = 1; ; poging++) {
    const antwoord = await fetch(adres, { headers: { 'X-Auth-Token': SLEUTEL }, signal: AbortSignal.timeout(30000) });
    if (antwoord.status === 429 && poging === 1) {
      console.log(`${code}: te veel vragen, over een minuut opnieuw.`);
      await wacht(61000);
      continue;
    }
    return antwoord;
  }
}

const wedstrijden = [];
const mislukt = [];
let gelukt = 0;
for (const [i, code] of COMPETITIES.entries()) {
  if (i) await wacht(WACHT);
  try {
    const antwoord = await haalCompetitie(code);
    if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
    const data = await antwoord.json();
    for (const m of data.matches ?? []) {
      wedstrijden.push({
        id: m.id,
        competitie: code,
        start: m.utcDate,
        status: m.status,
        ronde: m.matchday ?? null,
        fase: m.stage ?? '',
        thuis: ploeg(m.homeTeam),
        uit: ploeg(m.awayTeam),
      });
    }
    gelukt += 1;
    console.log(`${code}: ${data.matches?.length ?? 0} wedstrijden`);
  } catch (fout) {
    console.log(`${code}: niet gelukt (${fout.message})`);
    mislukt.push(code);
  }
}

// Europa League, Conference League en de landentoernooien (Nations League, EK, WK) staan niet in de
// gratis versie van football-data.
// TheSportsDB (gratis, zonder eigen sleutel) geeft per speelronde het hele programma:
// we halen de ronde van de eerstvolgende wedstrijd op, en de ronde daarna.
const TSDB = 'https://www.thesportsdb.com/api/v1/json/123';
// KNVB: de KNVB Beker (4902); ronde 32 = 1/16 finales, daarna 16, 8, 4, 2.
// TD: de Tweede Divisie (5098); daarvan de komende vier speelrondes.
const UEFA = { KNVB: 4902, EL: 4481, ECL: 5071, UNL: 4490, EC: 4502, WC: 4429, TD: 5098 };
const RONDES = { TD: 4 };
const LANDENTOERNOOI = new Set(['UNL', 'EC', 'WC']);
// Bekers: de hele lopende ronde (ook gespeelde duels, met uitslag) voor de bekerpagina in de app.
const BEKERS = new Set(['KNVB']);
const bekers = {};
const score = (x) => (x === null || x === undefined || x === '' ? null : Number(x));
const bekerDuel = (e) => ({
  start: e.strTimestamp ? new Date(`${e.strTimestamp.replace(/Z?$/, '')}Z`).toISOString() : `${e.dateEvent}T12:00:00.000Z`,
  klaar: /finished|FT|AET|PEN/i.test(e.strStatus ?? '') || (score(e.intHomeScore) !== null && new Date(`${e.dateEvent}T23:59:00Z`) < new Date()),
  strafschoppen: /PEN/i.test(e.strStatus ?? ''),
  thuis: { naam: e.strHomeTeam, logo: e.strHomeTeamBadge || '', score: score(e.intHomeScore) },
  uit: { naam: e.strAwayTeam, logo: e.strAwayTeamBadge || '', score: score(e.intAwayScore) },
});
const tsdbPloeg = (id, naam, logo, vol = naam) => ({ id: id ? `tsdb-${id}` : null, naam: naam || 'Nog onbekend', vol: vol || '', logo: logo || '' });
async function haalTsdb(pad, poging = 1) {
  await wacht(2100); // rustig aan: de gratis versie staat niet veel vragen per minuut toe
  const antwoord = await fetch(`${TSDB}/${pad}`, { signal: AbortSignal.timeout(30000) });
  // Te veel vragen: een minuut wachten en het opnieuw proberen (hooguit twee keer).
  if (antwoord.status === 429 && poging <= 2) {
    console.log('TheSportsDB: te veel vragen, over een minuut opnieuw.');
    await wacht(65000);
    return haalTsdb(pad, poging + 1);
  }
  if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
  return antwoord.json();
}
// Vangnet: OpenLigaDB (gratis, open) heeft beide competities compleet, maar met Duitse clubnamen
// en zonder bruikbare logo's. Alleen gebruikt als TheSportsDB een ronde niet helemaal geeft
// (de gratis versie geeft hooguit 50 wedstrijden per ronde, en voorrondes tellen mee).
const OPENLIGA = { EL: 'uel', ECL: 'uecl' };
const NAAMFIX = [
  [/^FC Twente Enschede$/, 'FC Twente'], [/^Ajax Amsterdam$/, 'Ajax'], [/^PSV Eindhoven$/, 'PSV'], [/^Feyenoord Rotterdam$/, 'Feyenoord'], [/^AZ Alkmaar$/, 'AZ'],
  [/^AC Mailand$/, 'AC Milan'], [/^Inter Mailand$/, 'Inter'], [/^AS Rom$/, 'AS Roma'], [/^Lazio Rom$/, 'Lazio'], [/^SSC Neapel$/, 'Napoli'], [/^AC Florenz$/, 'Fiorentina'],
  [/^Atalanta Bergamo$/, 'Atalanta'], [/^Roter Stern Belgrad$/, 'Red Star Belgrade'], [/^ZSKA /, 'CSKA '], [/^FC Kopenhagen$/, 'FC Copenhagen'],
  [/^Sporting Lissabon$/, 'Sporting CP'], [/^Benfica Lissabon$/, 'Benfica'], [/^Celtic Glasgow$/, 'Celtic'], [/^Glasgow Rangers$/, 'Rangers'],
  [/Belgrad$/, 'Belgrade'], [/Tiflis$/, 'Tbilisi'], [/Bukarest$/, 'Bucharest'], [/Prag$/, 'Prague'], [/Warschau$/, 'Warsaw'], [/Kiew$/, 'Kyiv'], [/ F\.C\.$/, ''],
];
const nlNaam = (naam) => NAAMFIX.reduce((n, [patroon, vervang]) => n.replace(patroon, vervang), (naam ?? '').trim()) || 'Nog onbekend';
async function haalOpenLiga(code, seizoen) {
  const antwoord = await fetch(`https://api.openligadb.de/getmatchdata/${OPENLIGA[code]}${seizoen}/${seizoen}`, { signal: AbortSignal.timeout(30000) });
  if (!antwoord.ok) throw new Error(`OpenLigaDB status ${antwoord.status}`);
  return (await antwoord.json())
    .filter((m) => m.matchDateTimeUTC && new Date(m.matchDateTimeUTC) >= van && new Date(m.matchDateTimeUTC) <= tot)
    .map((m) => ({
      id: `oldb-${m.matchID}`,
      competitie: code,
      start: new Date(m.matchDateTimeUTC).toISOString(),
      status: m.matchIsFinished ? 'FINISHED' : 'TIMED',
      ronde: m.group?.groupOrderID ?? null,
      fase: '',
      thuis: { id: null, naam: nlNaam(m.team1?.teamName), vol: nlNaam(m.team1?.teamName), logo: '' },
      uit: { id: null, naam: nlNaam(m.team2?.teamName), vol: nlNaam(m.team2?.teamName), logo: '' },
    }));
}

// Logo's voor wedstrijden uit OpenLigaDB (die heeft geen bruikbare): op naam opzoeken bij de clubs
// die TheSportsDB al gaf, in de vorige versie van het schema, of (hooguit 15 per nacht) los opzoeken.
const STOPWOORDEN = new Set(['fc', 'fk', 'sc', 'ac', 'afc', 'cf', 'club', 'the', 'of', 'de', 'sk', 'nk', 'if', 'aif', 'bk', 'kaa', 'as', 'sv', 'hnk', 'gnk', 'ss', 'calcio', 'football']);
const woordenVan = (naam) =>
  (naam ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !STOPWOORDEN.has(w));
const logos = []; // [{ naam, woorden, logo, bron }]; bron 'ronde' = clubs uit dezelfde competitie
function onthoudLogo(naam, logo, bron = 'ronde') {
  if (naam && /^https:\/\//.test(logo ?? '') && !logos.some((x) => x.naam === naam)) logos.push({ naam, woorden: woordenVan(naam), logo, bron });
}
// Clubs uit dezelfde competitie: de naam van de een zit helemaal in die van de ander ('Braga' in
// 'Sporting Braga'); bij twijfel (twee even goede) geen logo. Andere clubs alleen bij precies dezelfde woorden.
function vindLogo(naam) {
  const eigen = woordenVan(naam);
  if (!eigen.length) return '';
  const zelfde = logos.find((x) => x.woorden.length === eigen.length && x.woorden.every((w) => eigen.includes(w)));
  if (zelfde) return zelfde.logo;
  const passend = logos
    .filter((x) => x.bron === 'ronde' && x.woorden.length)
    .filter((x) => x.woorden.every((w) => eigen.includes(w)) || eigen.every((w) => x.woorden.includes(w)))
    .map((x) => ({ x, n: x.woorden.filter((w) => eigen.includes(w)).length }))
    .sort((a, b) => b.n - a.n);
  if (!passend.length || (passend[1] && passend[1].n === passend[0].n)) return '';
  return passend[0].x.logo;
}
let zoekTegoed = 15;
async function zoekLogo(naam) {
  if (zoekTegoed <= 0) return '';
  zoekTegoed -= 1;
  try {
    const team = ((await haalTsdb(`searchteams.php?t=${encodeURIComponent(naam)}`)).teams ?? []).find((t) => t.strSport === 'Soccer');
    const logo = team?.strBadge ?? '';
    onthoudLogo(naam, logo, 'vorig');
    return logo;
  } catch {
    return '';
  }
}
for (const w of (await leesVorige('voetbal'))?.wedstrijden ?? []) for (const p of [w.thuis, w.uit]) onthoudLogo(p?.naam, p?.logo, 'vorig');
async function vulLogosAan(lijst) {
  for (const w of lijst) {
    for (const p of [w.thuis, w.uit]) {
      if (p.logo || p.naam === 'Nog onbekend') continue;
      p.logo = vindLogo(p.naam) || (await zoekLogo(p.naam));
    }
  }
}

for (const [code, liga] of Object.entries(UEFA)) {
  try {
    const eerst = (await haalTsdb(`eventsnextleague.php?id=${liga}`)).events?.[0];
    // Beker zonder komende wedstrijden: de laatst gespeelde ronde laten zien.
    if (BEKERS.has(code)) {
      const basis = eerst ?? (await haalTsdb(`eventspastleague.php?id=${liga}`)).events?.[0];
      if (basis) {
        const r = Number(basis.intRound);
        const duels = ((await haalTsdb(`eventsround.php?id=${liga}&r=${r}&s=${encodeURIComponent(basis.strSeason)}`)).events ?? []).map(bekerDuel).sort((a, b) => a.start.localeCompare(b.start));
        bekers[code] = { seizoen: basis.strSeason, ronde: r, duels };
        console.log(`${code}: ronde ${r} met ${duels.length} duels voor de bekerpagina`);
      }
    }
    if (!eerst) {
      console.log(`${code}: geen wedstrijden gepland`);
      gelukt += 1;
      continue;
    }
    const ronde = Number(eerst.intRound);
    const gezien = new Set();
    const hier = [];
    for (const r of Array.from({ length: RONDES[code] ?? 2 }, (_, i) => ronde + i)) {
      for (const e of (await haalTsdb(`eventsround.php?id=${liga}&r=${r}&s=${encodeURIComponent(eerst.strSeason)}`)).events ?? []) {
        onthoudLogo(e.strHomeTeam, e.strHomeTeamBadge);
        onthoudLogo(e.strAwayTeam, e.strAwayTeamBadge);
        if (!e.strTimestamp || gezien.has(e.idEvent)) continue;
        const start = new Date(`${e.strTimestamp.replace(/Z?$/, '')}Z`);
        if (start < van || start > tot) continue;
        gezien.add(e.idEvent);
        hier.push({
          id: `tsdb-${e.idEvent}`,
          competitie: code,
          start: start.toISOString(),
          status: /finished|FT|AET|PEN/i.test(e.strStatus ?? '') ? 'FINISHED' : 'TIMED',
          ronde: r,
          fase: '',
          // Landen met hun Nederlandse naam ('Turkey' → 'Turkije').
          // (de Engelse naam blijft als volledige naam, voor de live standen).
          thuis: tsdbPloeg(e.idHomeTeam, LANDENTOERNOOI.has(code) ? LANDEN[e.strHomeTeam] ?? e.strHomeTeam : e.strHomeTeam, e.strHomeTeamBadge, e.strHomeTeam),
          uit: tsdbPloeg(e.idAwayTeam, LANDENTOERNOOI.has(code) ? LANDEN[e.strAwayTeam] ?? e.strAwayTeam : e.strAwayTeam, e.strAwayTeamBadge, e.strAwayTeam),
        });
      }
    }
    // Zit de eerstvolgende wedstrijd er niet bij terwijl hij binnen het venster valt, dan was de
    // ronde niet compleet: dan het programma van OpenLigaDB gebruiken.
    const eerstStart = new Date(`${eerst.strTimestamp?.replace(/Z?$/, '')}Z`);
    if (OPENLIGA[code] && eerstStart >= van && eerstStart <= tot && !gezien.has(eerst.idEvent)) {
      const reserve = await haalOpenLiga(code, String(eerst.strSeason).slice(0, 4));
      await vulLogosAan(reserve);
      wedstrijden.push(...reserve);
      const zonder = reserve.flatMap((w) => [w.thuis, w.uit]).filter((p) => !p.logo).length;
      console.log(`${code}: ronde niet compleet bij TheSportsDB; ${reserve.length} wedstrijden (OpenLigaDB), ${zonder} clubs zonder logo`);
    } else {
      wedstrijden.push(...hier);
      console.log(`${code}: ${hier.length} wedstrijden (TheSportsDB)`);
    }
    gelukt += 1;
  } catch (fout) {
    console.log(`${code}: niet gelukt (${fout.message})`);
    mislukt.push(code);
  }
}

// Vrouwen Eredivisie (november 2026): het programma van ESPN, per dag (een hele periode in één keer
// weigert ESPN). Het scorebord is geen officieel aangeboden dienst (bewuste keuze van de eigenaar,
// zoals bij de live standen); lukt het niet, dan blijft de vorige versie staan.
try {
  const hier = [];
  for (let d = new Date(van); d <= tot; d = new Date(d.getTime() + 86400000)) {
    const datum = dag(d).replaceAll('-', '');
    const antwoord = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/ned.w.1/scoreboard?dates=${datum}`, { signal: AbortSignal.timeout(30000) });
    if (!antwoord.ok) throw new Error(`ESPN status ${antwoord.status}`);
    for (const e of (await antwoord.json()).events ?? []) {
      const c = e.competitions?.[0]?.competitors ?? [];
      const ploeg = (kant) => {
        const t = c.find((x) => x.homeAway === kant)?.team ?? {};
        const naam = nlNaam(String(t.displayName ?? '').replace(/\s+(Women|Vrouwen|W)$/i, ''));
        return { id: null, naam, vol: t.displayName ?? naam, logo: /^https:\/\//.test(t.logo ?? '') ? t.logo : '' };
      };
      const start = new Date(e.date);
      if (Number.isNaN(start.getTime()) || start < van || start > tot) continue;
      hier.push({ id: `espn-${e.id}`, competitie: 'VED', start: start.toISOString(), status: e.status?.type?.completed ? 'FINISHED' : 'TIMED', ronde: null, fase: '', thuis: ploeg('home'), uit: ploeg('away') });
    }
    await new Promise((klaar) => setTimeout(klaar, 400)); // rustig aan
  }
  wedstrijden.push(...hier);
  console.log(`VED: ${hier.length} wedstrijden (ESPN)`);
  gelukt += 1;
} catch (fout) {
  console.log(`VED: niet gelukt (${fout.message})`);
  mislukt.push('VED');
}

if (!gelukt) {
  console.log('Geen enkele competitie opgehaald: voetbal.json niet opnieuw geschreven.');
  await houdVorige('voetbal');
  process.exit(0);
}
// Competities die nu niet lukten: aanvullen uit de versie die online staat, zodat er geen gat valt.
if (mislukt.length) {
  const vorige = await leesVorige('voetbal');
  const aangevuld = (vorige?.wedstrijden ?? []).filter((w) => mislukt.includes(w.competitie));
  wedstrijden.push(...aangevuld);
  console.log(`Aangevuld uit de vorige versie: ${aangevuld.length} wedstrijden (${mislukt.join(', ')}).`);
  for (const code of mislukt) if (BEKERS.has(code) && !bekers[code] && vorige?.bekers?.[code]) bekers[code] = vorige.bekers[code];
}
wedstrijden.sort((a, b) => a.start.localeCompare(b.start));
await writeFile(new URL('../public/voetbal.json', import.meta.url), JSON.stringify({ op: new Date().toISOString(), van: dag(van), tot: dag(tot), wedstrijden, bekers }));
console.log(`voetbal.json geschreven: ${wedstrijden.length} wedstrijden.`);
