import { legacyContinuationScene, type JourneyRecord } from './progress';
import { storyCoves, storyScenes, supperScene } from './registry';

export function canRevisit(coveId: string, record: JourneyRecord | null, firstCrossingBest: boolean) {
  if (coveId === 'first-crossing') return firstCrossingBest;
  return record?.completed.some(id => id === coveId) ?? false;
}

/** Describe the next screen from the same checkpoint the Continue handler consumes. */
export function journeyStop(record: JourneyRecord | null) {
  const sceneId = record ? legacyContinuationScene(record) ??
    (record.checkpoint.kind === 'scene' ? record.checkpoint.id : null) : 'opening';
  if (sceneId) {
    const scene = storyScenes[sceneId];
    if (sceneId === supperScene)
      return { place: 'Supper at Harbor', step: scene.title, scene: true };
    const place = storyCoves.find(entry => entry.id === scene.destination)!.level.title;
    return { place, step: scene.title, scene: true };
  }
  if (record?.checkpoint.kind === 'cove') {
    const {id} = record.checkpoint;
    return { place: storyCoves.find(entry => entry.id === id)!.level.title, step: 'From the start of the cove', scene: false };
  }
  return { place: 'Journey complete', step: 'View credits', scene: false };
}

/** Both the button and its handler follow the same accepted Journey checkpoint. */
export function returnDestination(record: JourneyRecord | null) {
  if (!record) return { kind: 'home', label: 'Return Home' } as const;
  const { checkpoint } = record;
  const scene = legacyContinuationScene(record) ?? (checkpoint.kind === 'scene' ? checkpoint.id : null);
  if (scene === 'opening') return { kind: 'journey', label: 'Continue to Holding Pier' } as const;
  if (scene === supperScene) return { kind: 'journey', label: 'Continue to supper' } as const;
  if (scene) return { kind: 'journey', label: storyScenes[scene].continueLabel } as const;
  if (checkpoint.kind === 'cove') {
    const cove = storyCoves.find(entry => entry.id === checkpoint.id)!;
    return { kind: 'journey', label: cove.entryScene === 'opening' ? 'Continue to Holding Pier' : storyScenes[cove.entryScene].continueLabel } as const;
  }
  return { kind: 'log', label: 'Open Harbor log' } as const;
}
