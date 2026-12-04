// Vrije foto's voor het sportgedeelte: het stadion van elke club en elk F1-circuit (Wikidata en
// Wikimedia Commons, met maker en licentie). 's Nachts door GitHub; de app leest public/fotos.json.
// Wat al gevonden is, blijft staan (uit de versie die online staat); alleen nieuwe clubs en
// circuits worden opgezocht. Niets gevonden wordt na 30 dagen opnieuw geprobeerd.
import { readFile, writeFile } from 'node:fs/promises';
import { leesVorige } from './vorige.mjs';
import { stadionFoto, circuitFoto } from '../src/fotos.js';

const MAX_NIEUW = 80; // per nacht, zodat de stap kort blijft
const OPNIEUW = 30 * 86400000;
const wacht = (ms) => new Promise((klaar) => setTimeout(klaar, ms));
const fetcher = (adres) => fetch(adres, { headers: { 'User-Agent': 'Kijkwijzer/1.0 (https://github.com/wfrd1978/kijkwijzer)' }, signal: AbortSignal.timeout(20000) });
const lees = async (naam) => { try { return JSON.parse(await readFile(new URL(`../public/${naam}.json`, import.meta.url), 'utf8')); } catch { return null; } };

const vorige = (await leesVorige('fotos')) ?? {};
const fotos = { clubs: { ...(vorige.clubs ?? {}) }, circuits: { ...(vorige.circuits ?? {}) } };
const nodig = (item) => !item || (!item.foto && Date.now() - Date.parse(item.gezocht ?? 0) > OPNIEUW);

// Clubs uit het schema en de standen.
const clubs = new Map();
for (const w of (await lees('voetbal'))?.wedstrijden ?? []) for (const p of [w.thuis, w.uit]) if (p?.id) clubs.set(String(p.id), p);
for (const s of Object.values((await lees('standen'))?.standen ?? {})) for (const r of s.tabel ?? []) if (r.club?.id) clubs.set(String(r.club.id), r.club);

// Circuits van dit F1-seizoen (Jolpica noemt bij elk circuit de Wikipedia-pagina).
let circuits = [];
for (let poging = 1; poging <= 3 && !circuits.length; poging++) {
  try {
    const d = await (await fetch('https://api.jolpi.ca/ergast/f1/current.json', { signal: AbortSignal.timeout(30000) })).json();
    circuits = (d.MRData?.RaceTable?.Races ?? []).map((r) => r.Circuit).filter(Boolean);
  } catch (fout) {
    console.log(`F1-kalender niet opgehaald, poging ${poging} (${fout.message}).`);
    await wacht(10000);
  }
}

let nieuw = 0;
const zoek = async (soort, id, label, haal) => {
  if (!nodig(fotos[soort][id]) || nieuw >= MAX_NIEUW) return;
  nieuw += 1;
  try {
    const foto = await haal();
    fotos[soort][id] = foto ?? { gezocht: new Date().toISOString() };
    console.log(`${label}: ${foto ? `${foto.plek} (${foto.licentie})` : 'geen vrije foto'}`);
  } catch (fout) {
    console.log(`${label}: niet gelukt (${fout.message})`);
  }
  await wacht(900);
};
for (const c of circuits) {
  const titel = decodeURIComponent(String(c.url ?? '').split('/wiki/')[1] ?? '').replace(/_/g, ' ');
  await zoek('circuits', c.circuitId, c.circuitName, () => circuitFoto(titel, c.Location?.locality ?? c.circuitName, { fetcher }));
}
for (const [id, club] of clubs) await zoek('clubs', id, club.naam, () => stadionFoto([club.vol, club.naam], { fetcher }));
// De naam erbij, zodat de app een club in een nieuwskop kan herkennen.
for (const [id, club] of clubs) if (fotos.clubs[id]?.foto) Object.assign(fotos.clubs[id], { naam: club.naam, vol: club.vol ?? '' });

await writeFile(new URL('../public/fotos.json', import.meta.url), JSON.stringify({ op: new Date().toISOString(), ...fotos }));
const met = (o) => Object.values(o).filter((x) => x.foto).length;
console.log(`fotos.json geschreven: ${met(fotos.clubs)} stadions, ${met(fotos.circuits)} circuits (${nieuw} opgezocht).`);
