import { describe, expect, it } from 'vitest';
import { TENNIS, DARTEN, GLORY, naarUfc } from '../src/sporten.js';

describe('tennis, darten en vechtsport', () => {
  it('kalenders met geldige datums, op volgorde, met zender', () => {
    for (const kal of [TENNIS, DARTEN, GLORY]) {
      for (const k of kal.koersen) {
        expect(k.van).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        if (k.tot) expect(k.tot >= k.van).toBe(true);
        expect(k.zenders.length).toBeGreaterThan(0);
      }
      const van = kal.koersen.map((k) => k.van);
      expect(van).toEqual([...van].sort());
    }
  });
  it('UFC: een avond in Amerika is in Nederland de nacht erna', () => {
    const u = naarUfc({ strEvent: 'UFC 334 Gane vs Hokit', dateEvent: '2026-11-14', strCountry: 'United States' });
    expect(u).toMatchObject({ naam: 'UFC 334 Gane – Hokit', van: '2026-11-14', soort: 'UFC · grote avond', noot: 'In de nacht van zaterdag op zondag.' });
    expect(naarUfc({ strEvent: 'UFC Fight Night Abu Dhabi', dateEvent: '2026-10-24', strCountry: 'United Arab Emirates' })).toMatchObject({ soort: 'UFC · Fight Night', noot: '' });
    expect(naarUfc({})).toBeNull();
  });
});

import { naarBoks, VECHT_DELEN, GLORY as _GLORY } from '../src/sporten.js';
describe('Vechtsport in onderdelen', () => {
  it('elk gevecht hoort bij een onderdeel', () => {
    for (const k of _GLORY.koersen) expect(k.deel).toBe('kick');
    expect(Object.keys(VECHT_DELEN)).toEqual(['kick', 'mma', 'boks']);
  });
  it('maakt van een bokspartij een regel in de kalender', () => {
    const b = naarBoks({ strEvent: 'David Benavidez vs Michał Cieślak', dateEvent: '2026-12-05', strCountry: 'United States', strVenue: 'Desert Diamond Arena' });
    expect(b).toMatchObject({ naam: 'David Benavidez – Michał Cieślak', soort: 'Boksen · Desert Diamond Arena', deel: 'boks' });
    expect(b.noot).toMatch(/nacht van zaterdag op zondag/);
    expect(naarBoks({})).toBeNull();
  });
});
