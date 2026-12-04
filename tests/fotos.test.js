import { describe, expect, it } from 'vitest';
import { stadionFoto, circuitFoto } from '../src/fotos.js';

const meta = { query: { pages: { 1: { imageinfo: [{ thumburl: 'https://upload.wikimedia.org/kuip.jpg', descriptionurl: 'https://commons.wikimedia.org/wiki/File:Kuip.jpg', extmetadata: { Artist: { value: '<a>Fotograaf</a>' }, LicenseShortName: { value: 'CC BY-SA 3.0' } } }] } } } };
const fetcherVan = (antwoorden) => async (url) => ({ ok: true, json: async () => antwoorden.find(([stuk]) => url.includes(stuk))[1] });

describe("vrije foto's voor sport", () => {
  it('stadion: de eerste kandidaat met een thuisstadion, met maker en licentie', async () => {
    const fetcher = fetcherVan([
      ['wbsearchentities', { search: [{ id: 'Q1' }, { id: 'Q134241' }] }],
      ['ids=Q1%7CQ134241', { entities: { Q1: { claims: {} }, Q134241: { claims: { P115: [{ mainsnak: { datavalue: { value: { id: 'Q2' } } } }] } } } }],
      ['ids=Q2', { entities: { Q2: { labels: { nl: { value: 'De Kuip' } }, claims: { P18: [{ mainsnak: { datavalue: { value: 'Kuip.jpg' } } }] } } } }],
      ['commons', meta],
    ]);
    expect(await stadionFoto(['Feyenoord'], { fetcher })).toEqual({ foto: 'https://upload.wikimedia.org/kuip.jpg', maker: 'Fotograaf', licentie: 'CC BY-SA 3.0', pagina: 'https://commons.wikimedia.org/wiki/File:Kuip.jpg', plek: 'De Kuip' });
  });
  it('circuit: alleen een echte foto, geen plattegrond (svg)', async () => {
    const svg = fetcherVan([['sites=enwiki', { entities: { Q9: { claims: { P18: [{ mainsnak: { datavalue: { value: 'Albert_Park_Circuit.svg' } } }] } } } }]]);
    expect(await circuitFoto('Albert Park Circuit', 'Melbourne', { fetcher: svg })).toBeNull();
    const jpg = fetcherVan([['sites=enwiki', { entities: { Q9: { claims: { P18: [{ mainsnak: { datavalue: { value: 'Albert_Park.jpg' } } }] } } } }], ['commons', meta]]);
    expect(await circuitFoto('Albert Park Circuit', 'Melbourne', { fetcher: jpg })).toMatchObject({ plek: 'Melbourne', licentie: 'CC BY-SA 3.0' });
  });
});
