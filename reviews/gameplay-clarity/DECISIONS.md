# Reading the cove and choosing an action

The [untouched Holding Pier](before/portrait/holding-pier.png) had a prominent **Let Moss ashore** button and a Harbor counter. The [Bellwater opening](before/portrait/bellwater.png) warned about Low Pier while its rabbits were outside the frame. The [Lantern Reach opening](before/portrait/lantern-reach.png) offered two transfers beside Wick Landing before explaining how to sail or where the other neighbors were.

The ferry sign now gives the rescue goal, destination, progress, occupied deck slots and aboard/waiting roles. Opening it lists waiting neighbors by landing with a locator for each group. The countdown identifies the next occupied landing, winch or reversing current. The captain can open the full forecast and locate its threatened landing.

At rest, **Sail**, **Passengers** and **Wait · 1 action** share the decision area. **Open bridge** appears at its signal while the winch is dry and the bridge closed. Picking a passage from the list or tapping it on the chart opens the same free inspection. A disabled sail shows the limiting fact. Returning to the other routes, changing passengers or closing the inspection costs no action.

| Played situation | Portrait | Short landscape |
|---|---|---|
| Wide Berth, four neighbors aboard the six-space ferry | [Loaded ferry](decisions/390x844/wide-berth-loaded.png) | [Loaded ferry](decisions/780x320/wide-berth-loaded.png) |
| High Quay selected on the same turn | [Passage and arrival depths](decisions/390x844/wide-berth-passage.png) | [Passage and arrival depths](decisions/780x320/wide-berth-passage.png) |
| Far Shore, Rush Landing with Thistle aboard | [Rowan at the berth limit](decisions/390x844/far-shore-rush-limit.png) | [Rowan at the berth limit](decisions/780x320/far-shore-rush-limit.png) |

These are full browser frames taken after playing the moves through the shared interface. The setup loads a valid Journey checkpoint at each cove’s opening. At Wide Berth, selecting High Quay left the counter at one. At Rush Landing, Thistle’s ferry could arrive at depth three. Boarding Rowan would require four. Rowan’s blocked transfer, the available **Let Thistle ashore** action and the occupied landing’s flood deadline are visible together.

The short-landscape Rush inspection covers part of the unselected Harbor shoreline. The ferry, Rowan’s and Peat’s map labels, the forecast and both transfer choices remain visible. At whole-cove scale some labels can be omitted where they would collide. Map and the crew locator remain available. On the first final landscape run, a quick automated Board tap left the counter at zero without opening the chooser. The same run passed with input tracing and unchanged code. This does not establish reliability for every rapid touch sequence.

The accompanying JSON records each screenshot’s size, browser, action count and hashes of the image, production script and stylesheet. These stills use touch-emulated Chromium on Windows with Reduced Motion enabled. Both crossings and transfers use normal controls. The main review links separate footage at ordinary speed and separate iPhone evidence. [Game source](https://github.com/EDLMGit/Lastferry/commit/ec8c2c1abb591cb6e4ce57e185983cec07bc070c) · [Reproducible browser checks](../../tests/e2e/gameplay-clarity-decisions.spec.ts) · [Instrument checks](../../tests/unit/cove-decisions.test.ts)
