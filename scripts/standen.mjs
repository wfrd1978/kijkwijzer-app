// Standen van de voetbalcompetities (football-data.org), elk uur opgehaald door GitHub en klaargezet
// als public/standen.json. De sleutel staat als geheim in GitHub (FOOTBALL_DATA_KEY), niet in de code.
// Bij de Champions League de stand van de competitiefase. Lukt een competitie niet, dan blijft de
// vorige stand van die competitie staan; lukt niets, dan de hele vorige versie (zie vorige.mjs).
import { writeFile } from 'node:fs/promises';
import { houdVorige, leesVorige } from './vorige.mjs';

const SLEUTEL = process.env.FOOTBALL_DATA_KEY;
const COMPETITIES = ['DED', 'CL', 'PL', 'BL1', 'PD', 'SA'];
const WACHT = 7000; // de gratis versie staat 10 vragen per minuut toe

if (!SLEUTEL) {
  console.log('Geen FOOTBALL_DATA_KEY: standen overgeslagen.');
  await houdVorige('standen');
  process.exit(0);
}

const wacht = (ms) => new Promise((klaar) => setTimeout(klaar, ms));
const ploeg = (t) => ({ id: t?.id ?? null, naam: t?.shortName || t?.name || 'Nog onbekend', vol: t?.name ?? '', logo: t?.crest ?? '' });

// Te veel vragen (429, bijvoorbeeld omdat het schema net is opgehaald): één minuut wachten, één keer opnieuw.
async function haal(adres) {
  for (let poging = 1; ; poging++) {
    const antwoord = await fetch(adres, { headers: { 'X-Auth-Token': SLEUTEL }, signal: AbortSignal.timeout(30000) });
    if (antwoord.status === 429 && poging === 1) {
      console.log('Te veel vragen, over een minuut opnieuw.');
      await wacht(61000);
      continue;
    }
    return antwoord;
  }
}

const standen = {};
const vorige = (await leesVorige('standen'))?.standen ?? {};
let gelukt = 0;
for (const [i, code] of COMPETITIES.entries()) {
  if (i) await wacht(WACHT);
  try {
    const antwoord = await haal(`https://api.football-data.org/v4/competitions/${code}/standings`);
    if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
    const data = await antwoord.json();
    const totaal = (data.standings ?? []).find((x) => x.type === 'TOTAL' && !x.group) ?? (data.standings ?? []).find((x) => x.type === 'TOTAL');
    if (!totaal?.table?.length) throw new Error('geen stand');
    standen[code] = {
      speelronde: data.season?.currentMatchday ?? null,
      tabel: totaal.table.map((r) => ({ positie: r.position, club: ploeg(r.team), gespeeld: r.playedGames, winst: r.won, gelijk: r.draw, verlies: r.lost, doelsaldo: r.goalDifference, punten: r.points })),
    };
    gelukt += 1;
    console.log(`Stand ${code}: ${standen[code].tabel.length} clubs`);
  } catch (fout) {
    console.log(`Stand ${code}: niet gelukt (${fout.message})`);
    if (vorige[code]) standen[code] = vorige[code];
  }
}
if (!gelukt) {
  console.log('Geen enkele stand opgehaald: vorige versie behouden.');
  await houdVorige('standen');
  process.exit(0);
}
await writeFile(new URL('../public/standen.json', import.meta.url), JSON.stringify({ op: new Date().toISOString(), standen }));
console.log(`standen.json geschreven: ${Object.keys(standen).length} competities.`);
