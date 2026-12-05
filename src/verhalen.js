// Sportverhalen: berichten in eigen woorden, twee keer per dag geschreven door een geplande taak
// (public/verhalen.json, met bronnen en links). Hier: welke verhalen passen bij wat jij volgt.

export const SPORT_NAAM = {
  voetbal: 'Voetbal', f1: 'Formule 1', motorsport: 'Motorsport', wielrennen: 'Wielrennen', veldrijden: 'Veldrijden',
  schaatsen: 'Schaatsen', tennis: 'Tennis', darten: 'Darten', vechtsport: 'Vechtsport',
};

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const klein = (s) => String(s ?? '').toLocaleLowerCase('nl');
// Een naam als los woord in een tekst (korte namen zoals AZ en PSV alleen in hoofdletters).
function noemt(tekst, naam) {
  if (!naam || naam.length < 2) return false;
  return new RegExp(`(^|[^\\p{L}\\d])${escape(naam)}($|[^\\p{L}\\d])`, naam.length <= 3 ? 'u' : 'iu').test(tekst ?? '');
}

// Is het verhaal recent genoeg (standaard hooguit vier dagen oud)?
export function vers(v, nu = new Date(), dagen = 4) {
  const d = Date.parse(`${v.datum}T12:00:00Z`);
  return Number.isFinite(d) && nu.getTime() - d < dagen * 86400000;
}

// verhalen: uit verhalen.json; sporten: de sporten die je volgt; namen: je clubs, landen en sporters.
// Eerst verhalen over jouw clubs en sporters, dan over jouw sporten; de nieuwste eerst.
export function verhalenVoorJou(verhalen, { sporten = [], namen = [], nu = new Date() } = {}, aantal = 3) {
  const mijnSporten = new Set(sporten);
  const mijnNamen = namen.filter(Boolean);
  const gescoord = (verhalen ?? [])
    .filter((v) => v?.id && v.titel && Array.isArray(v.artikel) && v.artikel.length && vers(v, nu))
    .map((v) => {
      const over = mijnNamen.filter((n) => (v.namen ?? []).some((m) => klein(m) === klein(n)) || noemt(v.titel, n));
      const score = (over.length ? 3 : 0) + (mijnSporten.has(v.sport) ? 1 : 0);
      return { ...v, over, score };
    });
  const volgorde = (a, b) => b.score - a.score || `${b.datum}${b.tijd ?? ''}`.localeCompare(`${a.datum}${a.tijd ?? ''}`);
  const voorJou = gescoord.filter((v) => v.score > 0).sort(volgorde);
  // Volg je (nog) niets dat erin staat, dan het nieuwste algemene sportnieuws.
  return (voorJou.length ? voorJou : gescoord.sort(volgorde)).slice(0, aantal);
}
