# FIRST_RESCUE_CLARITY_01 · Superseded direction

**Superseded by [GAMEPLAY_CLARITY_01](NEXT_TASK_GAMEPLAY_CLARITY.md).** The owner clarified that the game is unclear before any interaction and that the issue spans the game. This narrower first-level draft is retained as history; implement the game-wide brief.

## Owner feedback and workstream

The owner’s wife tried only the first level on the original private phone playtest. She could not understand what to do, found too many buttons and a packed screen, and heard no audio on iPhone. The owner confirmed the original site, not the lantern-rewards prototype. Her iPhone model, OS version, browser context, Silent Mode and saved sound preference are not established in this report.

Treat this as a separate original-playtest task on `m1-first-crossing`, delivered through draft PR #1. The skiff repair remains its own assignment on `lantern-rewards-prototype` / draft PR #2. Keep any implementation in progress safe; use a separate checkout if working concurrently. Local Codex implements; game direction reviews the opening; the owner supplies physical-phone and fresh-player observations.

Reference branch head: `8c08f867b7617ee77637a1264a2f94fb78226f1d`. The [published version 32 receipt](reviews/ios-playtest/deployment-confirmation.json) pins the original site’s runtime to `e59d661c45ff003ff5555c5a08ba7142bc6aaf4b`. Incorporate newer work safely. Read `AGENTS.md`, `docs/ART_DIRECTION.md`, `docs/REVIEW_WORKFLOW.md`, the current UI/audio code and [this feedback review](reviews/first-rescue-clarity/FEEDBACK.md).

Two outcomes need separate evidence and preferably separate commits: first-rescue understanding, and intentional sound on iPhone. A simulator can support both investigations; it cannot establish that the affected phone’s speaker is audible or that an unaided player understands the game.

## 1. Teach the first meaningful decision

Holding Pier starts at Stone with Moss aboard. Pip and Rue wait at Rabbit Pier, which floods after action four. The shallow passages have depth one; Moss aboard makes the ferry require depth two. The unfamiliar opening idea is leaving someone safely ashore to make the ferry shallow enough to reach the others.

Introduce that relationship in the actual scene. The opening should make these facts easy to identify: the ferry and Moss, the two waiting rabbits, Stone as a safe place to wait, and Harbor as home. Use a short verb-led objective such as **Bring Pip, Rue and Moss home**, with the existing portraits and rescue count.

Use one brief contextual explanation at a time near the relevant existing action or diagram. The first blocked-passage inspection is a natural place to explain that Moss can wait safely at Stone. Connect the unloading to the visibly lighter hull and newly usable shallow route. Looking at the map, opening help and choosing a preview cost no action; make that distinction clear when teaching the first flood countdown.

After Moss steps ashore, make the sailing affordance easy to discover. The current native portrait frame makes **Board Moss** the largest nearby button immediately after unloading him. Keep reboarding available as a legitimate action, with secondary emphasis in this first-use context. A short acknowledgment such as **The ferry can now cross the shallows** should connect the cause to the available movement without filling another corner with persistent text.

Teach the interaction and its consequence, then return control. The player still chooses and confirms real actions. Preserve normal action costs, tide timing, valid alternatives and scoring. Do not prescribe the complete winning route. Derive guidance from the real state so Undo, a different action, Restart and reload do not strand a scripted tutorial. Keep help dismissible and readily retrievable; returning captains and replays should avoid repeated introductory instruction.

## 2. Reduce competing controls

At ordinary phone size, establish one clear primary contextual action, with the goal and immediately relevant danger easy to find.

- Keep Menu and usable Undo readily accessible. Menu should give direct access to Sound, Restart and Help, including a way to mute during a crossing.
- Consolidate the existing Whole cove and Zoom controls into one clear map/view entry, with secondary camera choices inside it. The player must still be able to inspect offscreen rabbits and routes without knowing an undisclosed gesture.
- Give Wait secondary placement during the first rescue and retain its visible one-action cost. It remains a deliberate available move. Check later coves where waiting is useful before changing shared controls.
- Retain the compact deck/depth diagram and the next relevant flood countdown. Remove duplicate action counts, repeated status prose and persistent explanatory banners. Full inspection remains free and keyboard/touch accessible.
- Give the ordinary first-control view enough context to identify all three rescue roles: ferry, waiting neighbors and home. If the chosen phone framing places rabbits offscreen, provide a clear locator and map access.
- Keep the player’s camera stable during sailing. Respect browser bars, notches, portrait and short landscape without requiring fullscreen. Preserve comfortable labels and touch targets.

