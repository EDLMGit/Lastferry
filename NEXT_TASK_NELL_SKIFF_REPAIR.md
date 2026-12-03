# NELL_SKIFF_REPAIR_01 · A little boat that feels afloat

## Decision and assignment

The owner reports that Nell’s skiff looks sunken, has water inside and moves strangely. Review of the exact supplied images, video frames and source supports those concerns. The current presentation needs revision. Local Codex owns this implementation; game direction will review the resulting boat in ordinary play.

Build a convincing small wooden dinghy for the existing Nell job. Keep this pass focused on its model, water contact, tow motion and visibility. The broader reward direction is toward visible improvements to the captain’s own ferry. A future Nell refit could give its deck, hull trim and cabin a coordinated finish on both ferry sizes. That is a subsequent reward decision; this assignment makes the current optional job presentable.

Work on `lantern-rewards-prototype` through draft PR #2. Reviewed baseline: `80d06d48a65dd62a06e27ae184802384e6a234fd`. Read [the director review](reviews/nells-tow/DIRECTOR_REVIEW.md), `AGENTS.md`, `docs/ART_DIRECTION.md`, the existing [tow brief](NEXT_TASK_NELL_TOW.md), `src/scene/tow-skiff.ts`, and the current clearance tests. Preserve any newer owner work and commit normally.

## What the player should see

At the Yard, a small working boat rests on the water. Its warm dry interior, solid sides, pale rim, bow and transom remain recognizable beside the ferry. When the captain takes the tow, the line draws the dinghy into position. It follows after the ferry through a bend, then comes gently to its berth. It remains clearly afloat when left behind and when the tide rises.

The result should belong beside the existing yellow ferry and red cabin. Favor a coherent silhouette, visible side depth, fitted wooden floor and two simple seats. Use the existing original wood and painted-trim language. Small oar or cleat details can support that silhouette. The whole boat needs to read at the ordinary portrait and short-landscape camera before any close-up is used for review.

## 1. Model and water contact

The current five narrow floor strips leave exposed areas around the sides, bow and transom. The boat root is placed at the animated water height, and the water surface continues across those gaps. Sea-green low sides further weaken the silhouette.

Create a continuous dry interior fitted to the hull outline, with credible inner sides and a visible rim above the water. Choose the simplest robust rendering approach that suits the current renderer: a fitted interior above the surface can suffice; if a recessed floor requires water exclusion, scope it to this hull. A closed exterior by itself does not keep a continuous water plane out of an open cockpit.

Judge the outside and inside together. The underside should sit in the sea while the visible sides give the boat buoyancy and volume. Raising the complete object until it floats above the surface is not an acceptable correction. Check the actual animated water height at every tide used by the job and throughout the transition, including the abandoned skiff at the flooded Yard. The submerged cleat still makes its line inaccessible according to the existing rule.

Use enough warm wood and painted contrast for the miniature to survive against blue water. Keep materials, mesh count and effects appropriate for the established mobile scene. A richer hull should not require a new lighting, reflection or physics system.

## 2. Tow, departure and mooring

The current `travelingSkiff` samples an earlier route position, forces a center separation, then polar-blends offsets around the moving ferry near departure and arrival. Its heading points at the stern independently of its travel direction. `changingLine` performs another sweep between fixed parked and attached poses. These operations can produce broad lateral or backward travel.

Replace that visible behavior with one continuous, plausible tow movement:

- Begin from the skiff’s actual preceding position and heading, including the pose restored by Undo. Taking the line, sailing, stopping and mooring should join continuously.
- Allow the line to take up slack, then keep a credible bounded distance between the stern fitting and bow eye. Rope endpoints stay attached through ferry draft changes, tide transitions and turns.
- Make the skiff turn after the ferry. Its bow and movement should agree through the useful part of the crossing; brief controlled alignment at a berth may use a small lateral movement.
- Carry the boat into its berth from its current pose with a short, controlled approach. Avoid a broad orbit around the stationary ferry or a last-frame reset to a parked pose.
- Check departures and arrivals in both directions, including the reverse-facing berth departure seen in the existing Yard-to-High-Mooring film. Keep the two hulls, rope and surrounding docks clear through intermediate poses.
- Use only restrained settling and contact detail. Any wake follows actual skiff displacement and the accepted wake language. Stop it when the boat is moored; clear stale effects on Undo, Restart and recovery.

