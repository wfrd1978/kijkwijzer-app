// Wielerkalender: de grote koersen met waar ze in Nederland te zien zijn.
// Geen enkele gratis bron geeft dit, dus deze lijst wordt per seizoen met de hand bijgewerkt.
// Data: UCI WorldTour-kalender 2027 (bevestigd oktober 2026). Zenders: gecontroleerd oktober 2026;
// 'zeker: false' = nog niet bevestigd, in de app als 'onder voorbehoud'.

export const WIELRENNEN = {
  seizoen: 2027,
  gecontroleerd: 'oktober 2026',
  koersen: [
    { naam: 'Omloop Nieuwsblad', van: '2027-02-27', soort: 'Klassieker', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'Strade Bianche', van: '2027-03-06', soort: 'Klassieker', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'Parijs-Nice', van: '2027-03-07', tot: '2027-03-14', soort: 'Etappekoers', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'Tirreno-Adriatico', van: '2027-03-08', tot: '2027-03-14', soort: 'Etappekoers', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'Milaan-Sanremo', van: '2027-03-20', soort: 'Monument', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'E3 Saxo Classic', van: '2027-03-26', soort: 'Klassieker', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'Gent-Wevelgem (In Flanders Fields)', van: '2027-03-28', soort: 'Klassieker', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'Dwars door Vlaanderen', van: '2027-03-31', soort: 'Klassieker', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'Ronde van Vlaanderen', van: '2027-04-04', soort: 'Monument', zenders: [{ naam: 'HBO Max', zeker: true }, { naam: 'NOS', zeker: false }] },
    { naam: 'Parijs-Roubaix', van: '2027-04-11', soort: 'Monument', zenders: [{ naam: 'HBO Max', zeker: true }, { naam: 'NOS', zeker: false }] },
    { naam: 'Amstel Gold Race', van: '2027-04-18', soort: 'Klassieker', zenders: [{ naam: 'HBO Max', zeker: true }, { naam: 'NOS', zeker: false }] },
    { naam: 'Waalse Pijl', van: '2027-04-21', soort: 'Klassieker', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'Luik-Bastenaken-Luik', van: '2027-04-25', soort: 'Monument', zenders: [{ naam: 'HBO Max', zeker: true }, { naam: 'NOS', zeker: false }] },
    { naam: "Giro d'Italia", van: '2027-05-08', tot: '2027-05-30', soort: 'Grote ronde', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'Tour de France', van: '2027-07-02', tot: '2027-07-25', soort: 'Grote ronde', zenders: [{ naam: 'NOS', zeker: true }, { naam: 'HBO Max', zeker: true }] },
    { naam: 'WK wielrennen (Haute-Savoie)', van: '2027-08-24', tot: '2027-09-05', soort: 'WK', zenders: [{ naam: 'NOS', zeker: false }, { naam: 'HBO Max', zeker: false }], noot: 'Datum van de wegrit volgt nog.' },
    { naam: 'Vuelta a España', van: '2027-09-04', tot: '2027-09-26', soort: 'Grote ronde', zenders: [{ naam: 'HBO Max', zeker: true }] },
    { naam: 'Ronde van Lombardije', van: '2027-10-09', soort: 'Monument', zenders: [{ naam: 'HBO Max', zeker: true }] },
  ],
};

// Koersen die nog komen of nu bezig zijn.
export function komendeKoersen(koersen, vandaag) {
  return koersen.filter((k) => (k.tot ?? k.van) >= vandaag);
}

// Kun je hem live volgen met je eigen zenders? 'ja' (zeker), 'misschien' (onder voorbehoud) of 'nee'.
export function kanIkKijken(koers, mijnZenders) {
  const mijn = koers.zenders.filter((z) => mijnZenders.includes(z.naam));
  if (mijn.some((z) => z.zeker)) return 'ja';
  return mijn.length ? 'misschien' : 'nee';
}