Simply enabling every existing Tips paragraph would add to the crowding. Compose the first-use explanation and the normal HUD together. Use the existing original dark-teal, warm wood and ivory visual language.

## 3. Finish the first rescue clearly

The arrival should make the achieved result obvious: the rescued group, large lit/unlit lanterns and an explicit current-trip count such as **This rescue: 2/3 lanterns**, driven by the actual result. Keep the prior best accessible without presenting it as this trip’s result.

Make **Continue to Bellwater** the clear first-arrival action. Put Moss’s optional request in the Harbor log, where its invitation, exact challenge and reward remain understandable. A quiet indication that a request is waiting is sufficient on the first arrival; avoid requiring the new captain to choose a second voyage before they understand normal Journey continuation.

Preserve accepted keepsakes, earned bests, pending chapter, explicit acceptance and terminal Undo. A closed result must still remain unaccepted. Existing captains must retain access to Moss’s request and their saved progress. The original build retains its earned-cove revisit rules.

## 4. Investigate and repair iPhone audio

The original runtime already activates its single AudioContext in a trusted click, resumes synchronously before awaiting the promise, retries a pending activation on another deliberate tap, and handles hidden/interrupted states. Adding a second generic unlock handler would duplicate existing behavior.

The current iOS review reports a simulator context reaching its running state, while explicitly leaving physical listening, Silent Mode and handset interruptions unverified. The first investigation should distinguish saved mute, activation failure, routing/Silent Mode, and interruption recovery. Inspect actual context state/time, resume outcome, master output and audio-session availability with developer-only diagnostics.

A concrete lead is iPhone ambient routing. WebKit explains that Web Audio’s default ambient behavior obeys Silent Mode and that an explicit playback audio session can change it. This is a hypothesis for the reported device, not a confirmed diagnosis. See [WebKit’s guidance](https://bugs.webkit.org/show_bug.cgi?id=237322#c6), [its routing explanation](https://bugs.webkit.org/show_bug.cgi?id=252746#c2) and the [Audio Session working draft](https://www.w3.org/TR/audio-session/).

Product intent: a captain who deliberately enables game sound should get a reliable attempt to play it. Preserve an intentional mute and the existing stop-when-hidden behavior. If routing is confirmed as the cause, use feature-detected session support appropriately on explicit sound intent, and document its effect on other playing audio. A playback session can interrupt other media. Keep unsupported browsers functional and avoid silent looping media workarounds or a new audio engine without demonstrated need.

Provide a clear, compact Sound/Retry interaction when activation has failed. Do not claim that a running context proves speaker output, and do not claim to detect the phone’s Silent Mode unless the platform actually exposes that information.

## 5. Verification and handoff

For the opening, capture matched native phone frames at first control, after leaving Moss ashore, the first route selection and arrival. Include 390×844 and 780×320 with realistic browser chrome/safe areas where available. Play from Home through the greeting, a complete first rescue and acceptance into Bellwater using normal controls. Exercise a wrong action, Undo, tide transition, help dismissal/reopening and reload. Test a returning captain with an existing best and Moss’s keepsake.

For audio, test Home → Play and explicit Sound on a physical iPhone Safari session if available. Listen to both music and a boarding effect through the phone speaker. Cover Silent Mode on/off, an intentionally muted reload, and background/foreground or an interruption. Record actual phone/OS/browser and sound route. If hardware is unavailable, ship the source-pinned diagnostic/fix candidate with the handset listening check still marked pending.

Run build, typecheck and focused UI/audio/save regressions for the changed code. Use existing checks for unrelated puzzle behavior. Check shared controls in a later cove where Wait and depth planning matter, so simplification does not remove needed tools. Update asset records only when a family changes.

Maintain a concise implementation review under `reviews/first-rescue-clarity/`, retaining this original feedback and source evidence. Report original failures separately from corrected results. Return a normal pushed handoff through draft PR #1 and an exact browser build for review. Keep PR #2’s skiff work independent. Publication follows review of this concrete result on the existing original playtest URL.

The fresh-player acceptance question is whether an uncoached person can identify who needs help, where home is, how to make the first meaningful move and what the next flood threatens. Observe the first transfer, first sail and first arrival choice. The test does not require the optimal nine-action solution.
