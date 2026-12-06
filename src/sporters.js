// Sporters die je kunt volgen bij wielrennen, vechtsport, tennis, darten en schaatsen (Formule 1-coureurs komen uit de stand
// van de F1 zelf). Er is geen gratis bron met startlijsten, daarom een vaste lijst bekende namen.
// wiki: titel op de Engelse Wikipedia (voor een vrije foto); woorden: hoe de NOS hen in een kop noemt.
// Bewaard als 'sporters' = { wielrennen: [id, …], vechtsport: [id, …], tennis: […], … }; gaat mee in de backup.

export const SPORTERS = {
  wielrennen: [
    { id: 'vdpoel', naam: 'Mathieu van der Poel', wiki: 'Mathieu van der Poel', woorden: ['Van der Poel'], info: 'Weg, veld en MTB' },
    { id: 'pogacar', naam: 'Tadej Pogačar', wiki: 'Tadej Pogačar', woorden: ['Pogacar', 'Pogačar'], info: 'Weg' },
    { id: 'vingegaard', naam: 'Jonas Vingegaard', wiki: 'Jonas Vingegaard', woorden: ['Vingegaard'], info: 'Weg' },
    { id: 'vanaert', naam: 'Wout van Aert', wiki: 'Wout van Aert', woorden: ['Van Aert'], info: 'Weg en veld' },
    { id: 'evenepoel', naam: 'Remco Evenepoel', wiki: 'Remco Evenepoel', woorden: ['Evenepoel'], info: 'Weg' },
    { id: 'pidcock', naam: 'Tom Pidcock', wiki: 'Tom Pidcock', woorden: ['Pidcock'], info: 'Weg, veld en MTB' },
    { id: 'kooij', naam: 'Olav Kooij', wiki: 'Olav Kooij', woorden: ['Kooij'], info: 'Weg' },
    { id: 'groenewegen', naam: 'Dylan Groenewegen', wiki: 'Dylan Groenewegen', woorden: ['Groenewegen'], info: 'Weg' },
    { id: 'arensman', naam: 'Thymen Arensman', wiki: 'Thymen Arensman', woorden: ['Arensman'], info: 'Weg' },
    { id: 'nys', naam: 'Thibau Nys', wiki: 'Thibau Nys', woorden: ['Nys'], info: 'Weg en veld' },
    { id: 'iserbyt', naam: 'Eli Iserbyt', wiki: 'Eli Iserbyt', woorden: ['Iserbyt'], info: 'Veld' },
    { id: 'vollering', naam: 'Demi Vollering', wiki: 'Demi Vollering', woorden: ['Vollering'], info: 'Weg' },
    { id: 'vos', naam: 'Marianne Vos', wiki: 'Marianne Vos', woorden: ['Vos'], info: 'Weg en veld' },
    { id: 'wiebes', naam: 'Lorena Wiebes', wiki: 'Lorena Wiebes', woorden: ['Wiebes'], info: 'Weg' },
    { id: 'kopecky', naam: 'Lotte Kopecky', wiki: 'Lotte Kopecky', woorden: ['Kopecky'], info: 'Weg' },
    { id: 'pieterse', naam: 'Puck Pieterse', wiki: 'Puck Pieterse', woorden: ['Pieterse'], info: 'Veld, MTB en weg' },
    { id: 'brand', naam: 'Lucinda Brand', wiki: 'Lucinda Brand', woorden: ['Lucinda Brand'], info: 'Veld' },
    { id: 'vanempel', naam: 'Fem van Empel', wiki: 'Fem van Empel', woorden: ['Van Empel'], info: 'Veld' },
  ],
  vechtsport: [
    { id: 'verhoeven', naam: 'Rico Verhoeven', wiki: 'Rico Verhoeven', woorden: ['Rico Verhoeven', 'Verhoeven'], info: 'Kickboksen · GLORY' },
    { id: 'rigters', naam: 'Levi Rigters', wiki: 'Levi Rigters', woorden: ['Rigters'], info: 'Kickboksen · GLORY' },
    { id: 'khbabez', naam: 'Tarik Khbabez', wiki: 'Tarik Khbabez', woorden: ['Khbabez'], info: 'Kickboksen · GLORY' },
    { id: 'bensaddik', naam: 'Jamal Ben Saddik', wiki: 'Jamal Ben Saddik', woorden: ['Ben Saddik'], info: 'Kickboksen · GLORY' },
    { id: 'deridder', naam: 'Reinier de Ridder', wiki: 'Reinier de Ridder', woorden: ['De Ridder'], info: 'MMA · UFC' },
    { id: 'pereira', naam: 'Alex Pereira', wiki: 'Alex Pereira', woorden: ['Pereira'], info: 'MMA · UFC' },
    { id: 'makhachev', naam: 'Islam Makhachev', wiki: 'Islam Makhachev', woorden: ['Makhachev'], info: 'MMA · UFC' },
    { id: 'topuria', naam: 'Ilia Topuria', wiki: 'Ilia Topuria', woorden: ['Topuria'], info: 'MMA · UFC' },
    { id: 'aspinall', naam: 'Tom Aspinall', wiki: 'Tom Aspinall', woorden: ['Aspinall'], info: 'MMA · UFC' },
    { id: 'chimaev', naam: 'Khamzat Chimaev', wiki: 'Khamzat Chimaev', woorden: ['Chimaev'], info: 'MMA · UFC' },
    { id: 'duplessis', naam: 'Dricus du Plessis', wiki: 'Dricus du Plessis', woorden: ['Du Plessis'], info: 'MMA · UFC' },
    { id: 'jones', naam: 'Jon Jones', wiki: 'Jon Jones', woorden: ['Jon Jones'], info: 'MMA · UFC' },
    { id: 'usyk', naam: 'Oleksandr Usyk', wiki: 'Oleksandr Usyk', woorden: ['Usyk'], info: 'Boksen' },
  ],
  tennis: [
    { id: 'sinner', naam: "Jannik Sinner", wiki: "Jannik Sinner", woorden: ['Sinner'], info: 'Tennis · ATP' },
    { id: 'alcaraz', naam: "Carlos Alcaraz", wiki: "Carlos Alcaraz", woorden: ['Alcaraz'], info: 'Tennis · ATP' },
    { id: 'djokovic', naam: "Novak Djokovic", wiki: "Novak Djokovic", woorden: ['Djokovic'], info: 'Tennis · ATP' },
    { id: 'zverev', naam: "Alexander Zverev", wiki: "Alexander Zverev", woorden: ['Zverev'], info: 'Tennis · ATP' },
    { id: 'griekspoor', naam: "Tallon Griekspoor", wiki: "Tallon Griekspoor", woorden: ['Griekspoor'], info: 'Tennis · ATP' },
    { id: 'vdzandschulp', naam: "Botic van de Zandschulp", wiki: "Botic van de Zandschulp", woorden: ['Van de Zandschulp'], info: 'Tennis · ATP' },
    { id: 'dejong', naam: "Jesper de Jong", wiki: "Jesper de Jong", woorden: ['Jesper de Jong'], info: 'Tennis · ATP' },
    { id: 'sabalenka', naam: "Aryna Sabalenka", wiki: "Aryna Sabalenka", woorden: ['Sabalenka'], info: 'Tennis · WTA' },
    { id: 'swiatek', naam: "Iga Świątek", wiki: "Iga Świątek", woorden: ['Swiatek', 'Świątek'], info: 'Tennis · WTA' },
    { id: 'gauff', naam: "Coco Gauff", wiki: "Coco Gauff", woorden: ['Gauff'], info: 'Tennis · WTA' },
    { id: 'lamens', naam: "Suzan Lamens", wiki: "Suzan Lamens", woorden: ['Lamens'], info: 'Tennis · WTA' },
  ],
  darten: [
    { id: 'littler', naam: "Luke Littler", wiki: "Luke Littler", woorden: ['Littler'], info: 'Darts · PDC' },
    { id: 'humphries', naam: "Luke Humphries", wiki: "Luke Humphries", woorden: ['Humphries'], info: 'Darts · PDC' },
    { id: 'vangerwen', naam: "Michael van Gerwen", wiki: "Michael van Gerwen", woorden: ['Van Gerwen'], info: 'Darts · PDC' },
    { id: 'vanveen', naam: "Gian van Veen", wiki: "Gian van Veen", woorden: ['Van Veen'], info: 'Darts · PDC' },
    { id: 'noppert', naam: "Danny Noppert", wiki: "Danny Noppert", woorden: ['Noppert'], info: 'Darts · PDC' },
    { id: 'vduijvenbode', naam: "Dirk van Duijvenbode", wiki: "Dirk van Duijvenbode", woorden: ['Van Duijvenbode'], info: 'Darts · PDC' },
    { id: 'vanbarneveld', naam: "Raymond van Barneveld", wiki: "Raymond van Barneveld", woorden: ['Van Barneveld'], info: 'Darts · PDC' },
    { id: 'price', naam: "Gerwyn Price", wiki: "Gerwyn Price", woorden: ['Price'], info: 'Darts · PDC' },
    { id: 'bunting', naam: "Stephen Bunting", wiki: "Stephen Bunting", woorden: ['Bunting'], info: 'Darts · PDC' },
    { id: 'rock', naam: "Josh Rock", wiki: "Josh Rock", woorden: ['Josh Rock'], info: 'Darts · PDC' },
  ],
  schaatsen: [
    { id: 'leerdam', naam: "Jutta Leerdam", wiki: "Jutta Leerdam", woorden: ['Leerdam'], info: 'Langebaan' },
    { id: 'kok', naam: "Femke Kok", wiki: "Femke Kok", woorden: ['Femke Kok'], info: 'Langebaan' },
    { id: 'beune', naam: "Joy Beune", wiki: "Joy Beune", woorden: ['Beune'], info: 'Langebaan' },
    { id: 'groenewoud', naam: "Marijke Groenewoud", wiki: "Marijke Groenewoud", woorden: ['Groenewoud'], info: 'Langebaan' },
    { id: 'rijpma', naam: "Antoinette Rijpma-de Jong", wiki: "Antoinette Rijpma-de Jong", woorden: ['Rijpma-de Jong'], info: 'Langebaan' },
    { id: 'deboo', naam: "Jenning de Boo", wiki: "Jenning de Boo", woorden: ['De Boo'], info: 'Langebaan' },
    { id: 'wennemars', naam: "Joep Wennemars", wiki: "Joep Wennemars", woorden: ['Wennemars'], info: 'Langebaan' },
    { id: 'roest', naam: "Patrick Roest", wiki: "Patrick Roest", woorden: ['Roest'], info: 'Langebaan' },
    { id: 'nuis', naam: "Kjeld Nuis", wiki: "Kjeld Nuis", woorden: ['Nuis'], info: 'Langebaan' },
    { id: 'stolz', naam: "Jordan Stolz", wiki: "Jordan Stolz", woorden: ['Stolz'], info: 'Langebaan' },
    { id: 'velzeboer', naam: "Xandra Velzeboer", wiki: "Xandra Velzeboer", woorden: ['Velzeboer'], info: 'Shorttrack' },
    { id: 'schulting', naam: "Suzanne Schulting", wiki: "Suzanne Schulting", woorden: ['Schulting'], info: 'Shorttrack' },
    { id: 'vantwout', naam: "Jens van 't Wout", wiki: "Jens van 't Wout", woorden: ["Van 't Wout"], info: 'Shorttrack' },
  ],
};