// '27 feb' of '8 – 30 mei'.
export function koersDatum(k) {
  const opmaak = (d, metMaand) =>
    new Date(`${d}T12:00:00Z`).toLocaleDateString('nl-NL', metMaand ? { day: 'numeric', month: 'short' } : { day: 'numeric' });
  if (!k.tot) return opmaak(k.van, true);
  const zelfdeMaand = k.van.slice(0, 7) === k.tot.slice(0, 7);
  return `${opmaak(k.van, !zelfdeMaand)} – ${opmaak(k.tot, true)}`;
}

// --- Veldrijden en mountainbiken (november 2026) ---
// Ook met de hand bijgewerkt. Veldrijden: de wereldbeker, en sinds 12 december 2026 (keuze van de eigenaar)
// ook de Superprestige, de X²O Trofee, de HG Cross (voorheen Exact Cross), het NK en het WK.
// Bronnen: UCI-kalender via Domestique en Cyclingnews (wereldbeker); voor de rest de kalenders van
// Velozine (bijgewerkt 11 december 2026), Wielerkrant en Wikipedia, die met elkaar overeenkomen.
// Zenders in Nederland (Velozine, bijgewerkt 18 december 2026): de wereldbeker live op Eurosport 1 en
// HBO Max (Warner Bros. Discovery heeft de rechten), de NOS soms; de HG Cross live bij Eurosport; de
// Superprestige en X²O Trofee 'regelmatig' of 'soms' bij Eurosport (onder voorbehoud); NK en WK bij de NOS.
// MTB: HBO Max nog niet bevestigd. Gecontroleerd december 2026.
const EUROSPORT = (zeker) => ({ naam: 'Eurosport', kanaal: 'Eurosport 1', zeker });
const VELD_ZENDERS = [EUROSPORT(true), { naam: 'HBO Max', zeker: true }, { naam: 'NOS', zeker: false }];
const CROSS_ZENDERS = [EUROSPORT(false), { naam: 'HBO Max', zeker: false }];
const HG_ZENDERS = [EUROSPORT(true), { naam: 'HBO Max', zeker: true }];
const KAMPIOEN_ZENDERS = [{ naam: 'NOS', zeker: true }, EUROSPORT(false), { naam: 'HBO Max', zeker: false }];
const WERELDBEKER = [
  ['Ostrava', '2026-11-27'], ['Tábor', '2026-11-29'], ['Glasgow', '2026-12-13'], ['Antwerpen', '2026-12-19'],
  ['Koksijde', '2026-12-20'], ['Gavere', '2026-12-26'], ['Namen', '2026-12-27'], ['Besançon', '2026-12-29'],
  ['Zonhoven', '2027-01-03'], ['Benidorm', '2027-01-17'], ['Hamme', '2027-01-23'], ['Hoogerheide', '2027-01-24'],
].map(([plaats, van], i) => ({
  naam: `Wereldbeker ${plaats}`, van, soort: `Wereldbeker veldrijden · ronde ${i + 1}`, zenders: VELD_ZENDERS,
  // Start elite (Nederlandse tijd, voor alle rondes gelijk; Glasgow 12:40/14:10 plaatselijke tijd).
  // Bronnen: In de Leiderstrui, Kopstart en Veldritkrant (december 2026).
  tijd: '13:40', noot: 'Start vrouwen 13:40 · mannen 15:10',
}));
// [naam, datum, klassement]
const ANDERE_CROSSEN = [
  ['Dendermonde', '2026-10-11', 'HG Cross'], ['Berencross Meulebeke', '2026-10-17', 'HG Cross'],
  ['Cross Heerderstrand (Heerde)', '2026-10-24', 'HG Cross'], ['Druivencross Overijse', '2026-10-25', 'Superprestige'],
  ['Koppenbergcross', '2026-11-01', 'X²O Trofee'], ['Noordzeecross Middelkerke', '2026-11-05', 'Superprestige'],
  ['Jaarmarktcross Niel', '2026-11-11', 'Superprestige'], ['Aardbeiencross Merksplas', '2026-11-14', 'Superprestige'],
  ['Hamme-Zogge', '2026-11-15', 'X²O Trofee'], ['Rapencross Lokeren', '2026-11-21', 'HG Cross'],
  ['Beringen', '2026-11-22', 'X²O Trofee'], ['Ruddervoorde', '2026-12-06', 'Superprestige'],
  ['Zilvermeercross Mol', '2026-12-17', 'HG Cross'], ['Plage Cross Hofstade', '2026-12-22', 'X²O Trofee'],
  ['Azencross Loenhout', '2026-12-23', 'X²O Trofee'], ['Heusden-Zolder', '2026-12-25', 'Superprestige'],
  ['Diegem', '2026-12-30', 'Superprestige'], ['GP Sven Nys (Baal)', '2027-01-01', 'X²O Trofee'],
  ['Gullegem', '2027-01-02', 'Superprestige'], ['Parkcross Maldegem', '2027-02-03', 'HG Cross'],
  ['Krawatencross Lille', '2027-02-07', 'X²O Trofee'], ['Waaslandcross Sint-Niklaas', '2027-02-13', 'HG Cross'],
  ['Brussels Universities Cross', '2027-02-14', 'X²O Trofee'],
].map(([naam, van, klassement]) => ({ naam, van, soort: `${klassement} veldrijden`, zenders: klassement === 'HG Cross' ? HG_ZENDERS : CROSS_ZENDERS }));
const KAMPIOENSCHAPPEN = [
  { naam: 'NK veldrijden (Gemert)', van: '2027-01-09', tot: '2027-01-10', soort: 'Nederlands kampioenschap', zenders: KAMPIOEN_ZENDERS },
  { naam: 'WK veldrijden (Oostende)', van: '2027-01-29', tot: '2027-01-31', soort: 'Wereldkampioenschap', zenders: KAMPIOEN_ZENDERS },
];
export const VELDRIJDEN = {
  seizoen: '2026-2027',
  gecontroleerd: 'december 2026',
  bron: 'UCI-kalender wereldbeker veldrijden 2026-2027; kalenders van Velozine, Wielerkrant en Wikipedia',
  koersen: [...WERELDBEKER, ...ANDERE_CROSSEN, ...KAMPIOENSCHAPPEN].sort((a, b) => a.van.localeCompare(b.van)),
};

