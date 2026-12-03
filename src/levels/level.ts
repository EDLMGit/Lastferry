import data from '../../data/first-crossing.level.json' with { type: 'json' };
import holdingData from '../../data/holding-pier.level.json' with { type: 'json' };
import bellwaterData from '../../data/bellwater.level.json' with { type: 'json' };
import driftwoodData from '../../data/driftwood-yard.level.json' with { type: 'json' };
import towJob from '../../data/nells-tow.level.json' with { type: 'json' };
import wideData from '../../data/wide-berth.level.json' with { type: 'json' };
import sheltersData from '../../data/two-shelters.level.json' with { type: 'json' };
import reefData from '../../data/reef-return.level.json' with { type: 'json' };
import orchardData from '../../data/orchard-landing.level.json' with { type: 'json' };
import ternhavenData from '../../data/ternhaven.level.json' with { type: 'json' };
import drownedOrchardData from '../../data/drowned-orchard.level.json' with { type: 'json' };
import lanternReachData from '../../data/lantern-reach.level.json' with { type: 'json' };
import farShoreData from '../../data/far-shore.level.json' with { type: 'json' };
import lastFerryData from '../../data/last-ferry.level.json' with { type: 'json' };
export type CurrentPhase = { tideLevel: number; from: string; to: string };
export type Passage = (typeof data.edges)[number] & {
  current?: { name: string; phases: CurrentPhase[] };
  towBlocked?: boolean;
};
export type Level = Pick<
  typeof data,
  'id' | 'title' | 'rules' | 'world' | 'nodes' | 'piers' | 'objective' | 'validation'
> & {
  edges: Passage[];
  tow?: { startNodeId: string };
  bridge?: { name: string; edgeId: string; signalPierId: string };
  passengers: ((typeof data.passengers)[number] & { appearance?: string })[];
  start: { boatNodeId: string; aboard: string[]; waitingByPier: Record<string, string[]> };
  names?: { nodes?: Record<string, string>; passengers?: Record<string, string> };
};
export const level: Level = data;
export const holdingPier: Level = holdingData;
export const bellwater: Level = bellwaterData;
export const driftwoodYard: Level = driftwoodData;
// This job visits the same authored shoreline, berths and channels as Driftwood.
// Only its residents, the raised yard cleat and the tow's turning rules differ.
const towPassages: Record<string, boolean> = towJob.towBlocked;
if (towJob.map !== driftwoodYard.id || driftwoodYard.edges.some(e => !Object.hasOwn(towPassages, e.id)))
  throw new Error('Nell’s tow requires a clearance rule on every Driftwood passage.');
export const nellsTow: Level = {
  ...driftwoodYard, id: towJob.id, title: towJob.title, tow: towJob.tow,
  rules: { ...driftwoodYard.rules, failureRule: towJob.failureRule },
  start: towJob.start, objective: towJob.objective, validation: towJob.validation,
  edges: driftwoodYard.edges.map(edge => ({ ...edge, towBlocked: towPassages[edge.id] })),
  piers: driftwoodYard.piers.map(p => p.nodeId === towJob.tow.startNodeId ? { ...p, elevation: towJob.yardCleatElevation } : p),
  world: { ...driftwoodYard.world, islands: driftwoodYard.world.islands.map(island =>
    island.id === 'yard-island' ? { ...island, elevation: towJob.yardCleatElevation } : island) },
  passengers: driftwoodYard.passengers.filter(p => towJob.objective.requiredPassengerIds.includes(p.id)),
};
export const wideBerth = checkCurrents(wideData);
export const twoShelters: Level = sheltersData;
export function checkCurrents(l: Level): Level {
  if (l.bridge && (!l.bridge.name.trim() || !l.edges.some(edge => edge.id === l.bridge!.edgeId) ||
    !l.piers.some(pier => pier.id === l.bridge!.signalPierId)))
    throw new Error(`Invalid swing bridge in ${l.id}.`);
  if (l.edges.filter((edge) => edge.current).length > 1)
    throw new Error(`Only one current passage is supported in ${l.id}.`);
  const levels = new Set([l.rules.tide.initialLevel, ...l.rules.tide.rises.map((rise) => rise.level)]);
  for (const edge of l.edges) {
    if (!edge.current) {
      if (!edge.bidirectional) throw new Error(`Missing current schedule for ${edge.id}.`);
      continue;
    }
    const phases = edge.current.phases;
    if (
      edge.bidirectional || phases.length !== levels.size ||
      ![...levels].every((tide) => phases.some((phase) => phase.tideLevel === tide)) ||
      phases.some(({ from, to }) => from === to || !edge.nodes.includes(from) || !edge.nodes.includes(to))
    ) throw new Error(`Invalid current schedule for ${edge.id}.`);
  }
  return l;
}
export const reefReturn = checkCurrents(reefData);
export const orchardLanding = checkCurrents(orchardData);
export const ternhaven = checkCurrents(ternhavenData);
export const drownedOrchard = checkCurrents(drownedOrchardData);
export const lanternReach = checkCurrents(lanternReachData);
export const farShore = checkCurrents(farShoreData);
export const lastFerry = checkCurrents(lastFerryData);
export const nodeNames: Record<string, string> = {
  harbor: 'Harbor',
  cut: 'Shallow Cut',
  'sheep-pier': 'Sheep Pier',
  'outer-east': 'East Buoy',
  'outer-south': 'South Buoy',
  'outer-west': 'West Buoy',
  stone: 'Stone Pier',
  shallows: 'Shallows',
  'rabbit-pier': 'Rabbit Pier',
};
export const passengerNames: Record<string, string> = {
  'rabbit-1': 'Pip · rabbit',
  'rabbit-2': 'Rue · rabbit',
  'sheep-1': 'Moss · sheep',
};
export function nodeName(id: string, l: Level = level): string {
  return l.names?.nodes?.[id] ?? nodeNames[id] ?? id;
}
export function passengerName(id: string, l: Level = level): string {
  return l.names?.passengers?.[id] ?? passengerNames[id]?.split(' ·')[0] ?? id;
}
export function passengerLabel(id: string, l: Level = level): string {
  const species = l.passengers.find((p) => p.id === id)?.species;
  return `${passengerName(id, l)}${species ? ` · ${species}` : ''}`;
}
export function levelNames(l: Level): {
  nodeNames: Record<string, string>;
  passengerNames: Record<string, string>;
} {
  return {
    nodeNames: Object.fromEntries(l.nodes.map((n) => [n.id, nodeName(n.id, l)])),
    passengerNames: Object.fromEntries(l.passengers.map((p) => [p.id, passengerLabel(p.id, l)])),
  };
}
