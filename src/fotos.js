// Vrije foto's voor het sportgedeelte (december 2026): stadions van clubs en circuits van de F1.
// Alleen foto's van Wikimedia Commons via Wikidata (altijd vrij te gebruiken), met maker en licentie.
// Wordt 's nachts door GitHub gebruikt (scripts/fotos.mjs); de app leest alleen fotos.json.

const WIKIDATA = 'https://www.wikidata.org/w/api.php?format=json&origin=*';
const COMMONS = 'https://commons.wikimedia.org/w/api.php?format=json&origin=*';
const isFoto = (bestand) => /\.(jpe?g|png|webp)$/i.test(bestand ?? '');
const zonderHtml = (t) => String(t ?? '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

async function json(fetcher, url) {
  const antwoord = await fetcher(url);
  if (!antwoord.ok) throw new Error(`status ${antwoord.status}`);
  return antwoord.json();
}

// Waarden van een eigenschap, de huidige eerst (voorkeur, of zonder einddatum P582).
const huidig = (c) => (c.rank === 'preferred' ? 0 : c.qualifiers?.P582 ? 2 : 1);
const waarde = (claims, p) => [...(claims?.[p] ?? [])].filter((c) => c.rank !== 'deprecated').sort((a, b) => huidig(a) - huidig(b)).map((c) => c.mainsnak?.datavalue?.value).filter(Boolean);

// Een foto van Commons met een thumbnail, maker en licentie (of null).
export async function commonsFoto(bestand, { fetcher = fetch, breedte = 900 } = {}) {
  if (!isFoto(bestand)) return null;
  const d = await json(fetcher, `${COMMONS}&action=query&prop=imageinfo&iiprop=url%7Cextmetadata&iiextmetadatafilter=Artist%7CLicenseShortName&iiurlwidth=${breedte}&titles=${encodeURIComponent(`File:${bestand}`)}`);
  const info = Object.values(d.query?.pages ?? {})[0]?.imageinfo?.[0];
  const licentie = zonderHtml(info?.extmetadata?.LicenseShortName?.value);
  const foto = String(info?.thumburl ?? info?.url ?? '').split('?')[0];
  if (!licentie || !/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(foto)) return null;
  return { foto, maker: zonderHtml(info.extmetadata?.Artist?.value) || 'onbekend', licentie, pagina: info.descriptionurl ?? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(bestand)}` };
}

// Het stadion van een club: zoeken op naam bij Wikidata, de eerste met een thuisstadion (P115),
// en dan de foto van dat stadion (P18).
export async function stadionFoto(namen, { fetcher = fetch } = {}) {
  for (const naam of namen.filter(Boolean)) {
    const zoek = await json(fetcher, `${WIKIDATA}&action=wbsearchentities&language=en&type=item&limit=5&search=${encodeURIComponent(naam)}`);
    const ids = (zoek.search ?? []).filter((x) => !/women|femen|frauen|vrouwen|youth|under-\d/i.test(`${x.label} ${x.description}`)).map((x) => x.id);
    if (!ids.length) continue;
    const items = await json(fetcher, `${WIKIDATA}&action=wbgetentities&props=claims&ids=${ids.join('%7C')}`);
    const club = ids.map((id) => items.entities?.[id]).find((e) => waarde(e?.claims, 'P115').length);
    if (!club) continue;
    const stadionId = waarde(club.claims, 'P115')[0]?.id;
    const stadion = (await json(fetcher, `${WIKIDATA}&action=wbgetentities&props=claims%7Clabels&languages=nl%7Cen&ids=${stadionId}`)).entities?.[stadionId];
    const bestand = waarde(stadion?.claims, 'P18').find(isFoto);
    const foto = bestand && (await commonsFoto(bestand, { fetcher }));
    if (!foto) return null;
    return { ...foto, plek: stadion.labels?.nl?.value ?? stadion.labels?.en?.value ?? '' };
  }
  return null;
}

// Een circuit via zijn Wikipedia-pagina (die Jolpica noemt): het Wikidata-item en zijn foto.
export async function circuitFoto(wikiTitel, plek, { fetcher = fetch } = {}) {
  if (!wikiTitel) return null;
  const d = await json(fetcher, `${WIKIDATA}&action=wbgetentities&props=claims&sites=enwiki&titles=${encodeURIComponent(wikiTitel)}`);
  const item = Object.values(d.entities ?? {})[0];
  const bestand = waarde(item?.claims, 'P18').find(isFoto);
  const foto = bestand && (await commonsFoto(bestand, { fetcher }));
  return foto ? { ...foto, plek } : null;
}