Codex chooses the implementation. A deterministic trail or authored approach within the existing animation architecture is sufficient. Preserve the accepted ferry travel policy and responsive action completion. If a geometric constraint makes the desired tow impossible on an existing approach, explain that exact constraint before changing the puzzle graph or sailing behavior.

Reduced Motion should show coherent final positions and line attachments with the existing compact transition. Toggling it must not replay a voyage or leave a stale pose.

## 3. Visibility at phone size

Review the complete ferry, tow line and dinghy during the approach, bend and mooring. In the current High Mooring recording, the flood panel covers much of the boat during approach and securing. Resolve relevant overlay placement through the existing layout system so the tow is visible at ordinary phone framing. Maintain readable tide information, touch targets and dock actions.

Keep the player-controlled camera stable. Use model proportions, contrast and local overlay clearance to make the boat readable. A camera that automatically follows or swings with the tow would reintroduce the owner’s earlier camera complaint. Enlarged diagnostic crops support review, but acceptance needs the normal gameplay frame in portrait and short landscape.

## 4. Gameplay and persistence contract

This is a presentation correction to the implemented optional job. Retain its twelve-lantern eligibility, three delivery objectives, existing tow restrictions, one-action transfers, tide order, and accepted return to the captain’s actual saved chapter. The verified routes remain thirteen actions through staging and fourteen for rabbits first. The job still awards Nell’s keepsake and contributes no Journey lanterns.

Exercise the revised visuals with an empty and loaded ferry, the staged mooring, the second tide, an inaccessible flooded cleat, and Undo after attach, moor, travel and final delivery. After Undo, take a different legal action to expose stale heading or trail state. Ensure ordinary coves, both ferry sizes and Rue’s fitted lantern retain their current appearance and interaction.

Retain the prototype’s existing save format and origin. Journey checkpoints, accepted bests and Rue’s, Moss’s and Nell’s pages must survive. Capacity, draft and action-cost upgrades need their own gameplay design because they would change existing puzzle solutions.

## 5. Evidence and completion

Start by evaluating the existing model and movement in the production renderer. Iterate on actual game frames before calling the visual pass complete.

Provide these compact, source-pinned comparisons:

1. Matched before/after attached and moored views at 390×844 and 780×320, with one optional close view showing the dry interior.
2. An ordinary-speed continuous excerpt showing taking the line, the reverse-heading departure, the bend, arrival and mooring. Keep both vessels and line visible through the relevant movement; include the runtime sound if capture supports it.
3. A short loaded return to Harbor and an Undo/re-sail segment that exposes pose restoration. Show the real tide transition with the skiff afloat.
4. A concise report of changes, observed limitations, actual capture environment and source identity. Preserve the original evidence and failures under `reviews/nells-tow/`; put this pass under `reviews/nells-skiff-repair/`.

Run build, typecheck, existing tow rules and relevant presentation/lifecycle checks. Add only checks that address a concrete new failure: continuity across action boundaries, bounded line separation, direction consistent with travel, or water intrusion if a reliable render check is practical. Recheck clearance if the hull or travel envelope changes. Tests and stills alone do not establish attractive motion. Use the normal controls for one complete accepted job and a return into the saved Journey; retain the existing alternate-route proof unless its production rules change. Update asset provenance and validation if the skiff family changes.

Commit and push normally, update draft PR #2, and hand off the exact browser build and readable native evidence. Continue using the same private rewards-prototype URL and its existing audience for its corrected playable update. The Android release rehearsal and stable feedback site are separate workstreams.

Acceptance requires a clearly dry, buoyant-looking boat and convincing visible movement at phone size. A passing collision suite supports that judgment; human review of the revised movement remains necessary.
