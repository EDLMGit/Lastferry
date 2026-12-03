# NELL_TOW_01 · Give Nell’s letter a crossing

Build the optional job promised by the twelve-lantern reward on `lantern-rewards-prototype`, and deliver it through draft PR #2. The reviewed source is `57491cba0d0bf963cef4659e40f6ce1f42ab2cf6`. [Lantern reward review](reviews/lantern-rewards/REVIEW.md) · [Prototype playtest](https://last-ferry-lantern-rewards.abumech.chatgpt.site/).

At twelve accepted Journey lanterns, Nell’s open letter offers **Take Nell’s tow**. The captain returns to Driftwood Yard to bring her empty skiff and Fern and Oat to Harbor. The new decision is where to put the skiff while the ferry collects the rabbits. The two vessels need room to turn and cannot negotiate Shallow Bend together. A high mooring gives the captain a place to leave the tow.

## The job at the first dock

Reuse Driftwood’s islands, named nodes, ferry and known passengers. Put Nell at Harbor to receive the skiff, with Fern and Oat waiting at Reed Landing. The captain starts with an empty four-space ferry at Harbor. Give this optional job its own level identity, `nells-tow`.

Use [the candidate routes](reviews/nells-tow/DESIGN_CANDIDATE.md) as a starting point for the playable puzzle. The short independent design model found a useful plan that stages the skiff at High Mooring and a slower alternative that collects the rabbits first. Production rules and actual play decide the final timing. Preserve a reason to consider both routes and a recoverable early mistake. The interesting result is using low water to prepare the later return.

At the helm show the normal home objective with the two neighbors and the skiff. Let players inspect, before committing, what is waiting where, which landing floods first and which passages a tow can negotiate. Keep the existing tide and depth diagrams. Include a still-moored skiff when deciding which approaching flood matters, and clear the Yard warning once its towline has been collected. Use a tow symbol and a short route-specific reason beside a blocked passage. A line such as **The tow cannot make this bend** explains the consequence. Let the captain discover which safe mooring to use.

## One new action family

**Take the tow** and **Moor the skiff** each cost one normal action at a reachable dry mooring. Attach the skiff only where it actually is. Moor it where the ferry actually is. Its empty hull travels behind the ferry, leaves the deck’s passenger load and draft to the current load rules, and has its own turning-clearance constraint. Give the relevant passages an explicit rule matched to their visible shape. Resolve transfers, action time and the rise in the same order as the existing game.

A skiff left at a low cleat keeps floating when the landing floods, but its line becomes inaccessible. Explain that specific failure and retain Undo. On the candidate map the Yard cleat goes under on the second rise. High Mooring is usable throughout the job. At Harbor, mooring the skiff completes its delivery. Both the passenger delivery and skiff delivery must be completed for the arrival. They remain separate visible actions and may occur in either order. The player can stop, inspect or Undo between them.

Put the skiff, mooring location and tow status in the same game state/history as the ferry and passengers. Preview actions through the production rules. Restart and Undo must restore the whole situation, including the rope, skiff heading, temporary berth, tide and delivered state. Cover partial completion at Harbor and the last action. Ordinary rescue levels use their current state defaults.

## Make the tow look satisfying

Draw a small empty working skiff from the game’s existing wood, trim and water materials. It should visibly follow the ferry’s previous path with a readable rope, turn after the ferry and settle alongside its mooring. Keep the rope attached at both ends. Check the combined moving footprint against banks, dock legs and route bends in both directions. Use the usual tap-to-sail controls and the player’s chosen view. Frame both hulls at the normal portrait and short-landscape camera before choosing a larger model or longer rope. Show an identifiable moored skiff when the captain leaves it behind.

The handoff should include a few seconds of departure, a bend and a mooring at ordinary playback speed. Reduced Motion still shows the correct positions and the action’s result. Size, timing, route clearance and implementation belong to Codex’s production pass.

## Earn it and return to the Journey

Use the existing twelve-lantern eligibility calculation for the entry and its handler. Both a newly qualified captain and a returning captain with accepted bests can take the job. A restarted Journey with twelve stored lanterns also qualifies. Below twelve, the sealed letter continues to show the real remaining amount. Production direct links use the same eligibility check. Once available, the invitation is a real action in the open letter.

Completion earns **Nell’s tow**, an illustrated Harbor log keepsake showing the skiff safely beside Nell. Award it on the existing explicit result acceptance. Make that completion independent of the mastery result, because this side job has no lantern target. In particular, inspect the current `keepRescue` early return when `Session.takeResult()` returns null. A successful job needs a valid acceptance route even with no mastery result. Keep the Journey total derived from the eight rated Journey coves. Repeated job completions can reopen the keepsake and offer another attempt. Migrate the strict two-entry Harbor log format so an existing captain retains both Rue’s and Moss’s pages when Nell’s is added. Include those keepsakes in the old-save check.

The result’s primary action goes to the captain’s actual saved chapter, including a pending scene, supper or the completed Journey’s Harbor log. The job opens separately from the chapter checkpoint. Its own saved completion belongs in the Harbor log, alongside the twelve-cove Journey progress. Use the existing return-destination behavior. Test repeated taps, a closed unaccepted result, terminal Undo, reload and a real unavailable-save retry. Explain when the award lasts only for the current visit using the existing saving feedback.

## Verify the player’s choices

Implement the tow rule in production, then use that same rule set to establish the shortest complete job and safe alternative witnesses. Test the tempting early delivery and record its actual reason for losing the later rescue. The candidate calculation gives thirteen and fourteen actions, but those numbers are a starting hypothesis. If playing the job exposes an obvious or tedious choice, adjust the candidate and record the reason.

Play both safe strategies through the normal controls in the minified production build. Show a recovery from an early attachment, an Undo across the tide and the last delivery, and the complete accepted return into the captain’s saved Journey. Include a twelve-lantern old captain, a fresh locked profile and the restarted-Journey case. Existing masteries and the original Driftwood puzzle should pass their existing checks. Run build, typecheck, relevant regression checks and asset validation for the new model/illustration.

Deliver a separate prototype browser update with a source-pinned playable link, concise review, a normal-speed excerpt with runtime sound if capture supports it, settled phone frames and recorded production witnesses. Keep the existing prototype origin and save compatibility so its returning captains can reach the new job. Identify emulated and physical-device observations. Publication goes to the prototype’s existing private audience.

The twenty-four-lantern Harbor Lights celebration follows the player’s experience of this reward.
