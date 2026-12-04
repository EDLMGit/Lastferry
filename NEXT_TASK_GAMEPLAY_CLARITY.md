# GAMEPLAY_CLARITY_01 · Make the game understandable before a tap

## Owner correction and scope

The owner clarified the fresh-player feedback: **she was lost before interacting, and the concern is the game’s overall intuitiveness, not only its first level.** The earlier FIRST_RESCUE_CLARITY_01 draft was too narrow and is superseded by this assignment.

Redesign the shared information hierarchy and interaction structure across ordinary play, Home, arrival and earned revisits. First-use help is supplementary. The normal game must communicate its goal, subjects, available actions and consequences without a tutorial overlay explaining away an unclear screen.

Local Codex implements this on `m1-first-crossing` through draft PR #1. The skiff work continues independently on `lantern-rewards-prototype` / draft PR #2. Keep any local work safe and use a separate checkout if working concurrently. Reference documentation head: `1f3fc041a8c9f8c8a88f8a997abe9db0a906c05b`. The [original site’s recorded version 32](reviews/ios-playtest/deployment-confirmation.json) uses runtime `e59d661c45ff003ff5555c5a08ba7142bc6aaf4b`. Incorporate newer work safely.

Read `AGENTS.md`, `docs/ART_DIRECTION.md`, the shared UI/layout code, the current audio lifecycle and [the feedback record](reviews/first-rescue-clarity/FEEDBACK.md). The design evidence includes Holding Pier, Bellwater and Far Shore; review early and later coves throughout implementation.

## 1. Establish the situation before any interaction

Every untouched cove view should make these questions answerable:

- What am I trying to achieve, and how far have I got?
- Which vessel do I control, and who is aboard?
- Who is waiting, where are they, and which destination is home?
- What looks selectable, and what kinds of action can I take?
- What will change after actions, and where does the next consequential change occur?

Use an active objective such as **Bring 3 neighbors home**, with the actual rescue count and identities available. Home needs a distinct, consistent visual role beside its real landmark. Passengers aboard, waiting and delivered must remain distinguishable. Optional jobs must name their extra objective when applicable.

Use the scene to communicate: recognizable passengers, a clear ferry, named destinations, consistent selection markers and honest route availability. Avoid expanding the HUD into a written rulebook. Essential waiting groups should be visible or have an explicit locator and obvious map access. A warning about an offscreen landing must help the player locate that landing.

First control on a new cove uses deliberate, useful framing. Ordinary action selection and sailing preserve the player’s view. Portrait, short landscape, browser bars and safe areas must work without requiring fullscreen or an undisclosed pan gesture.

## 2. Give the shared interface a consistent structure

Compose three related areas: a compact objective/current situation, the readable cove, and one predictable contextual action area. Place the information needed for a decision together.

**At rest, show the available kinds of action without pretending to recommend a strategy.** Clear entry points such as **Sail** and **Passengers** may be useful; Codex should evaluate their wording and layout in the actual game. Existing world targets can select the same intents. A single prominent commit button should express the player’s selected destination or passenger action.

Use the same interaction meaning throughout the coves:

1. Select a destination, passenger action or other game operation for free.
2. See its action cost and immediate consequence.
3. Commit through a clear verb with its destination or subjects.
4. See the change in the world and instruments.
5. Undo if desired.

Preserve prompt existing interactions when their consequence is clear. Avoid adding unnecessary confirmations to every routine tap. The requirement is a consistent, legible relationship between selection, commitment and result.

Keep **Board**, **Let ashore** and **Bring home** distinct and understandable. At a dock, presenting an available action must not accidentally imply that it is the next correct move. The Holding Pier **Board Moss** example illustrates this: immediately after unloading him, that large button competes with the less obvious sailing interaction. Fix the hierarchy across docks instead of hard-coding the winning next move.

Blocked choices should remain understandable. Show their actual limiting fact in the same context as the selection. Valid alternatives remain available; the interface does not choose the optimal route or hide lawful moves.

Keep Undo readily accessible. **Wait is a gameplay action** with a visible one-action cost and belongs with game decisions, especially in later coves. Settings, Sound, Restart and Help belong in Menu. Consolidate camera choices into one clearly labeled map/view entry, with secondary adjustments inside it. Ensure mute remains reachable during travel. Use recognizable icons together with brief labels where the meaning is not already clear.

## 3. Make the instruments explain the selected decision

Retain the graphical load and depth language. Consolidate duplicated readings and prose before shrinking labels or replacing everything with icons.

When a passage is selected, compare the ferry’s requirement with that passage’s water. When passengers are selected, compare the resulting load/draft with the berth or relevant route. Identify which place the comparison describes. A comfortable depth at the current dock must not look like permission to cross a shallower passage.

