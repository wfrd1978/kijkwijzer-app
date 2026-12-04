import { describe, it, expect } from 'vitest';
import { SPORTERS, noemt, koppenOver } from './sporters.js';

describe('sporters', () => {
  it('herkent een naam als los woord', () => {
    expect(noemt('Van der Poel wint in Koksijde', ['Van der Poel'])).toBe(true);
    expect(noemt('Pogačar weer de sterkste', ['Pogacar', 'Pogačar'])).toBe(true);
    expect(noemt('Vossen in de tuin', ['Vos'])).toBe(false);
    expect(noemt('Rico Verhoeven verdedigt titel', ['Verhoeven'])).toBe(true);
  });
  it('zoekt koppen alleen in de juiste feeds', () => {
    const items = [
      { titel: 'Van der Poel wint', soort: 'wielrennen' },
      { titel: 'Van der Poel bij Ajax?', soort: 'voetbal' },
      { titel: 'Van der Poel ook in Zonhoven', soort: 'sport' },
      { titel: 'Van der Poel derde keer', soort: 'wielrennen' },
    ];
    const mvdp = SPORTERS.wielrennen.find((p) => p.id === 'vdpoel');
    expect(koppenOver(mvdp, items, 'wielrennen').map((x) => x.titel)).toEqual(['Van der Poel wint', 'Van der Poel ook in Zonhoven']);
  });
  it('heeft unieke ids', () => {
    for (const lijst of Object.values(SPORTERS)) expect(new Set(lijst.map((p) => p.id)).size).toBe(lijst.length);
  });
});
