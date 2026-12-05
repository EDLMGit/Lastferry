import { expect, test } from 'vitest';
import { initial, reduce, type Action } from '../../src/game/rules';
import { holdingPier, wideBerth } from '../../src/levels/level';
import { ferryInstrument, tideInstrument } from '../../src/ui/crossing-instruments';
import { nextWaterChange } from '../../src/game/rescue-facts';

test('the untouched objective names the rescue and the crew before choosing a dock action', () => {
  const state = initial(holdingPier);
  const sign = ferryInstrument(state, holdingPier);
  expect(sign.markup).toContain('Bring 3 neighbors home');
  expect(sign.markup).toContain('0/3 home');
  expect(sign.markup).toContain('Moss aboard');
  expect(tideInstrument(state, holdingPier).markup).toContain('Pip and Rue waiting');
  expect(ferryInstrument(state, holdingPier, true).markup).toContain('rabbits home first');
});

test('the public deadline drops an empty landing while the full tide plan remains intact', () => {
  const state = reduce(
    initial(wideBerth),
    {
      type: 'board',
      passengerIds: ['alder', 'clover', 'poppy', 'wren'],
    } as Action,
    wideBerth,
  );
  expect(nextWaterChange(state, wideBerth)!.landings.some((p) => p.name === 'Wide Berth')).toBe(
    true,
  );
  const tide = tideInstrument(state, wideBerth);
  expect(tide.markup).not.toContain('Wide Berth floods');
  expect(tide.markup).toContain('Beacon Reef turns');
  expect(ferryInstrument(state, wideBerth).summary).toContain(
    'Alder, Clover, Poppy and Wren aboard',
  );
});
