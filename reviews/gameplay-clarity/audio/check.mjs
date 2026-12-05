// Run against an already-built player. The server binds to loopback only.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { preview } from 'vite';

const dist = resolve(process.argv[2] ?? 'dist'), receipt = process.argv[3];
if (!receipt) throw Error('Pass the built directory and destination JSON file.');
process.env.PLAYWRIGHT_BROWSERS_PATH ??= resolve('.cache/ms-playwright');
const { chromium, webkit, devices, expect } = await import('@playwright/test');
const server = await preview({ logLevel:'error', build:{ outDir:dist }, preview:{host:'127.0.0.1',port:0} });
const base = 'http://127.0.0.1:' + server.httpServer.address().port;
const probe = readFileSync(new URL('./inspect.js',import.meta.url), 'utf8');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const results = { host:process.platform, probeSha256:sha(probe), physicalListening:false, runs:{} };
try {
  for (const [engine,launcher] of Object.entries({ chromium, webkit })) {
    const browser = await launcher.launch(engine === 'chromium' ? {args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']} : {});
    try {
      const context = await browser.newContext({...devices['iPhone 13'], deviceScaleFactor:1});
      await context.addInitScript(probe);
      const page = await context.newPage();
      page.setDefaultTimeout(16000);
      await page.goto(base);
      const scripts = await page.locator('script[src]').evaluateAll(nodes=>nodes.map(el=>el.src));
      const hashes = {};
      for (const url of scripts) hashes[new URL(url).pathname] = sha(await (await page.request.get(url)).body());
      const snap = () => page.evaluate(()=>window.ferryAudioReview.snapshot());
      const sample = () => page.evaluate(()=>window.ferryAudioReview.sample(1000));
      const control = id => page.locator('#'+id);
      const tap = id => control(id).tap();
      const options = async () => {
        if (!(await control('home-options').isVisible())) await page.locator('#home-menu .home-tools summary').tap();
        await tap('home-options');
      };
      const result = results.runs[engine] = { version:browser.version(), scripts:hashes, profile:'iPhone 13 touch emulation, DPR 1', cold:await snap() };
      expect(await page.evaluate(()=>'__LAST_FERRY__' in window)).toBe(false);
      expect(result.cold.preference).toBeNull();
      await expect(control('home-play')).toBeVisible();
      await options();
      await expect(control('settings-sound')).toBeVisible();
      // Establish intentional Sound on via the actual saved mute control.
      if (await control('settings-mute').isVisible()) await tap('settings-mute');
      else if (await control('settings-sound').getAttribute('data-sound-intent') === 'mute') await tap('settings-sound');
      await tap('settings-sound');
      if (result.cold.webAudio === 'undefined') {
        await expect(control('audio-status')).toContainText(/retry/i);
        result.afterRetry = await snap();
        result.fallbackMessage = await control('audio-status').innerText();
        await tap('settings-mute');
      } else {
        await expect.poll(async()=>(await snap()).contextState).toBe('running');
        result.music = await sample();
        expect(result.music.peak).toBeGreaterThan(0.0001);
        expect(result.music.after.contextTime).toBeGreaterThan(result.music.before.contextTime + 0.3);
        await tap('settings-back');
        const openMenu=page.locator('#home-menu .home-tools[open] summary');
        if(await openMenu.isVisible()) await openMenu.tap();
        await tap('home-play');
        await expect(control('story-continue')).toBeVisible();
        for(let i=0;i<8 && await control('story-continue').isVisible();i++) {
          await tap('story-continue');
          await page.waitForTimeout(300);
        }
        await expect(control('story-continue')).toBeHidden();
        result.transferChecks=[];
        for(let attempt=0;attempt<3;attempt++) {
          if (attempt) {
            await tap('undo');
            await expect(page.getByTestId('turn')).toHaveText('00');
            // A compact transfer allows the contact throughout its transition. This
            // separate condition can distinguish a missed animation cue from silence
            // in the entire engine. Keep every earlier normal-motion observation.
            if (attempt===2) await page.emulateMedia({reducedMotion:'reduce'});
            await page.waitForTimeout(1000);
          }
          if (!(await control('unload').isVisible())) {
            const passengers=page.getByRole('button',{name:/^Passengers\b/i});
            if (await passengers.first().isVisible()) await passengers.first().tap();
            else await page.locator('.map-target[aria-current="location"] .map-hit').tap();
          }
          const checkpoint=await page.evaluate(()=>performance.now());
          await tap('unload');
          if (await control('commit').isVisible()) await tap('commit');
          await expect(page.getByTestId('turn')).toHaveText('01');
          await expect(control('seascape')).toHaveAttribute('aria-busy','false');
          const status=await snap(), oneShots=status.events.filter(e=>e.ms>=checkpoint && e.event==='one-shot buffer');
          const played=oneShots.some(e=>[0.22,0.27].some(s=>Math.abs(s-e.duration)<0.0001));
          result.transferChecks.push({attempt:attempt+1,motion:attempt===2?'reduced':'normal',played,oneShots,contextState:status.contextState,preference:status.preference});
          if(played) break;
        }
        console.log(engine+' transfer observations:',JSON.stringify(result.transferChecks));
        result.transferBufferObserved=result.transferChecks.some(c=>c.played);
        result.afterTransfer=await snap();
        result.transferTurn=1;
        await page.emulateMedia({reducedMotion:'no-preference'});
        await expect(control('seascape')).toHaveAttribute('aria-busy','false');
        if (await control('choose-sail').isVisible()) {
          await tap('choose-sail');
          await page.locator('#route-choices [data-inspect-route="shallows"]').tap();
          await page.evaluate(()=>{
            document.addEventListener('click',function observe(e){
              if (!e.target.closest?.('#sound-toggle')) return;
              window.ferryAudioReview.travelMute = { trusted:e.isTrusted,
                busy:document.getElementById('seascape').getAttribute('aria-busy') };
              document.removeEventListener('click',observe,true);
            },{capture:true,passive:true});
          });
          await tap('sail');
          await tap('sound-toggle');
          result.muteDuringSail=await page.evaluate(()=>window.ferryAudioReview.travelMute);
          expect(result.muteDuringSail).toEqual({trusted:true,busy:'true'});
          await expect(control('seascape')).toHaveAttribute('aria-busy','false');
          await tap('menu');
          await expect(control('menu-sound')).toBeVisible();
          result.restingMenuSound=await control('menu-sound').getAttribute('data-sound-intent');
          expect(result.restingMenuSound).toBe('enable');
        } else if (await control('sound-toggle').isVisible()) await tap('sound-toggle');
        else {
          await tap('menu');
          const mute = page.getByRole('button',{name:/^Mute sound/i}).first();
          if (!(await mute.isVisible())) await page.getByRole('button',{name:/settings|options/i}).first().tap();
          await mute.tap();
        }
      }
      await expect.poll(async()=>(await snap()).preference).toBe('true');
      await page.reload();
      await expect(control('home-play')).toBeVisible();
      await options();
      result.afterMutedReload=await snap();
      expect(result.afterMutedReload.preference).toBe('true');
      expect(result.afterMutedReload.contextsObserved).toBe(0);
      expect(result.afterMutedReload.resumeAttempts).toBe(0);
      await page.evaluate(()=>window.ferryAudioReview.remove());
      expect(await page.evaluate(()=>'ferryAudioReview' in window)).toBe(false);
    } finally { await browser.close(); }
  }
  writeFileSync(receipt, JSON.stringify(results,null,2)+'\n');
  console.log(Object.keys(results.runs).join(' and ') + ' audio observations written to ' + receipt);
  expect(results.runs.chromium.transferBufferObserved).toBe(true);
} finally { await new Promise(resolve=>server.httpServer.close(resolve)); }
