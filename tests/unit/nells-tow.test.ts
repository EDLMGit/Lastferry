import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import {
  draft,
  initial,
  legalActions,
  load,
  preview,
  reduce,
  validate,
  type Action,
  type State,
} from '../../src/game/rules';
import { occupiedPierDeadline, nextWaterChange } from '../../src/game/rescue-facts';
import { Session } from '../../src/game/session';
import { resultFor } from '../../src/game/mastery';
import { driftwoodYard, nellsTow as level } from '../../src/levels/level';

const move = (to: string): Action => ({ type: 'move', to });
const take: Action = { type: 'take-tow' },
  moor: Action = { type: 'moor-skiff' },
  wait: Action = { type: 'wait' };
const board: Action = { type: 'board', passengerIds: ['fern', 'oat'] };
const home: Action = { type: 'unload', passengerIds: ['fern', 'oat'] };
const staged = [
  move('yard'),
  take,
  move('mooring'),
  moor,
  move('bend'),
  move('reeds'),
  board,
  move('bend'),
  move('mooring'),
  take,
  move('harbor'),
  home,
  moor,
];
const rabbitsFirst = [
  move('mooring'),
  move('bend'),
  move('reeds'),
  board,
  wait,
  wait,
  wait,
  move('bend'),
  move('mooring'),
  move('yard'),
  take,
  move('harbor'),
  home,
  moor,
];
const recovery = [
  move('yard'),
  take,
  moor,
  move('mooring'),
  move('bend'),
  move('reeds'),
  board,
  move('bend'),
  move('mooring'),
  move('yard'),
  take,
  move('harbor'),
  home,
  moor,
];
const earlyDelivery = [move('yard'), take, move('harbor'), moor];

function play(actions: Action[], start = initial(level)): State[] {
  const states = [start];
  for (const action of actions) {
    const before = states.at(-1)!,
      snapshot = structuredClone(before);
    const projected = preview(before, action, level);
    expect(projected.error).toBeNull();
    expect(before).toEqual(snapshot);
    const after = reduce(before, action, level);
    expect(after).toEqual(projected.state);
    expect(after.turn).toBe(before.turn + 1);
    const ids = [
      ...after.aboard,
      ...after.delivered,
      ...Object.values(after.waitingByPier).flat(),
    ].sort();
    expect(ids).toEqual(['fern', 'oat']);
    if (after.skiff!.status === 'attached') expect(after.skiff!.nodeId).toBe(after.boatNodeId);
    states.push(after);
  }
  return states;
}

// Exact rule-equivalent states after the final rise share the same future.
// The skiff's orientation affects presentation only. The optional mask records
// which rabbits have boarded at least once for the rabbits-first search.
function search(start: State, strategy: 'any' | 'rabbits-first' | 'deliver-skiff-first' = 'any') {
  type Entry = { state: State; mask: number; previous: number; action: Action | null };
  const finalRise = level.rules.tide.rises.at(-1)!.afterTurn;
  const key = (s: State, mask: number) =>
    JSON.stringify([
      Math.min(s.turn, finalRise),
      s.boatNodeId,
      s.skiff!.status,
      s.skiff!.nodeId,
      [...s.aboard].sort(),
      [...s.delivered].sort(),
      ...level.piers.map((p) => [...s.waitingByPier[p.id]].sort()),
      mask,
    ]);
  const queue: Entry[] = [{ state: start, mask: 0, previous: -1, action: null }];
  const seen = new Set([key(start, 0)]);
  let first = -1,
    wins = 0;
  for (let i = 0; i < queue.length; i++) {
    const { state, mask } = queue[i];
    if (state.status === 'won') {
      wins++;
      if (first === -1) first = i;
      continue;
    }
    for (const action of legalActions(state, level)) {
      if (strategy === 'rabbits-first' && action.type === 'take-tow' && mask !== 3) continue;
      if (
        strategy === 'deliver-skiff-first' &&
        action.type === 'board' &&
        state.skiff!.status !== 'delivered'
      )
        continue;
      const after = reduce(state, action, level);
      if (after.status === 'lost') continue;
      const nextMask =
        strategy === 'rabbits-first' && action.type === 'board'
          ? action.passengerIds.reduce((m, id) => m | (id === 'fern' ? 1 : 2), mask)
          : mask;
      const k = key(after, nextMask);
      if (!seen.has(k)) {
        seen.add(k);
        queue.push({ state: after, mask: nextMask, previous: i, action });
      }
    }
  }
  const actions: Action[] = [];
  for (let i = first; i > 0; i = queue[i].previous) actions.unshift(queue[i].action!);
  return {
    shortest: first < 0 ? null : queue[first].state.turn - start.turn,
    survivingStates: seen.size,
    winningStates: wins,
    actions,
  };
}

