import { describe, expect, test } from 'vitest';
import { harborLogMarkup } from '../../src/campaign/harbor-log';
import {
  BOW_LANTERN_THRESHOLD, MAX_JOURNEY_LANTERNS, NELL_LETTER_THRESHOLD,
  journeyLanterns, previewJourneyLanterns, suggestedLanternRevisit,
} from '../../src/campaign/lantern-rewards';
import { acceptCove, acknowledgeScene, newJourney } from '../../src/campaign/progress';
import { storyCoves } from '../../src/campaign/registry';
import { MasteryStore, masteryTargets, resultFor } from '../../src/game/mastery';

function saved(raw: string | null = null) {
  return {
    getItem: () => raw,
    setItem: (_key: string, value: string) => { raw = value; },
  };
}

function rescueFirst(count: number) {
  let journey = newJourney();
  for (const cove of storyCoves.slice(0, count)) {
    journey = acceptCove(acknowledgeScene(journey, cove.entryScene), cove.id, 'won');
  }
  return journey;
}

describe('accepted Journey lanterns', () => {
  test('a v0.1.6 record counts its current Journey bests, independent of standalone and obsolete scores', () => {
    const stored = saved(JSON.stringify({ version: 1, results: {
      'holding-pier@1': resultFor('holding-pier', 10, 0),
      'first-crossing@1': resultFor('first-crossing', 8, 0),
      'holding-pier@2': { ...resultFor('holding-pier', 9, 0), revision: 2 },
    } }));
    const mastery = new MasteryStore(() => stored);
    expect(journeyLanterns(mastery)).toBe(1);
    expect(previewJourneyLanterns(mastery, null)).toBeNull();
    expect(previewJourneyLanterns(mastery, resultFor('first-crossing', 8, 0))).toBeNull();
    const perfect = resultFor('holding-pier', 9, 0)!;
    expect(previewJourneyLanterns(mastery, { ...perfect, revision: 2 })).toBeNull();
    expect(previewJourneyLanterns(mastery, perfect)).toEqual({ total: 1, after: 3 });
    expect(journeyLanterns(mastery)).toBe(1);
    mastery.accept(perfect);
    expect(journeyLanterns(mastery)).toBe(BOW_LANTERN_THRESHOLD);
    expect(journeyLanterns(new MasteryStore(() => stored))).toBe(3);
  });

  test('three separate one-lantern bests fit the lamp and eight perfect rated Journey bests total 24', () => {
    const stored = saved();
    const mastery = new MasteryStore(() => stored);
    for (const cove of storyCoves.slice(0, 3)) {
      mastery.accept(resultFor(cove.id, masteryTargets[cove.id].target + 1, 0));
    }
    expect(journeyLanterns(mastery)).toBe(BOW_LANTERN_THRESHOLD);
    for (const cove of storyCoves) mastery.accept(resultFor(cove.id, 9, 0));
    expect(MAX_JOURNEY_LANTERNS).toBe(24);
    expect(journeyLanterns(mastery)).toBe(MAX_JOURNEY_LANTERNS);
    const markup = harborLogMarkup({ record: rescueFirst(12), holdingRescued: true, mossEarned: false }, mastery, null);
    expect(markup).toContain('24/24 Journey lanterns');
    expect(markup).toContain('12 of 12 coves rescued');
    expect(markup).not.toContain('id="harbor-reward-revisit"');
  });

  test('10→12 requires acceptance and exposes the letter across reload and a restarted journey', () => {
    const stored = saved();
    const mastery = new MasteryStore(() => stored);
    const journey = rescueFirst(4);
    const page = { record: journey, holdingRescued: true, mossEarned: false };
    const ordinary = resultFor('holding-pier', 10, 0)!;
    const perfect = resultFor('holding-pier', 9, 0)!;
    mastery.accept(ordinary);
    for (const cove of storyCoves.slice(1, 4)) mastery.accept(resultFor(cove.id, 9, 0));

    const original = stored.getItem();
    expect(previewJourneyLanterns(mastery, perfect)).toEqual({ total: 10, after: NELL_LETTER_THRESHOLD });
    const sealed = harborLogMarkup(page, mastery, null);
    expect(sealed).toContain('10/24 Journey lanterns');
    expect(sealed).toContain('10/12 toward the letter · 2 more lanterns');
    expect(sealed).toContain('data-sealed="true"');
    expect(sealed).toContain('Revisit Holding Pier');
    expect(sealed).toContain('Best 1/3 lanterns');
    expect(sealed.match(/data-practice="holding-pier"/g)).toHaveLength(1);
    expect(sealed).not.toContain('id="open-nell-letter"');
    expect(sealed).not.toContain('empty skiff');
    expect(stored.getItem()).toBe(original);

    mastery.accept(perfect);
    expect(previewJourneyLanterns(mastery, perfect)).toEqual({ total: 12, after: 12 });
    expect(previewJourneyLanterns(mastery, ordinary)).toEqual({ total: 12, after: 12 });
    mastery.accept(ordinary);
    const returned = new MasteryStore(() => stored);
    const restarted = { ...page, record: newJourney() };
    const log = harborLogMarkup(restarted, returned, null);
    expect(log).toContain('12/24 Journey lanterns');
    expect(log).toContain('0 of 12 coves rescued');
    expect(log).toContain('<details id="nell-letter">');
    expect(log).toContain('id="open-nell-letter"');
    expect(log).toContain('I’ve left the towline coiled by the slip.');
    expect(log).toMatch(/— Nell<\/p><\/blockquote>\s*<p[^>]*>The towing crossing is in development\./);
    expect(log).not.toContain(' data-practice=');
  });

  test('an offered revisit uses the lowest eligible rated best and respects the accepted checkpoint', () => {
    const stored = saved();
    const mastery = new MasteryStore(() => stored);
    const early = harborLogMarkup({ record: rescueFirst(1), holdingRescued: true, mossEarned: false }, mastery, null);
    expect(early).toContain('data-sealed="true"');
    expect(early).toContain('0/3 toward the fitting');
    expect(early).toContain('Rescued · not yet rated');
    expect(early).not.toContain('Best 0/3');
    expect(suggestedLanternRevisit(mastery, rescueFirst(1))?.best).toBeNull();
    mastery.accept(resultFor('holding-pier', 9, 1));
    mastery.accept(resultFor('bellwater', 12, 0));
    mastery.accept(resultFor('first-crossing', 10, 0));
    expect(suggestedLanternRevisit(mastery, newJourney())).toBeNull();
    expect(suggestedLanternRevisit(mastery, rescueFirst(1))?.cove.id).toBe('holding-pier');
    expect(suggestedLanternRevisit(mastery, rescueFirst(2))?.cove.id).toBe('bellwater');
  });

  test('failed saving grants only the visit’s accepted best until the mastery store retries', () => {
    const stored = saved();
    let failing = true;
    const storage = {
      getItem: stored.getItem,
      setItem(key: string, value: string) {
        if (failing) throw new Error('device full');
        stored.setItem(key, value);
      },
    };
    const mastery = new MasteryStore(() => storage);
    mastery.accept(resultFor('holding-pier', 9, 0));
    expect(journeyLanterns(mastery)).toBe(3);
    const markup = harborLogMarkup({ record: null, holdingRescued: false, mossEarned: false }, mastery, null);
    expect(markup).toContain('Rue’s bow lantern is fitted.');
    expect(markup).toContain('Lantern results last for this visit.');
    expect(journeyLanterns(new MasteryStore(() => storage))).toBe(0);
    failing = false;
    mastery.retry();
    expect(journeyLanterns(new MasteryStore(() => storage))).toBe(3);
  });
});
