import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { Action } from '../../src/game/rules';
import { productionURL } from './evidence';
import { activate, idle, wholeCove } from './ui';
import { transferStart } from './large-cove-support';

const route: Action[] = JSON.parse(
  readFileSync('reviews/nells-tow/production-witnesses.json', 'utf8'),
).witnesses.staged.actions;
const scoreKey = 'last-ferry.mastery.v1',
  jobKey = 'last-ferry.harbor-log.v1',
  journeyKey = 'last-ferry.journey.v1';
const scores = JSON.stringify(
  JSON.parse(readFileSync('reviews/lantern-rewards/play/ten-to-twelve.json', 'utf8')).accepted
    .mastery,
);
const originalBook = JSON.stringify({ version: 1, entries: ['rue-lantern', 'moss-own-crossing'] });
const tap = (page: Page, id: string) => activate(page, id, true);
async function stagedRescue(page: Page) {
  for (const [i, action] of route.entries()) {
    if (action.type === 'move') {
      await wholeCove(page, true);
      await page.locator('#map-' + action.to + ' .map-hit').tap();
      await tap(page, 'sail');
    } else if (action.type === 'take-tow' || action.type === 'moor-skiff') {
      if (!(await page.locator('#' + action.type).isVisible())) {
        const here = page.locator('.map-target[aria-current="location"] .map-hit');
        await here.tap();
      }
      await tap(page, action.type);
      await tap(page, 'commit');
    } else if ('passengerIds' in action) await transferStart(page, action);
    else throw new Error('Unexpected staged witness action: ' + action.type);
    await idle(page);
    await expect(page.getByTestId('turn')).toHaveText(String(i + 1).padStart(2, '0'));
  }
  await expect(page.locator('#continue-journey')).toHaveText('Return Home');
}

test.use({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: 'reduce',
  video: 'off',
});
test('a captain with veteran bests but no Journey can discard an unaccepted tow and later accept it back to Home', async ({
  page,
}) => {
  test.setTimeout(240000);
  await page.addInitScript(
    ({ scoreKey, scores, jobKey, originalBook }) => {
      if (!location.protocol.startsWith('http') || sessionStorage.getItem('seeded-no-journey'))
        return;
      localStorage.setItem(scoreKey, scores);
      localStorage.setItem(jobKey, originalBook);
      sessionStorage.setItem('seeded-no-journey', '1');
    },
    { scoreKey, scores, jobKey, originalBook },
  );
  await page.goto(productionURL + '/?cove=nells-tow');
  expect(await page.evaluate(() => '__LAST_FERRY__' in window)).toBe(false);
  await expect(page.locator('#seascape')).toHaveAttribute('aria-label', 'Nell’s tow');
  expect(await page.evaluate((key) => localStorage.getItem(key), journeyKey)).toBeNull();
  await stagedRescue(page);
  await tap(page, 'cancel');
  await tap(page, 'menu');
  await tap(page, 'restart');
  await expect(page.getByTestId('turn')).toHaveText('00');
  expect(await page.evaluate((key) => localStorage.getItem(key), jobKey)).toBe(originalBook);
  await stagedRescue(page);
  await tap(page, 'continue-journey');
  await expect(page.locator('#home-play')).toHaveText('Play');
  expect(new URL(page.url()).searchParams.has('cove')).toBe(false);
  await tap(page, 'home-practice');
  await expect(page.locator('#harbor-nell-page')).toBeVisible();
  await expect(page.locator('#journey-lantern-total')).toContainText('12/24');
  expect(await page.evaluate((key) => localStorage.getItem(key), journeyKey)).toBeNull();
  expect(await page.evaluate((key) => localStorage.getItem(key), scoreKey)).toBe(scores);
  expect(
    JSON.parse((await page.evaluate((key) => localStorage.getItem(key), jobKey))!).entries.sort(),
  ).toEqual(['moss-own-crossing', 'nells-tow', 'rue-lantern']);
});
