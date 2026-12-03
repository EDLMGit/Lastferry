# Nell’s tow · design candidate

This is a planning candidate for the optional twelve-lantern job. The existing Driftwood puzzle supplies the geography and baseline rules. Implement the job under its own identity and confirm the candidate with production-rule search and play. The independent model and its witnesses provide reproducible design calculations.

[Source Driftwood data](https://github.com/EDLMGit/Lastferry/blob/57491cba0d0bf963cef4659e40f6ce1f42ab2cf6/data/driftwood-yard.level.json) · [Independent model](design-model.py) · [Calculated witnesses](design-witnesses.json)

## Starting situation

The empty four-space ferry begins at Harbor. Fern and Oat each need one space and wait at Reed Landing. Nell’s empty skiff is tied at Driftwood Yard. Nell receives the completed tow at Harbor. The objective requires both rabbits delivered and the skiff secured at Harbor.

The first rise follows action 7. The second follows action 11. Actions complete before the tide rises. Reed Landing has elevation 1 and the Yard cleat has elevation 2 for this job. Harbor and High Mooring have elevation 3. All node depths are 3 before tide. An empty ferry needs depth 1 and a ferry with either or both rabbits needs depth 2.

| Passage | Base depth | Ferry with attached skiff |
| --- | --- | --- |
| Harbor ↔ Yard | 2 | Allowed |
| Yard ↔ High Mooring | 2 | Allowed |
| Harbor ↔ High Mooring | 3 | Allowed |
| High Mooring ↔ Shallow Bend | 1 | Turning clearance blocks the tow |
| Shallow Bend ↔ Reed Landing | 1 | Turning clearance blocks the tow |

Attach and moor each take one action. They require the ferry and the skiff together at a dry mooring. The skiff can be left at any such mooring. An unattached skiff at the flooded Yard cleat is afloat but inaccessible. The ferry’s load and the tow’s turning clearance are separate constraints. Once the rabbits are aboard at action 7, they can leave their flooded landing using the now-deeper channel.

## The staged route

| Action | Decision or movement |
| --- | --- |
| 1 | Sail from Harbor to Yard. |
| 2 | Take the tow. |
| 3 | Sail to High Mooring. |
| 4 | Moor the skiff there. |
| 5 | Sail the empty ferry to Shallow Bend. |
| 6 | Sail to Reed Landing. |
| 7 | Board Fern and Oat before the rise resolves. |
| 8 | Sail to Shallow Bend. |
| 9 | Sail to High Mooring. |
| 10 | Take the skiff back in tow. |
| 11 | Sail to Harbor. |
| 12 | Bring Fern and Oat home. |
| 13 | Secure the skiff. |

The reward for looking ahead is use of the low-water interval. Moving the skiff to a useful berth occupies the same time that the direct rabbit-first route spends waiting for the loaded ferry to clear the shallows.

## A reasonable alternative

Take Harbor → High Mooring → Shallow Bend → Reed Landing and board the rabbits at action 4. Wait for actions 5, 6 and 7. Return through the bend at 8, High Mooring at 9 and Yard at 10. Attach at 11 before the Yard cleat submerges. Sail to Harbor at 12, deliver the rabbits at 13 and secure the skiff at 14. The waits must clearly show the required depth and the impending rise. Judge their pacing during actual play.

## A tempting failure and recovery

Sail to Yard, take the tow, sail to Harbor and secure it on action 4. Reaching and boarding the rabbits takes four further actions. Their landing floods after action 7. The captain can anticipate this from the same route and forecast inspection available at the start.

Taking the tow early is recoverable. Moor it back at Yard on action 3, then sail via High Mooring and the bend to board the rabbits on action 7. Return to Yard and attach on action 11. The whole job completes in 14 actions. Undo remains available as well.

## Evidence scope

The independent model enumerates both rabbits separately, their possible temporary unloads, sailing, waiting, attaching and mooring. It finds a shortest surviving 13-action win, the two 14-action witnesses and no winning continuation after the action-4 early skiff delivery. Its time key saturates after the final rise, when the future rules stop changing. Flooded successors are treated as terminal losses.

Run `python reviews/nells-tow/design-model.py` to regenerate the witnesses. These calculations are for the proposed rule extension. The shipped reducer, tow animation, phone controls, actual route clearance and player difficulty still need implementation and verification. Codex may revise the candidate in response to that evidence and should record the reason.
