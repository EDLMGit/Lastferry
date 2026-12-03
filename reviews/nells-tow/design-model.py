"""Independent design model for Nell's towing candidate.

This independent planning model preserves Driftwood's five nodes, depths,
capacity and tide timings, raises this job's Yard pier to elevation 2, and adds
one empty skiff. The ferry cannot take the attached skiff through Shallow Bend.
All legal rabbit subset transfers are enumerated. Empty skiff displacement is
separate from ferry load. Time saturates in visited keys after the final rise,
when the future rules stop changing, so this finite reachability search is
exhaustive for this candidate model. Codex must verify against production rules.
"""

from collections import deque
from dataclasses import dataclass, asdict, replace
from itertools import combinations
from pathlib import Path
import json


@dataclass(frozen=True)
class State:
    turn: int = 0
    boat: str = 'harbor'
    rabbits: tuple[str, str] = ('reeds', 'reeds')
    skiff: str = 'yard'


EDGES = {
    ('harbor', 'yard'): 2,
    ('yard', 'mooring'): 2,
    ('harbor', 'mooring'): 3,
    ('mooring', 'bend'): 1,
    ('bend', 'reeds'): 1,
}
ELEVATION = {'harbor': 3, 'yard': 2, 'mooring': 3, 'reeds': 1}
NAMES = {
    'harbor': 'Harbor', 'yard': 'Yard', 'mooring': 'High Mooring',
    'bend': 'Shallow Bend', 'reeds': 'Reed Landing',
}
RABBITS = ['Fern', 'Oat']


def tide(turn):
    if turn >= 11:
        return 2
    return 1 if turn >= 7 else 0


def loss_reason(state):
    water_level = tide(state.turn)
    if any(location in ELEVATION and water_level >= ELEVATION[location]
           for location in state.rabbits):
        return 'PASSENGER_STRANDED'
    if state.skiff in ELEVATION and water_level >= ELEVATION[state.skiff]:
        return 'SKIFF_MOORING_INACCESSIBLE'
    return None


def lost(state):
    return loss_reason(state) is not None


def won(state):
    return all(location == 'delivered' for location in state.rabbits) and state.skiff == 'delivered'


def state_key(state):
    return (min(state.turn, 11), state.boat, state.rabbits, state.skiff)


def actions(state):
    if lost(state) or won(state):
        return []
    successors = []
    water_level = tide(state.turn)
    # Total rabbit load is at most two spaces. Every berth has base depth 3.
    draft = 2 if 'aboard' in state.rabbits else 1

    def add(label, **changes):
        successors.append((label, replace(state, turn=state.turn + 1, **changes)))

    for (start, end), depth in EDGES.items():
        destination = end if state.boat == start else start if state.boat == end else None
        if destination is None or depth + water_level < draft:
            continue
        if state.skiff == 'attached' and 'bend' in (state.boat, destination):
            continue
        add('Sail ' + NAMES[destination], boat=destination)

    if state.boat in ELEVATION and water_level < ELEVATION[state.boat]:
        unload_to = 'delivered' if state.boat == 'harbor' else state.boat
        for verb, origin, destination in [
            ('Board', state.boat, 'aboard'), ('Unload', 'aboard', unload_to)
        ]:
            candidates = [i for i, location in enumerate(state.rabbits) if location == origin]
            for size in range(1, len(candidates) + 1):
                for group in combinations(candidates, size):
                    locations = list(state.rabbits)
                    for i in group:
                        locations[i] = destination
                    add(verb + ' ' + ','.join(RABBITS[i] for i in group), rabbits=tuple(locations))
        if state.skiff == state.boat:
            add('Attach skiff', skiff='attached')
        if state.skiff == 'attached':
            destination = 'delivered' if state.boat == 'harbor' else state.boat
            label = 'Secure skiff' if state.boat == 'harbor' else 'Moor skiff'
            add(label, skiff=destination)
    add('Wait')
    # Waiting passengers flood after the action, as in the actual game.
    # A moored skiff floats, but the inaccessible cleat makes this job unrecoverable.
    # The candidate ends with that distinct reason, preserving Undo recovery.
    return [(label, next_state) for label, next_state in successors if not lost(next_state)]


def search(start=State(), prohibited=None):
    queue = deque([(start, [])])
    visited = {state_key(start)}
    first_win = None
    winning_states = 0
    while queue:
        state, path = queue.popleft()
        if won(state):
            if first_win is None:
                first_win = state, path
            winning_states += 1
            continue
        for label, successor in actions(state):
            if prohibited and prohibited(state, label, successor):
                continue
            key = state_key(successor)
            if key not in visited:
                visited.add(key)
                queue.append((successor, path + [(label, asdict(successor))]))
    return first_win, len(visited), winning_states


def walk(labels):
    state = State()
    states = []
    for label in labels:
        state = next(successor for action, successor in actions(state) if action == label)
        states.append(asdict(state))
    return state, states


results = {}
scenarios = {
    'optimal': None,
    'rabbits_boarded_before_attach': lambda s, action, n: action == 'Attach skiff' and 'reeds' in s.rabbits,
    'skiff_delivered_before_boarding': lambda s, action, n: action.startswith('Board ') and s.skiff != 'delivered',
}
for name, restriction in scenarios.items():
    victory, states, winning = search(prohibited=restriction)
    results[name] = {
        'turns': victory[0].turn if victory else None,
        'path': victory[1] if victory else None,
        'reachable_states': states,
        'winning_terminal_states': winning,
    }

simple_alternative = [
    'Sail High Mooring', 'Sail Shallow Bend', 'Sail Reed Landing', 'Board Fern,Oat',
    'Wait', 'Wait', 'Wait', 'Sail Shallow Bend', 'Sail High Mooring',
    'Sail Yard', 'Attach skiff', 'Sail Harbor', 'Unload Fern,Oat', 'Secure skiff',
]
recovery = [
    'Sail Yard', 'Attach skiff', 'Moor skiff', 'Sail High Mooring',
    'Sail Shallow Bend', 'Sail Reed Landing', 'Board Fern,Oat',
    'Sail Shallow Bend', 'Sail High Mooring', 'Sail Yard', 'Attach skiff',
    'Sail Harbor', 'Unload Fern,Oat', 'Secure skiff',
]
for name, labels in [('simple_alternative', simple_alternative), ('early_attach_recovery', recovery)]:
    state, steps = walk(labels)
    assert won(state) and state.turn == 14
    results[name] = {'turns': state.turn, 'actions': labels, 'states': steps}

early_delivery, steps = walk(['Sail Yard', 'Attach skiff', 'Sail Harbor', 'Secure skiff'])
victory, reachable, winning = search(early_delivery)
assert victory is None
results['early_delivery'] = {'state': asdict(early_delivery), 'can_win': False, 'reachable_states': reachable}
assert results['optimal']['turns'] == 13
Path(__file__).with_name('design-witnesses.json').write_text(json.dumps(results, indent=2) + '\n')
print('Independent model: 13-action optimum, 14-action rabbits-first and recovery, early delivery loses.')
print('Search covers surviving states in this independent model; flooded successors are terminal losses.')
