import { masteryTargets, type MasteryResult, type MasteryStore } from '../game/mastery';
import type { JourneyRecord } from './progress';
import { storyCoves, type StoryCove } from './registry';
import { canRevisit } from './revisit';

export const BOW_LANTERN_THRESHOLD = 3;
export const NELL_LETTER_THRESHOLD = 12;

const ratedJourneyCoves = storyCoves.filter(cove => Object.hasOwn(masteryTargets, cove.id));
export const MAX_JOURNEY_LANTERNS = ratedJourneyCoves.length * 3;

export function journeyLanterns(mastery: MasteryStore) {
  return ratedJourneyCoves.reduce((total, cove) => total + (mastery.best(cove.id)?.lanterns ?? 0), 0);
}

export function previewJourneyLanterns(mastery: MasteryStore, result: MasteryResult | null) {
  if (!result || !ratedJourneyCoves.some(cove => cove.id === result.coveId) ||
      result.revision !== masteryTargets[result.coveId].revision) return null;
  const total = journeyLanterns(mastery);
  const previous = mastery.best(result.coveId)?.lanterns ?? 0;
  return { total, after: total + Math.max(0, result.lanterns - previous) };
}

export function suggestedLanternRevisit(mastery: MasteryStore, record: JourneyRecord | null) {
  let suggestion: { cove: StoryCove; best: MasteryResult } | null = null;
  let unrated: StoryCove | null = null;
  for (const cove of ratedJourneyCoves) {
    if (!canRevisit(cove.id, record, false)) continue;
    const best = mastery.best(cove.id);
    if (!best) {
      unrated ??= cove;
    } else if (best.lanterns < 3 && (!suggestion || best.lanterns < suggestion.best.lanterns)) {
      suggestion = { cove, best };
    }
  }
  return suggestion ?? (unrated ? { cove: unrated, best: null } : null);
}
