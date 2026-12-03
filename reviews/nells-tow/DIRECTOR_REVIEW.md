# Nell’s tow · director review

## Disposition

**Changes needed.** The owner finds the skiff sunken-looking and its movement strange. The supplied gameplay images show water inside its open hull, and source review identifies a mismatch between its travel and heading during scripted dock sweeps. Commission [NELL_SKIFF_REPAIR_01](../../NEXT_TASK_NELL_SKIFF_REPAIR.md) before advancing this reward’s presentation.

The optional puzzle and its accepted save/return behavior have implementation evidence in the [original handoff](REVIEW.md). This review concerns the quality of the boat, its motion and the phone view.

## Source and scope

- Repository: EDLMGit/Lastferry; draft PR #2; branch `lantern-rewards-prototype`.
- Reviewed evidence commit: `80d06d48a65dd62a06e27ae184802384e6a234fd`.
- Original release receipt identifies gameplay source `77ecac5416bc63d90b7f89d32060944f0120fc42` and the matching browser archive. See [release.json](release.json).
- Review method: read the pinned model/motion and water source; inspect the original attached, moored and Harbor stills and frame sequences extracted from the two supplied recordings.
- No local implementation changes or new gameplay captures were made for this review. A local Codex working-tree state was not inspected.
- Original captures: Chromium touch emulation on Windows, native phone views including 390×844 and 780×320. They are not physical-phone observations.
- Production build, unit suite, route search and browser checks were reported by the implementer and were not rerun here.

## Findings

### SKIFF-01 · P3 · Visible water occupies the open interior

**Reproduce:** take Nell’s tow at the Yard and view the attached boat in ordinary landscape. The same impression remains in the High Mooring still.

**Observed:** blue water surrounds the narrow central floorboards at the sides and both ends. Most of the low outer side is near the water’s color, leaving a thin rim and the seats as the dominant outline. See the [original attached frame](https://github.com/EDLMGit/Lastferry/blob/80d06d48a65dd62a06e27ae184802384e6a234fd/reviews/nells-tow/play/attached-landscape.jpg).

**Source:** [createWorkingSkiff and TowSkiff.paint](https://github.com/EDLMGit/Lastferry/blob/80d06d48a65dd62a06e27ae184802384e6a234fd/src/scene/tow-skiff.ts) place five narrow floor strips in a hull rooted at the animated water surface. The [continuous water mesh](https://github.com/EDLMGit/Lastferry/blob/80d06d48a65dd62a06e27ae184802384e6a234fd/src/scene/water.ts) passes through the exposed interior. The existing hull does not provide a complete dry visible interior.

**Expected correction:** a fitted dry floor/interior, readable inner and outer sides, and deliberate water contact at every tide. The hull should have enough visible side above the water to appear afloat while its underside remains immersed.

**Resolution:** open; presentation acceptance is withheld on this finding despite its limited gameplay severity.

### SKIFF-02 · P3 · Departure and mooring read as broad repositioning

**Reproduce:** in the [High Mooring recording](https://github.com/EDLMGit/Lastferry/blob/80d06d48a65dd62a06e27ae184802384e6a234fd/reviews/nells-tow/play/high-mooring.mp4), inspect the Yard departure and bend around 3.8–5.9 seconds and the end of securing around 8.4–8.9 seconds.

**Observed:** the boat swings around the ferry during departure and slides/rotates into its fixed berth. Some of the approach is hidden by the forecast panel. These frames do not establish a teleport or a hull collision.

**Source:** `travelingSkiff` blends fixed offsets around the moving ferry near the endpoints while its heading points at the stern. `changingLine` polar-sweeps between a fixed moored pose and an attached pose. Position and orientation are driven by different constraints. [Pinned implementation](https://github.com/EDLMGit/Lastferry/blob/80d06d48a65dd62a06e27ae184802384e6a234fd/src/scene/tow-skiff.ts).

**Expected correction:** continuous movement from the preceding pose, a plausible tow distance, a delayed turn consistent with the skiff’s own travel, and a short controlled berth approach. Existing geometric clearance checks should accompany ordinary-speed visual review.

**Resolution:** open. The next brief leaves implementation choices to Codex and defines the visible result.

## Phone visibility

The forecast panel covers much of the skiff during High Mooring approach and securing. At the supplied short-landscape camera the small hull also loses definition against the sea. The next evidence must show the ferry, line and skiff throughout the relevant actions at native phone size. A diagnostic enlargement cannot establish ordinary-play readability. Preserve the player’s stable camera and address local overlay clearance.

## Verification boundary and next step

| Check | Review outcome |
| --- | --- |
| Dry, buoyant-looking interior in the pinned stills | Fail |
| Convincing visible departure/berthing | Changes needed; portions of the original motion are occluded |
| Complete rescue, save return, thirteen/fourteen-action routes | Existing implementer evidence retained; not rerun |
| Physical phone motion, performance and listening | Not observed in this review |

Local Codex implements the focused repair and returns matched native frames, ordinary-speed footage and the relevant regression results. The larger rewards direction favors visible refits to the captain’s own ferry. A future deck/trim/cabin treatment is a separate reward step; this repair retains the working optional tow job.

This director pass updates the active brief and PR direction only. The existing playable prototype remains the reviewed build until a corrected implementation is delivered.