function trace(actions: Action[]) {
  const states = play(actions);
  return {
    actions,
    steps: states.map((s) => ({
      turn: s.turn,
      tide: s.tideLevel,
      boat: s.boatNodeId,
      skiff: s.skiff,
      aboard: s.aboard,
      delivered: s.delivered,
      ...(s.lossReason ? { loss: s.lossReason } : {}),
      status: s.status,
    })),
  };
}

test('exhaustive production search confirms shortest, rabbits-first, recovery and the early delivery trap', () => {
  const start = initial(level);
  const shortest = search(start),
    afterBoarding = search(start, 'rabbits-first'),
    afterDelivery = search(start, 'deliver-skiff-first'),
    early = search(play(earlyDelivery).at(-1)!);
  expect(shortest.shortest).toBe(13);
  expect(afterBoarding.shortest).toBe(14);
  expect(afterDelivery.winningStates).toBe(0);
  expect(early.winningStates).toBe(0);
  const witnesses = {
    staged: trace(staged),
    rabbitsFirst: trace(rabbitsFirst),
    recovery: trace(recovery),
    earlyDelivery: trace([...earlyDelivery, move('mooring'), move('bend'), move('reeds')]),
    missedCleat: trace([...rabbitsFirst.slice(0, 10), wait]),
  };
  for (const w of [witnesses.staged, witnesses.rabbitsFirst, witnesses.recovery])
    expect(w.steps.at(-1)!.status).toBe('won');
  expect(witnesses.earlyDelivery.steps.at(-1)!.loss).toEqual({
    code: 'PASSENGER_STRANDED',
    pierId: 'reeds-pier',
    passengerIds: ['fern', 'oat'],
  });
  expect(witnesses.missedCleat.steps.at(-1)!.loss).toEqual({
    code: 'SKIFF_LINE_FLOODED',
    pierId: 'yard-pier',
  });
  const report = {
    level: level.id,
    source: 'src/game/rules.ts · legalActions and reduce',
    method:
      'Breadth-first enumeration of all surviving states, all subsets and all legal directions. Time saturates at the final rise. Skiff arrival direction and passenger array order do not affect future legality.',
    searches: {
      unrestricted: shortest,
      rabbitsBoardedBeforeFirstAttachment: afterBoarding,
      securedBeforeAnyBoarding: afterDelivery,
      fromEarlySecuringAtTurnFour: early,
    },
    witnesses,
  };
  const file = 'reviews/nells-tow/production-witnesses.json';
  if (process.env.WRITE_NELL_WITNESSES === '1')
    writeFileSync(file, JSON.stringify(report, null, 2) + '\n');
  expect(JSON.parse(readFileSync(file, 'utf8'))).toEqual(report);
});

