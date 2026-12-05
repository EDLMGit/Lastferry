import { expect, test, type Page } from '@playwright/test';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { storyCoves } from '../../src/campaign/registry';
import type { Action } from '../../src/game/rules';
const far = JSON.parse(readFileSync('data/far-shore/witnesses.json', 'utf8'));
const wide = JSON.parse(readFileSync('data/wide-berth/witnesses.json', 'utf8'));
import { idle } from './ui';
import { transferStart } from './large-cove-support';
import { productionURL } from './evidence';

const out = process.env.CLARITY_DECISIONS;
test.use({
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
  video: 'off',
});

async function enter(p: Page, id: string) {
  const i = storyCoves.findIndex((c) => c.id === id);
  const record = {
    version: 1,
    completed: storyCoves.slice(0, i).map((c) => c.id),
    acknowledgedScenes: storyCoves.slice(0, i + 1).map((c) => c.entryScene),
    checkpoint: { kind: 'cove', id },
  };
  await p.addInitScript(
    (saved) => localStorage.setItem('last-ferry.journey.v1', JSON.stringify(saved)),
    record,
  );
  await p.goto(productionURL);
  await p.locator('#home-play').tap();
  await expect(p.getByTestId('turn')).toHaveText('00');
  await expect(p.locator('#choose-sail')).toBeVisible();
}
async function select(p: Page, place: string) {
  await p.locator('#choose-sail').tap();
  await p.locator(`#route-choices [data-inspect-route="${place}"]`).tap();
  await expect(p.locator('#local-context')).toHaveAttribute('data-location', place);
}
async function play(p: Page, actions: Action[]) {
  for (const [i, a] of actions.entries()) {
    if (a.type === 'move') {
      await select(p, a.to);
      await p.locator('#sail').tap();
    } else if (a.type === 'board' || a.type === 'unload') {
      await p.locator('#choose-passengers').tap();
      await transferStart(p, a);
    } else throw Error('Unexpected witness operation ' + a.type);
    await idle(p);
    await expect(p.getByTestId('turn')).toHaveText(String(i + 1).padStart(2, '0'));
  }
}
async function frame(p: Page, name: string) {
  if (!out) return;
  const size = p.viewportSize()!,
    dir = join(out, `${size.width}x${size.height}`);
  mkdirSync(dir, { recursive: true });
  await p.waitForTimeout(300);
  const png = await p.screenshot({ path: join(dir, name + '.png'), scale: 'css' });
  const bundle = await p.locator('script[src]').first().getAttribute('src');
  const style = await p.locator('link[rel="stylesheet"]').first().getAttribute('href');
  const digest = (b: Buffer) => createHash('sha256').update(b).digest('hex');
  writeFileSync(
    join(dir, name + '.json'),
    JSON.stringify(
      {
        size,
        devicePixelRatio: 1,
        browser: p.context().browser()?.version(),
        snapshot: digest(png),
        style,
        styleSHA256: digest(await (await p.request.get(new URL(style!, productionURL).href)).body()),
        script: bundle,
        scriptSHA256: digest(
          await (await p.request.get(new URL(bundle!, productionURL).href)).body(),
        ),
        turn: await p.getByTestId('turn').textContent(),
        title: await p.locator('#seascape').getAttribute('aria-label'),
        objective: await p.locator('#load-toggle').innerText(),
        decisions: await p.locator('#decision').innerText(),
      },
      null,
      2,
    ) + '\n',
  );
}
for (const [width, height] of [
  [390, 844],
  [780, 320],
]) {
  test(`Far Shore arrival and boarding limits together at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await enter(page, 'far-shore');
    await play(page, far.losingAlternatives[0].actions.slice(0, -1) as Action[]);
    await page.locator('#choose-passengers').tap();
    await expect(page.locator('#board-unavailable')).toBeDisabled();
    await expect(page.locator('#board-unavailable')).toHaveAccessibleName(
      /Rowan.*depth 4.*berth 3/,
    );
    await expect(page.locator('#unload')).toContainText('Thistle');
    await expect(page.locator('#local-context')).toContainText('Rush Landing');
    await frame(page, 'far-shore-rush-limit');
  });
  test(`Wide Berth shows loaded crew and free passage selection at ${width}×${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await enter(page, 'wide-berth');
    await page.locator('#choose-sail').tap();
    await expect(page.locator('#route-choices')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#choose-sail')).toBeFocused();
    await expect(page.getByTestId('turn')).toHaveText('00');
    await play(page, wide.witnesses[0].actions.slice(0, 1) as Action[]);
    await expect(page.locator('#load-toggle')).toContainText('4 aboard');
    await expect(page.locator('#transfer-receipt')).toBeHidden();
    await frame(page, 'wide-berth-loaded');
    await select(page, 'high-quay');
    await expect(page.locator('#local-context .depth-reading')).toBeVisible();
    await expect(page.getByTestId('turn')).toHaveText('01');
    await frame(page, 'wide-berth-passage');
  });
}
