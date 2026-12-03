# Nell’s tow

[Play the private prototype](https://last-ferry-lantern-rewards.abumech.chatgpt.site/) · [Download this browser build](last-ferry-nells-tow-web.zip) · [Build receipt](release.json)

A captain with **12 accepted Journey lanterns** can open Nell’s letter in the Harbor log and choose **Take Nell’s tow**. Bring Fern, Oat and the empty skiff to Harbor. The ferry can carry the rabbits through Shallow Bend when the water is deep enough. The two hulls cannot turn there together. The tow takes no deck space and adds no draft.

## Watch the job

| Recording | What to watch |
| --- | --- |
| [Departure, bend and mooring](play/high-mooring.mp4) | The line runs from the ferry’s stern to the skiff’s bow. The skiff turns behind the ferry, then stays on its own line at High Mooring when the ferry leaves. |
| [Harbor delivery, Nell’s keepsake and the saved Journey](play/harbor-to-wide-berth.mp4) | The loaded tow reaches Harbor. Bringing the rabbits home and securing the skiff are separate actions. Accepting the illustrated result returns the captain to Wide Berth at turn zero. |

[Attached in portrait](play/attached-portrait.jpg) · [Attached in short landscape](play/attached-landscape.jpg) · [Moored at High Mooring](play/high-mooring-landscape.jpg) · [Skiff left behind](play/skiff-left-at-mooring.jpg) · [Approach to Harbor](play/harbor-arrival.jpg) · [Model, illustration and clearance checks](skiff.md)

## Two safe approaches

| Approach | Key decision | Finish |
| --- | --- | --- |
| Stage the skiff | Collect the line on 2 and leave the skiff at High Mooring on 4. Board Fern and Oat on 7, just before the rise. Take the line again on 10 and sail to Harbor on 11. | **13 actions** |
| Collect the rabbits first | Board on 4. The loaded ferry needs depth 2, so wait through action 7. Reach the Yard on 10 and take the line on 11, just before the cleat submerges. | **14 actions** |
| Recover after an early attachment | Put the skiff back at the Yard on 3, board the rabbits on 7 and reclaim the line on 11. | **14 actions** |

A breadth-first search called the production reducer for every legal move, passenger subset, wait and tow transfer. Its 210 surviving canonical states establish the 13-action minimum. Securing the skiff at Harbor on action 4 leaves eight surviving states and no winning continuation. Even the direct run from there reaches Reed Landing on 7, too late to board. At a flooded Yard cleat, the skiff stays afloat but its line is out of reach. [Production search and action-by-action witnesses](production-witnesses.json) · [Executable checks](../../tests/unit/nells-tow.test.ts)

We kept the candidate timing. On the rabbit-first route, the waits occur with both passengers safe aboard and the shallow passage visibly short of depth. Staging the skiff gives the captain a use for that low-water interval. We have not yet observed which approach an unaided player chooses.

## What acceptance saves

The tow opens separately from the Journey checkpoint and has no lantern rating. Opening or dismissing the result writes no keepsake. The captain can Undo the final delivery, inspect the partial delivery and resume, or explicitly keep the result. Acceptance upgrades the existing Harbor log in place and retains Rue’s and Moss’s pages. A repeat completion leaves one Nell page. If a write fails, the page lasts for the visit and the normal retry can save it later.

The service uses the same private prototype origin as the lantern reward study. Existing captains can continue there. A fresh captain is locked even with the direct cove URL. Starting a new Journey keeps earned bests, so a captain who already has twelve can take the job again. The Android rehearsal and feedback build remain separate.

## Run locally

Extract the ZIP to an empty folder. From that folder run `python -m http.server 5481 --bind 127.0.0.1` and open [the local prototype](http://127.0.0.1:5481/). Use the same origin as an earlier local prototype to reuse its browser saves, or a fresh port for a new captain.

The gameplay runs used the minified production browser game on Windows with Chromium touch emulation. The starting veteran profile uses previously accepted records and both original pages. All sailing, passenger transfers, mooring, Undo and acceptance used the normal controls. There was no physical handset run for this browser update. [Production JS and CSS fingerprints](play/build.json)
