# Lantern rewards playtest

[Play the private prototype](https://last-ferry-lantern-rewards.abumech.chatgpt.site/) · [Download the browser build](last-ferry-lantern-rewards-web.zip) · [Build receipt and file hashes](release.json)

## Watch the two unlocks

| Crossing | Recording | What to look for |
| --- | --- | --- |
| Rue’s bow lantern | [Accept Moss’s invitation and sail](play/780x320-fitted-sail.mp4) · [Compare the two bows](play/bow-detail.jpg) | The first Holding Pier rescue earns 3/3. Accept the invitation and watch the port bow beside Moss as the ferry leaves Stone Pier. The lamp moves with the hull. |
| Nell’s letter | [From the sealed letter to the open page](nell-revisit.mp4) · [Read the full page](play/nell-letter-open.jpg) | The clip opens with a still of the captain’s [10/24 Harbor log and 1/3 best](play/ten-sealed.jpg), then cuts to the [uninterrupted final delivery](play/ten-to-twelve-letter.mp4). **Keep & open Nell’s letter** accepts the two additional lanterns and opens the letter at 12/24. |

[Portrait and landscape comparisons, saved records and repeatable playthrough](play/README.md) · [Loaded six-space ferry](ferry-models.md)

## Play it yourself

A fresh captain can earn the bow fitting in the opening cove. At Rue’s arrival, **Replay Holding Pier for Moss** takes the fitted ferry out immediately. **Continue to Bellwater** remains available. A captain who earns one lantern at a time gets the same fitting when the third best is accepted.

From Home, open the Harbor log. It shows the total across eight rated Journey coves, the next gift and an earned crossing with room to improve when one is available. The letter unlocks at 12 of 24 and stays in the log after reading. Nell’s empty-skiff tow is still in development.

The private prototype and feedback site use separate browser origins. Each has its own captain on the same device. The build understands the v0.1.6 record format. If the same prototype is open in two tabs, reload the older tab to see bests earned in the other one.

To run the downloadable ZIP, extract it, start `python -m http.server 5481 --bind 127.0.0.1` from the directory containing `index.html`, and open [the local prototype](http://127.0.0.1:5481/). Use a different port from the feedback game to keep local saves separate.

## Verification scope

The recordings use the production browser game on Windows with Chromium touch emulation at 390 × 844 and 780 × 320 CSS pixels. The fresh captain used the ordinary controls throughout. The ten-lantern captain began with a prepared accepted record and a Wide Berth checkpoint. Only those starting records were supplied. The revisit, delivery, acceptance and letter opening followed the real interface. A separate resume used an actual v0.1.6 captain’s records from the Android film. No physical phone was used for this browser prototype.

The checks covered Details, dismissal and Undo before acceptance, a weaker rescue after the improvement, the original checkpoint, keyboard reopening after reload, reduced motion and accessibility-tree text. Injected storage failure kept the gift for the visit and allowed the existing save retry to persist it. The standalone First Crossing, four unscored Journey rescues and keepsake entries do not add to the total.

The [release receipt](release.json) identifies the committed game source, the downloadable ZIP and private Site version 1. Every browser file matched between the production output, ZIP and deployment archive. The captured [JavaScript and stylesheet hashes](play/build.json) identify the same game.

| Check | Result |
| --- | --- |
| `npm run build` and `npm run typecheck` | Both passed. A second build in a separate output directory reproduced all 13 files. |
| `npm run test:unit -- --maxWorkers=1 --testTimeout=25000` | 810 passed across 71 files. |
| [Four reward playthroughs](../../tests/e2e/lantern-rewards.spec.ts) | The fresh rescue, improved revisit, unavailable storage and v0.1.6 resume passed in production Chromium. |
| [Direct route to Bellwater](../../tests/e2e/first-bow-lantern.spec.ts) | A separate fresh captain accepted the nine-action rescue with **Continue to Bellwater**, read *Another bell* and arrived at turn 00 with Rue’s lamp fitted. |
| `node tools/verify-design.mjs` | 32 of 32 design-reference checks passed. |
| `npm run check:assets` | 83 asset families validated. |
| Downloadable ZIP | An extracted copy served on a fresh local origin opened Home and the 0/24 Harbor log in Chromium. There were no earned revisit buttons or page errors. |