const MTB_ZENDERS = [{ naam: 'HBO Max', zeker: false }];
export const MOUNTAINBIKE = {
  seizoen: 2027,
  gecontroleerd: 'november 2026',
  bron: 'WHOOP UCI Mountain Bike World Series 2027',
  koersen: [
    ['Nové Město na Moravě', '2027-05-21', '2027-05-23', 'Cross-country'],
    ['Loudenvielle', '2027-05-29', '2027-05-30', 'Downhill'],
    ['Leogang', '2027-06-11', '2027-06-13', 'Cross-country en downhill'],
    ['Les Gets', '2027-06-18', '2027-06-20', 'Cross-country en downhill'],
    ['La Thuile', '2027-07-02', '2027-07-04', 'Cross-country en downhill'],
    ['Pal Arinsal', '2027-07-09', '2027-07-11', 'Cross-country en downhill'],
    ['Lenzerheide', '2027-08-20', '2027-08-22', 'Cross-country en downhill'],
    ['Val di Sole', '2027-09-10', '2027-09-12', 'Cross-country en downhill'],
    ['Soldier Hollow (VS)', '2027-09-25', '2027-09-26', 'Cross-country'],
    ['Whistler (Canada)', '2027-10-02', '2027-10-03', 'Downhill'],
  ].map(([plaats, van, tot, soort], i) => ({ naam: `Wereldbeker ${plaats}`, van, tot, soort: `MTB · ronde ${i + 1} · ${soort}`, zenders: MTB_ZENDERS })),
};

// Fietsen: welke onderdelen volg je? Standaard alle drie (de weg stond er altijd al).
export const FIETS_DELEN = { weg: 'Weg', veld: 'Veld', mtb: 'MTB' };
export function leesFietsKeuzes() {
  try {
    const k = JSON.parse(localStorage.getItem('fietsen') || 'null');
    return Array.isArray(k) ? k.filter((x) => x in FIETS_DELEN) : Object.keys(FIETS_DELEN);
  } catch {
    return Object.keys(FIETS_DELEN);
  }
}
export function zetFietsKeuzes(keuzes) {
  localStorage.setItem('fietsen', JSON.stringify(keuzes.filter((x) => x in FIETS_DELEN)));
}