test('the tow never adds deck load, and both bend passages forbid it in either direction at every tide', () => {
  const attached = play(staged.slice(0, 2)).at(-1)!;
  expect(load(attached, level)).toBe(0);
  expect(draft(attached, level)).toBe(1);
  for (const edge of level.edges)
    for (const from of edge.nodes)
      for (const tideLevel of [0, 1, 2]) {
        const to = edge.nodes.find((id) => id !== from)!;
        const state = {
          ...attached,
          tideLevel,
          boatNodeId: from,
          skiff: { ...attached.skiff!, nodeId: from },
        };
        const action = move(to);
        expect(validate(state, action, level)).toBe(
          edge.towBlocked ? 'The tow cannot make this bend.' : null,
        );
        if (edge.towBlocked) expect(reduce(state, action, level)).toBe(state);
      }
  expect(validate(initial(level), take, level)).toMatch(/Driftwood Yard/);
  expect(validate(initial(level), moor, level)).toMatch(/in tow first/);
  expect(validate(attached, take, level)).toMatch(/already in tow/);
  expect(load(play(rabbitsFirst.slice(0, 11)).at(-1)!, level)).toBe(2);
  expect(initial(driftwoodYard).skiff).toBeUndefined();
  expect(driftwoodYard.piers.find((p) => p.nodeId === 'yard')!.elevation).toBe(1);
  expect(legalActions(initial(driftwoodYard), driftwoodYard)).not.toContainEqual(take);
});

test('forecasts distinguish occupied landings from collected towlines and safe moorings', () => {
  const state = play(rabbitsFirst.slice(0, 7)).at(-1)!;
  expect(occupiedPierDeadline(initial(level), level)?.pier.nodeId).toBe('reeds');
  expect(occupiedPierDeadline(state, level)).toMatchObject({
    pier: { nodeId: 'yard' },
    actions: 4,
  });
  expect(nextWaterChange(state, level)?.landings).toContainEqual(
    expect.objectContaining({ nodeId: 'yard', skiff: true }),
  );
  const stagedSafe = play(staged.slice(0, 7)).at(-1)!;
  expect(occupiedPierDeadline(stagedSafe, level)).toBeNull();
  expect(nextWaterChange(stagedSafe, level)?.landings).toContainEqual(
    expect.objectContaining({ nodeId: 'yard', skiff: false }),
  );
  const lastSafe = play(rabbitsFirst.slice(0, 10)).at(-1)!;
  expect(preview(lastSafe, take, level).state).toMatchObject({
    turn: 11,
    tideLevel: 2,
    status: 'playing',
    skiff: { status: 'attached' },
  });
  expect(preview(lastSafe, wait, level).state).toMatchObject({
    status: 'lost',
    lossReason: { code: 'SKIFF_LINE_FLOODED' },
  });
});

test('session restores line, heading, temporary berth, deliveries and tide through full Undo and restart', () => {
  const session = new Session(level),
    states = [structuredClone(session.state)];
  for (const action of staged) {
    const txn = session.commit(action);
    expect(txn).not.toBeNull();
    expect(session.commit(action)).toBeNull();
    expect(session.canAcceptCompletion).toBe(false);
    session.finish();
    states.push(structuredClone(session.state));
  }
  expect(states[3].skiff).toEqual({ status: 'attached', nodeId: 'mooring', arrivalFrom: 'yard' });
  expect(states[4].skiff).toEqual({ status: 'moored', nodeId: 'mooring', arrivalFrom: null });
  expect(session.result).toBeNull();
  expect(session.takeResult()).toBeNull();
  for (let i = states.length - 2; i >= 0; i--) {
    expect(session.undo()).toBe(true);
    expect(session.state).toEqual(states[i]);
    expect(session.takeCompletion()).toBe(false);
  }
  for (const action of staged.slice(0, 4)) {
    session.commit(action);
    session.finish();
  }
  expect(session.restart()).toBe(true);
  expect(session.state).toEqual(initial(level));
  expect(session.history).toEqual([]);
});

test.each([
  [home, moor],
  [moor, home],
])(
  'Harbor waits for both explicit deliveries and accepts the unscored win only once',
  (first, last) => {
    const session = new Session(level);
    for (const action of [...staged.slice(0, 11), first]) {
      session.commit(action);
      session.finish();
    }
    expect(session.state.status).toBe('playing');
    expect(session.takeCompletion()).toBe(false);
    const partial = structuredClone(session.state);
    session.commit(last);
    session.finish();
    expect(session.state.status).toBe('won');
    session.undo();
    expect(session.state).toEqual(partial);
    session.commit(last);
    session.finish();
    expect(resultFor(level.id, 13, 0)).toBeNull();
    expect(session.takeCompletion()).toBe(true);
    expect(session.takeCompletion()).toBe(false);
  },
);
