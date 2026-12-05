# iPhone sound investigation

**Physical speaker listening is pending.** The player reported silence on the original Site. Her handset, OS, browser or WebView, saved mute, output route and Silent Mode setting are unknown. This pass leaves the single audio context, trusted activation, mute, suspension and system routing unchanged.

## What we could reproduce

The [v32 publication receipt](../../ios-playtest/deployment-confirmation.json) pins the original [player source](https://github.com/EDLMGit/Lastferry/commit/e59d661c45ff003ff5555c5a08ba7142bc6aaf4b). The [browser measurements](v32.json) match its JavaScript SHA-256. The sampler reads the game's existing analyser between its master gain and the browser destination. It records no microphone or speaker audio.

| Environment | Observation |
| --- | --- |
| Chromium 156 on Windows, touch emulation | Explicit Sound on resumed the existing context. During a Home sample its clock advanced from 0.112 to 0.832 seconds and the master peaked at 0.015. At the first Holding Pier transfer, the game started the expected 270 ms wood buffer. Reloading after Mute preserved the preference and created no graph when opening Options. |
| Windows WebKit 27.2, iPhone profile | Neither AudioContext constructor was exposed. Retry and Mute were still available. A muted reload made no resume request. This port cannot stand in for iOS audio routing. |
| Existing iPhone 16 Simulator, iOS 18.6 | The [recorded Safari run](../../ios-playtest/native/evidence.json) reached the running sound-control state. It has no speaker listening observation. |
| Physical iPhone | Windows PnP listed no connected portable device or Apple mobile device. Silent Mode, media mixing, handset interruption and physical speaker output were not tested. |

The focused audio suite passed 61 checks. Its controlled cases include rejection, stale pending requests, saved mute, page hiding and Apple's interrupted state. These exercise the game's response to those states. [Audio tests](../../../tests/unit/audio.test.ts)

## Clarity candidate

The [handoff measurements](candidate.json) identify the JavaScript from [204cf5a](https://github.com/EDLMGit/Lastferry/commit/204cf5a3303adaecd92138ce90c6dd9f63a84f68). In Chromium, the deliberate Sound on tap resumed the context. Its clock advanced 1.04 seconds during the Home sample and the post-master peak was 0.030. The observer saw no wood buffer on either normal unload, although the game was unmuted and the context was running. After Undo, repeating the unload with Reduced Motion produced the expected 270 ms buffer. A [previous source-pinned run](https://github.com/EDLMGit/Lastferry/blob/31319b5/reviews/gameplay-clarity/audio/candidate.json) emitted on the first normal unload. On an [earlier candidate](rc2.json), the first unload missed and the second emitted.

On the next sail, a real touch on **Mute** was received while the crossing was busy. At rest Menu exposed **Enable sound**. After reload the stored mute remained active and opening Home's Menu and Options created no audio graph. Windows WebKit again offered Retry and Mute with neither Web Audio constructor exposed. There was no physical iPhone speaker or Silent Mode comparison in these candidate checks.

The [separate timing trace](transfer-timing.json) demonstrates one reproducible explanation for an intermittent transfer effect on this host. We enabled the existing developer observations on a local build of [a7821ab](https://github.com/EDLMGit/Lastferry/commit/a7821ab8294cbf092d449864ea1a190f1fb152c5) and repeated the first unload four times through the controls. On the first attempt the animation reported the contact at 71% of travel. That was past the [25–37% unloading window](../../../src/scene/transfer.ts), so the timeline discarded it. It sent zero contact calls to Sound. The next three crossings reported contact at 27%, 30% and 25%, all emitted a wood buffer, and the audio owner reported zero dropped voices. To repeat, run the development server and inspect `__LAST_FERRY__.getTransferStatus().last` alongside `getAudioStatus()` after each normal Undo and unload. The original silent handset has no such trace. We kept the game's established rule against replaying a late footstep.

A separate [iOS 18.6 Simulator run](https://github.com/EDLMGit/Lastferry/actions/runs/47500114154) exercised Safari’s actual Options controls on the earlier a7821ab browser bundle. After Mute, Enable and Retry, Safari showed [“Sound is playing.” and Mute sound](../ios/sound-running.jpg). This confirms that the browser reported a running context. No one listened to a physical iPhone speaker in that run.

## How to distinguish the causes on the handset

Start at Home on the named private playtest or the candidate. Record the build hash, iPhone model, OS, browser or in-app context, speaker/output selection, media volume, Silent Mode and whether another app is playing music. Keep the existing saved settings for the first observation. Disconnect headphones only when specifically testing the built-in speaker. Use Safari's Web Inspector to paste [inspect.js](inspect.js) **before the first game tap**. The probe stays local to the inspected page. `await ferryAudioReview.sample()` records a one-second window and retains a short event history. Paste it again at Home after a reload.

| Listening check | What to record |
| --- | --- |
| Cold Home and intentional Sound on | Record the original preference, then tap Sound on or Retry and sample. Hear the score. Sail or transfer a passenger and listen for the separate travel or wood effect. Compare context time, resume outcome and master signal with what was heard. A running context can start directly with zero resume requests. |
| Silent Mode off, then on, then off | Keep app mute, output route and media volume fixed. Compare the same action and score each time. Use Undo and repeat the transfer. Reversible silence with a moving clock and signal through the master supports a system routing explanation on this device. |
| Mute and reload | Mute using the game, reload, and confirm silence. Options or a scene change must keep it muted. Enable deliberately and confirm sound returns. |
| Background and interruption | While unmuted, send Safari to the background, return, then interrupt the game using another media app or a call and return again. Record actual context events and whether audio returns automatically or on the next trusted tap. Check for duplicate music or a replayed transfer. |
| Other playing media | With the player's consent, play a podcast or music, then enable game sound. Record whether it continues, ducks or stops. If Silent Mode routing is actually reproduced, compare deliberate playback-session behavior on that device before proposing a permanent change. |

A stored `true` points first to intentional mute. A rejected or persistently pending resume with no clock progress points toward activation or interruption. A moving clock with consistently zero post-master output calls for graph or gain investigation. A moving clock **and** post-master signal with no audible sound leaves system route, volume and Silent Mode in scope. The session's reported type may be `auto`. No browser probe here reads the phone's Silent Mode switch.

WebKit describes the default ambient behavior and an explicit playback option in [its iOS routing explanation](https://bugs.webkit.org/show_bug.cgi?id=237322#c6). A [separate WebKit explanation](https://bugs.webkit.org/show_bug.cgi?id=252746#c2) explains why ambient game audio mixes with other media. The [Audio Session working draft](https://www.w3.org/TR/audio-session/) describes session interactions. Requesting playback can interrupt other media. We did not change this policy based on an unconfirmed cause.

## Repeat the automated observations

From the repository root, build the chosen revision, then run the checks against that output.

```powershell
npm.cmd run build
node reviews/gameplay-clarity/audio/check.mjs dist .cache/phone-audio-repeat.json
node node_modules/vitest/vitest.mjs run tests/unit/audio.test.ts
```

The runner serves loopback files, verifies that the developer game API is absent and hashes the served JavaScript. The browser-only probe observes calls and returns the original results. It starts no context, requests no session type and sets no game preferences. Call `ferryAudioReview.remove()` or reload to remove it. Only explicit test taps change mute.