Show one concise next consequential tide event and relate it visibly to its location. Keep a legible action countdown and access to the complete free forecast. Avoid repeated action counts in several panels and warnings about already irrelevant empty landings. Inspecting, planning and reading are free; action commitment advances the tide.

Far Shore is an important acceptance case: reaching a landing and being able to board its passenger are different questions. Their explanation should be readable together. Lantern Reach must keep bridge operation and Wait discoverable within the same action structure. More advanced coves should add a decision, not a new interface to decipher.

## 4. Carry that clarity through Home, rewards and replay

Home should clearly show **Continue**, its actual destination, progress, and a way to revisit rescued coves. Harbor log can retain its character while explaining that it contains rescued coves, keepsakes and optional requests. Preserve earned access; an all-coves Practice picker is not part of the ordinary player flow.

Every arrival should answer: who came home, how many lanterns this trip earned, and where the main button leads. Use the existing rescued figures, large lit/unlit lanterns and an explicit current-trip count. Keep the personal best distinguishable from the current attempt.

Make the saved Journey continuation the clear primary action, including a pending scene, supper or a completed Journey. Keep optional requests accessible in the Harbor log, with their task, reward and return destination clear when opened. Their presence should not obscure the normal onward journey.

Preserve accepted keepsakes, earned bests, chapter checkpoints, explicit result acceptance and terminal Undo. A closed result remains unaccepted. This shared clarity pass does not introduce the prototype’s new reward tiers into the original playtest.

## 5. iPhone sound: separate reliability evidence

The owner confirmed the original site. Handset model, OS, browser context, saved mute and Silent Mode remain unknown.

The deployed code already activates/resumes one AudioContext from trusted clicks and handles retries, hidden pages and interrupted states. The [existing iOS review](reviews/ios-playtest/REVIEW.md) established a simulator running state and explicitly left physical listening and Silent Mode unverified.

Diagnose the actual failure before adding another generic unlock handler. Distinguish saved mute, activation failure, routing/Silent Mode and interruption recovery using developer-only observations of context state/time, resume outcome, master output and audio-session availability.

WebKit documents ambient Web Audio routing obeying Silent Mode and an explicit playback session as an alternative. This is a credible lead, not a diagnosis of the reported phone. [WebKit guidance](https://bugs.webkit.org/show_bug.cgi?id=237322#c6) · [Routing tradeoff](https://bugs.webkit.org/show_bug.cgi?id=252746#c2) · [Audio Session working draft](https://www.w3.org/TR/audio-session/).

If confirmed, feature-detect the appropriate session behavior for deliberate Sound on, preserve intentional mute and hidden-page suspension, and record the effect on other playing media. Playback can interrupt other audio. Keep unsupported browsers working. A running context must not be reported as proof of physical speaker output.

## 6. Implement, inspect and verify the whole flow

Develop the shared design against representative real states before propagating it across the twelve Journey coves. Inspect untouched opening frames first. Iterate on actual in-game layout; a mockup or guided optimal run is insufficient.

Required representative coverage:

| Situation | What the presentation must establish |
| --- | --- |
| Holding Pier before any tap | Goal, controlled ferry, aboard/waiting roles, home and available kinds of action |
| Bellwater opening | Transferable control meanings and a findable threatened landing, including offscreen handling |
| Wide Berth with a loaded ferry | Larger groups remain readable and contextual controls stay clear of figures |
| Far Shore at the berth limit | Reaching a landing versus boarding there, with the relevant comparison together |
| Lantern Reach | Bridge operation, Wait, route inspection and their actual costs |
| Arrival, Home and earned replay | Current lamps, prior best, onward destination, progress and an understandable return path |

Use native portrait and short-landscape captures, including realistic browser chrome when available. Run complete rescues through normal controls in an early and a later cove, with wrong-action recovery, Undo across a tide, final Undo/redelivery and actual accepted continuation. Check all remaining coves for shared layout/interaction regressions; reuse existing rule proofs where production rules are unchanged.

Run build, typecheck and focused UI/audio/save regressions. Add tests for concrete changed behavior rather than duplicating the renderer. Preserve the deterministic puzzle rules, scoring, valid alternatives and existing saved values.

For audio, listen to music and a transfer effect through a physical iPhone speaker if available. Cover intentional Sound on, Silent Mode on/off, muted reload, background/foreground and an interruption. If no handset is available, deliver the source-pinned candidate with physical listening still pending.

Record actual implementation, source, environment, matched frames, normal-speed interaction and remaining limits under `reviews/gameplay-clarity/`. Keep the initial feedback and superseded brief as history. Push normally, keep PR #1 draft, and hand off the exact browser build for review before updating the existing original Site.

Human acceptance starts before any tap and continues into an unfamiliar cove: can someone identify the situation, form a plan, operate the game and understand the result without a narrator? They need not discover the optimal solution. The interface should support their own reasoning.
