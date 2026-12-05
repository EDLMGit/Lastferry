# Mobile Safari on the iPhone 16 Simulator

The [native crossing](https://github.com/EDLMGit/Lastferry/actions/runs/47500114154) passed on iOS 18.6 in Xcode 16.4. The captain opened Home’s Menu and Options, muted the game, tapped Enable sound and then Retry sound. Safari’s Options displayed [“Sound is playing.” with a Mute sound control](sound-running.jpg). The captain then rescued Holding Pier in nine actions, accepted Rue’s Lantern, continued through Another bell, quit Safari and reopened the same captain at Bellwater turn zero.

The [run and file hashes](verification.json) match all 13 files of the [tested production build](https://github.com/EDLMGit/Lastferry/blob/b0b364e010aa9769167ebe7a962bb34290e33aca/reviews/gameplay-clarity/build.json). The game source was [a7821ab](https://github.com/EDLMGit/Lastferry/commit/a7821ab8294cbf092d449864ea1a190f1fb152c5). The [final download](../build.json) adds two map label placement corrections. Its [untouched Holding Pier opening](../after/portrait/holding-pier.png) was captured separately in Chromium at 390 × 844.

## What the simulator showed

Both sets of pictures include the Safari toolbar and the full iPhone screen. The portrait captures are 1178 × 2556. The landscape image follows the screenshot’s orientation tag and displays at 2556 × 1178. The log records native touch actions and the app’s status text. Original PNG hashes and the displayed files’ hashes are in the verification record.

| Moment | Original phone Site | Gameplay clarity build |
|---|---|---|
| Fresh Home | [Play](../../ios-playtest/native/01-home.jpg) | [Holding Pier, Journey progress and Play](01-home.jpg) |
| Holding Pier after letting Moss ashore | [Portrait](../../ios-playtest/native/02-holding-portrait.jpg) | [Objective, waiting crew and next decision](02-holding-portrait.jpg) |
| Rotate during the same rescue | [Landscape](../../ios-playtest/native/03-holding-landscape.jpg) | [Landscape](03-holding-landscape.jpg) · [Returned portrait](04-holding-returned-portrait.jpg) |
| First rescue, before accepting the result | [Rue’s Lantern](../../ios-playtest/native/05-rues-lantern.jpg) | [Pip, Rue and Moss home with three lanterns](05-rues-lantern.jpg) |
| Home after closing Safari | [Saved Home](../../ios-playtest/native/06-saved-home.jpg) | [Bellwater with Continue above Harbor log](06-saved-home.jpg) |
| Continue after restarting Safari | [Bellwater](../../ios-playtest/native/07-restored-bellwater.jpg) | [Bellwater turn zero](07-restored-bellwater.jpg) |

With the [cove map open before any ferry action](holding-map-locators.png), the captain could see Harbor, Stone Pier and Rabbit Pier, including the waiting passengers. The first screenshot taken after the opening handoff still shows [the outgoing story illustration](holding-story-handoff.png). Safari had updated its accessibility tree before painting the game. We excluded this image from the opening-screen comparison.

## What the sound check establishes

The test reached the named Options control beneath Home’s Harbor log. It observed intentional mute, then exercised the waiting state and Retry after Enable. The [test](../../../tools/iphone-safari/Tests/CrossingTests.swift) requires both the live playing readout and the changed button. [The earlier run on the same game script](https://github.com/EDLMGit/Lastferry/actions/runs/47499359165) reached the restored captain but did not deliberately press Enable or Retry.

The result is a simulator report of a running audio context. Physical speaker output, Silent Mode and the original player’s output route remain unverified. The [separate audio investigation](../audio/README.md) records the available output measurements and physical listening procedure.
