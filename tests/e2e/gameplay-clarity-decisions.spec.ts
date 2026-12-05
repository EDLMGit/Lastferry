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
        styleSHA256: digest(
          await (await p.request.get(new URL(style!, productionURL).href)).body(),
        ),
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
test('a different control still accepts the second click in a rapid pair', async ({ page }) => {
  await page.setViewportSize({ width: 780, height: 320 });
  await enter(page, 'far-shore');
  const cdp = await page.context().newCDPSession(page);
  const events: { id: string; count: number; trusted: boolean }[] = [];
  // An ordinary touch run recorded this count on distinct nearby elements.
  // CDP reproduces that browser classification independently of host load.
  async function secondClick(id: string) {
    const button = page.locator('#' + id);
    await expect(button).toBeVisible();
    const observation = page.evaluate(
      () =>
        new Promise<{ id: string; count: number; trusted: boolean }>((resolve, reject) => {
          const timeout = setTimeout(
            () => reject(Error('No browser click reached the window')),
            4500,
          );
          window.addEventListener(
            'click',
            (event) => {
              clearTimeout(timeout);
              resolve({
                id: (event.target as Element).closest('button')?.id ?? '',
                count: event.detail,
                trusted: event.isTrusted,
              });
            },
            { once: true, capture: true },
          );
        }),
    );
    const box = (await button.boundingBox())!,
      x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    for (const type of ['mousePressed', 'mouseReleased'] as const)
      await cdp.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 2 });
    const result = await observation;
    expect(result).toEqual({ id, count: 2, trusted: true });
    events.push(result);
  }
  await page.locator('#choose-passengers').tap();
  await secondClick('board');
  await expect(page.locator('#dialog[open]')).toHaveAttribute('data-mode', 'action');
  await expect(page.getByTestId('turn')).toHaveText('00');
  await page.keyboard.press('Escape');
  await expect(page.locator('#dialog')).toBeHidden();
  // The keyboard closed the chooser. The preceding pointer still belongs to
  // Board, so the very same second-click classification must not reopen it.
  await secondClick('board');
  await expect(page.locator('#dialog')).toBeHidden();
  await expect(page.getByTestId('turn')).toHaveText('00');
  await page.keyboard.press('Escape');
  await select(page, 'harbor');
  await secondClick('sail');
  await idle(page);
  await expect(page.getByTestId('turn')).toHaveText('01');
  await expect(page.locator('#map-harbor')).toHaveAttribute('aria-current', 'location');
  if (out) {
    mkdirSync(out, { recursive: true });
    writeFileSync(
      join(out, 'rapid-input.json'),
      JSON.stringify(
        {
          method:
            'Trusted Chromium DevTools pointer input with clickCount=2 for the second operation',
          browser: page.context().browser()?.version(),
          script: await page.locator('script[src]').first().getAttribute('src'),
          events,
          passengerInspectionTurn: 0,
          sameBoardRepeatLeftChooserClosed: true,
          afterOneSail: 1,
          landed: 'harbor',
        },
        null,
        2,
      ) + '\n',
    );
  }
});

test('Wide Berth’s Map lists waiting crew and locates their landing for free', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await enter(page, 'wide-berth');
  await page.locator('#view-zoom').tap();
  const shell = page.locator('#chart-locations button').filter({ hasText: 'Shell Landing' });
  await expect(shell).toContainText('Sorrel and Finch');
  await expect(page.locator('#chart-locations')).toContainText('Your ferry');
  await shell.tap();
  await expect(page.locator('#local-context')).toHaveAttribute('data-location', 'shell-landing');
  await expect(page.getByTestId('turn')).toHaveText('00');
});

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
