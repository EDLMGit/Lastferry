# First-rescue feedback · original phone playtest

## Observation from the owner

On 4 December 2026 the owner reported that his wife tried only the first level, did not understand what to do, found too many buttons and a packed screen, and heard no audio on iPhone. In a follow-up he confirmed that she used the **original phone playtest**, not the lantern-rewards prototype.

The exact handset, OS, browser context, sound setting and first hesitation were not supplied. This is a first-player report about the opening. It does not establish a defect in the difficulty of later coves.

## Source and review scope

The repository’s [version 32 receipt](https://github.com/EDLMGit/Lastferry/blob/8c08f867b7617ee77637a1264a2f94fb78226f1d/reviews/ios-playtest/deployment-confirmation.json) identifies runtime `e59d661c45ff003ff5555c5a08ba7142bc6aaf4b`. Reference branch head: `8c08f867b7617ee77637a1264a2f94fb78226f1d`.

The director pass inspected the current level/UI source, existing native iPhone simulator images and the audio activation/lifecycle code. No new gameplay session or physical iPhone listening was performed. The source matches the relevant original deployed runtime; the native screenshots were supplied by the existing simulator run.

## Observations that inform the next assignment

### The opening teaches several relationships at once

The ferry starts at Stone with Moss already aboard. Pip and Rue are at low Rabbit Pier. The ferry needs depth two with Moss; the shallow routes begin at one. Rabbit Pier floods after action four. This makes temporary offloading the first unfamiliar concept a new captain encounters. [Level definition](https://github.com/EDLMGit/Lastferry/blob/e59d661c45ff003ff5555c5a08ba7142bc6aaf4b/data/holding-pier.level.json).

The user’s report supports a first-use teaching pass. Its exact effectiveness remains a playtest question.

### The visible action after unloading points back to the previous state

The [native portrait frame](https://github.com/EDLMGit/Lastferry/blob/8c08f867b7617ee77637a1264a2f94fb78226f1d/reviews/ios-playtest/native/02-holding-portrait.jpg) is after Moss has stepped ashore at action one. **Board Moss** is the large nearby contextual button; the rabbits are offscreen and the Shallows target is smaller. Undo, Wait, Menu, Sound, instruments, the flood panel, Whole cove and Zoom all compete for attention.

This is a concrete hierarchy problem to address. The action is legal; its prominence can mislead a new player about the intended next interaction. The next brief preserves the action while teaching staging and sailing clearly.

### The available sound evidence does not establish handset audibility

The [existing iPhone review](https://github.com/EDLMGit/Lastferry/blob/8c08f867b7617ee77637a1264a2f94fb78226f1d/reviews/ios-playtest/REVIEW.md) explicitly excludes speaker listening, Silent Mode behavior and handset interruptions. It establishes an AudioContext running state in a simulator.

The deployed code already handles trusted-click activation, pending resume retries and interrupted/hidden state. [main.ts](https://github.com/EDLMGit/Lastferry/blob/e59d661c45ff003ff5555c5a08ba7142bc6aaf4b/src/main.ts) · [atmosphere.ts](https://github.com/EDLMGit/Lastferry/blob/e59d661c45ff003ff5555c5a08ba7142bc6aaf4b/src/audio/atmosphere.ts).

Ambient-session routing and Silent Mode are a source-supported investigation lead, not a confirmed cause on this phone. [WebKit explanation](https://bugs.webkit.org/show_bug.cgi?id=237322#c6).

## Direction

Commission [FIRST_RESCUE_CLARITY_01](../../NEXT_TASK_FIRST_RESCUE_CLARITY.md) on the original-playtest branch. It covers a focused first-cove introduction, simpler control hierarchy, a clear first arrival and separately evidenced iPhone audio diagnosis/repair.

The skiff presentation repair stays on draft PR #2. This record and the brief are direction documents; they do not change either playable build.
