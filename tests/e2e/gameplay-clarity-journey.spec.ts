import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { productionURL } from './evidence';
import { activate, idle, undo } from './ui';
import { recordRescue, transferStart } from './large-cove-support';
import { listenToOutput } from '../../reviews/lantern-reach-difficulty/play/controls';
import { skipStory, witness } from './three-lanterns-support';
import type { Action } from '../../src/game/rules';

const output = process.env.CLARITY_JOURNEY_DIR;
const before = process.env.CLARITY_JOURNEY_BASELINE === '1';
const tap = (p: Page, id: string) => activate(p, id, true);
const checkpoint = (p:Page) => p.evaluate(() => ({
  journey: JSON.parse(localStorage.getItem('last-ferry.journey.v1') ?? 'null'),
  best: JSON.parse(localStorage.getItem('last-ferry.mastery.v1') ?? 'null')?.results['holding-pier@1'] ?? null,
  keepsakes: JSON.parse(localStorage.getItem('last-ferry.harbor-log.v1') ?? '{"entries":[]}').entries,
}));
async function shot(p:Page, name:string) {
  if (!output) return;
  const size=p.viewportSize()!, dir=join(output,size.width+'x'+size.height);
  mkdirSync(dir,{recursive:true});
  await p.screenshot({path:join(dir,name+'.png'),scale:'css'});
}
async function act(p:Page, a:Action) {
  await idle(p);
  if (a.type === 'move') {
    if (await p.locator('#choose-sail').isVisible()) {
      await tap(p,'choose-sail');
      await p.locator('[data-inspect-route="'+a.to+'"]:visible').first().tap();
    } else await tap(p,'map-'+a.to);
    await tap(p,'sail');
  } else if (a.type === 'board' || a.type === 'unload') {
    if (await p.locator('#choose-passengers').isVisible()) await tap(p,'choose-passengers');
    await transferStart(p,a);
  } else {
    await tap(p,a.type); await tap(p,'commit');
  }
  await idle(p);
}
test.use({isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
for (const size of [{width:390,height:844}, {width:780,height:320}]) {
  test('actual rescued captain can revisit and resume at '+size.width+'x'+size.height,async({page,browser})=>{
    test.setTimeout(360000);
    const film=!!output && !before && size.width===780 && process.env.CLARITY_JOURNEY_FILM==='1';
    await page.setViewportSize(size);
    if(film) {await listenToOutput(page);await page.emulateMedia({reducedMotion:'no-preference'});}
    await page.goto(productionURL);
    await expect(page.locator('#home-play')).toBeVisible();
    expect(await page.evaluate(()=>'__LAST_FERRY__' in window)).toBe(false);
    await shot(page,'fresh-home'); await tap(page,'home-practice');
    await expect(page.locator('[data-practice], #harbor-take-request, #cove-picker')).toHaveCount(0);
    await shot(page,'empty-log'); await tap(page,'journey-title'); await tap(page,'home-play');
    await skipStory(page); await tap(page,'story-continue');
    const route = witness('holding-pier');
    for (const a of route) await act(page,a);
    const unaccepted = await checkpoint(page);
    expect(unaccepted.journey.completed).toEqual([]); expect(unaccepted.best).toBeNull();
    await shot(page,'rue-arrival');
    if (!before) {
      const card = page.locator('#arrival-content');
      await expect(card).toContainText('Pip, Rue, and Moss are home.');
      for (const id of ['continue-story','terminal-undo']) {
        const box = (await page.locator('#'+id).boundingBox())!;
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.y+box.height).toBeLessThanOrEqual(size.height);
      }
      const details=page.locator('#arrival-details > summary');
      await details.tap(); await expect(page.locator('#mastery-result')).toBeVisible();
      await details.tap(); await expect(page.locator('#continue-story')).toBeVisible();
    }
    await tap(page,'cancel');
    expect(await checkpoint(page)).toEqual(unaccepted);
    await undo(page,true);
    if(film) {
      await undo(page,true);
      await expect.poll(()=>page.evaluate(()=>(window as any).__lastFerryMonitoredContext?.state)).toBe('running');
    }
    const stop=film?await recordRescue(page,'.cache/clarity-early-capture/780x320','holding-return',true):null;
    try {
      if(film) {await page.waitForTimeout(500);await act(page,route.at(-2)!);await page.waitForTimeout(650);}
      await act(page,route.at(-1)!);
      await expect(page.locator('.arrival-lantern-count')).toHaveText('2/3 lanterns');
      if(film) await page.waitForTimeout(1600);
      await tap(page,'continue-story'); await expect(page.locator('#dialog-title')).toHaveText('Another bell');
      if(film) await page.waitForTimeout(2300);
    } finally {if(stop)await stop();}
    const accepted=await checkpoint(page);
    expect(accepted.journey.completed).toEqual(['holding-pier']);
    expect(accepted.best).toMatchObject({lanterns:2,successfulUndos:film?2:1}); expect(accepted.keepsakes).toContain('rue-lantern');
    await page.reload(); await expect(page.locator('#home-play')).toBeVisible(); await shot(page,'saved-home');
    await tap(page,'home-practice'); await expect(page.locator('[data-practice]')).toHaveCount(1);
    await expect(page.locator('#harbor-take-request')).toBeVisible(); await shot(page,'earned-log');
    await tap(page,'practice-holding-pier'); await expect(page.getByTestId('turn')).toHaveText('00');
    expect(await checkpoint(page)).toEqual(accepted);
    for (const a of route) await act(page,a);
    await expect(page.locator('#continue-journey')).toHaveText('Continue to Bellwater');
    if (!before) {
      await expect(page.locator('#arrival-prior-best')).toContainText('2/3');
      await expect(page.locator('.arrival-onward')).toContainText('Another bell');
    }
    await shot(page,'revisit-arrival');
    await tap(page,'continue-journey'); await expect(page.locator('#dialog-title')).toHaveText('Another bell');
    await skipStory(page); await tap(page,'story-continue'); await expect(page.getByTestId('turn')).toHaveText('00');
    await expect(page.locator('#seascape')).toHaveAttribute('aria-label','Bellwater Cove');
    const final=await checkpoint(page); expect(final.best).toMatchObject({lanterns:3}); expect(final.keepsakes).toEqual(accepted.keepsakes);
    if (output) writeFileSync(join(output,size.width+'x'+size.height,'journey.json'),JSON.stringify({
      browser:browser.version(),viewport:size,motion:film?'ordinary':'reduced',storageBeforeAcceptance:unaccepted,accepted,final,
      opening: 'fresh browser context', result:'Two full rescues. Close and final Undo/redelivery on the first. Earned revisit, improved best and return through Another bell to Bellwater turn zero.',
      assets:await page.locator('script[src],link[rel=stylesheet]').evaluateAll(els=>els.map(e=>e.getAttribute('src')??e.getAttribute('href'))),
    },null,2)+'\n');
  });
}