// In welke NOS-feeds een kop over deze sport kan staan.
const FEEDS = { wielrennen: ['wielrennen', 'sport'], vechtsport: ['sport'], tennis: ['sport'], darten: ['sport'], schaatsen: ['sport'] };

export function leesSporters() {
  try {
    const x = JSON.parse(localStorage.getItem('sporters') || '{}');
    const lijst = (s) => (Array.isArray(x?.[s]) ? x[s].filter((id) => SPORTERS[s].some((p) => p.id === id)) : []);
    return Object.fromEntries(Object.keys(SPORTERS).map((s) => [s, lijst(s)]));
  } catch {
    return Object.fromEntries(Object.keys(SPORTERS).map((s) => [s, []]));
  }
}

export function zetSporters(sport, ids) {
  const alles = { ...leesSporters(), [sport]: ids };
  try {
    localStorage.setItem('sporters', JSON.stringify(alles));
  } catch {
    // Geen opslag: dan alleen voor nu.
  }
}

export function gevolgdeSporters(sport) {
  const ids = leesSporters()[sport] ?? [];
  return SPORTERS[sport].filter((p) => ids.includes(p.id));
}

// Komt een van de woorden als los woord voor in de tekst (hoofdletters tellen niet bij 'van der').
export function noemt(tekst, woorden) {
  return woorden.some((w) => new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'u').test(tekst ?? ''));
}

// De nieuwste NOS-koppen over deze sporter (uit nieuws.json), hooguit twee.
export function koppenOver(sporter, items, sport) {
  return (items ?? []).filter((x) => FEEDS[sport].includes(x.soort) && noemt(x.titel, sporter.woorden)).slice(0, 2);
}
