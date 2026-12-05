import { describe, it, expect } from 'vitest';
import { verhalenVoorJou, vers } from '../src/verhalen.js';

const nu = new Date('2026-12-06T08:00:00Z');
const v = (id, extra) => ({ id, titel: `Kop ${id}`, artikel: ['Alinea.'], datum: '2026-12-05', sport: 'voetbal', namen: [], ...extra });

describe('verhalenVoorJou', () => {
  it('zet verhalen over je club vóór je sport, en laat oude verhalen weg', () => {
    const lijst = [v('a', { sport: 'tennis' }), v('b'), v('c', { namen: ['Feyenoord'] }), v('d', { datum: '2026-11-20', namen: ['Feyenoord'] })];
    const uit = verhalenVoorJou(lijst, { sporten: ['voetbal'], namen: ['Feyenoord'], nu });
    expect(uit.map((x) => x.id)).toEqual(['c', 'b']);
    expect(uit[0].over).toEqual(['Feyenoord']);
  });
  it('herkent een naam in de kop, korte namen alleen in hoofdletters', () => {
    const lijst = [v('a', { titel: 'PSV wint ruim', sport: 'x' }), v('b', { titel: 'psvfans juichen', sport: 'x' })];
    expect(verhalenVoorJou(lijst, { namen: ['PSV'], nu }).map((x) => x.id)).toEqual(['a']);
  });
  it('valt terug op het nieuwste als niets bij je past', () => {
    const lijst = [v('a', { datum: '2026-12-04' }), v('b', { datum: '2026-12-05' })];
    expect(verhalenVoorJou(lijst, { sporten: ['tennis'], nu }).map((x) => x.id)).toEqual(['b', 'a']);
  });
  it('slaat kapotte verhalen over', () => {
    expect(verhalenVoorJou([{ id: 'x' }, null, v('a', { artikel: [] })], { nu })).toEqual([]);
    expect(vers({ datum: 'onzin' }, nu)).toBe(false);
  });
});
