import { expect, test } from '@playwright/test';
import { holdingPier } from '../../src/levels/level';
import { productionURL } from './evidence';
import { run, skipStory, witness } from './three-lanterns-support';
import { activate } from './ui';

test.use({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce', video: 'off' });

test('a fresh perfect rescue fits Rue’s bow lantern on the onward trip to Bellwater', async ({ page }) => {
  await page.goto(productionURL);
  expect(await page.evaluate(() => localStorage.getItem('last-ferry.mastery.v1'))).toBeNull();
  await activate(page, 'home-play', true);
  await skipStory(page);
  await activate(page, 'story-continue', true);
  const fitted = /Rue’s brass bow lantern is fitted/;
  await expect(page.locator('#world canvas')).not.toHaveAccessibleName(fitted);
  await run(page, holdingPier, witness('holding-pier'), false);
  await expect(page.locator('.arrival-lantern-count')).toHaveText('3/3 lanterns');
  await expect(page.locator('#continue-story')).toHaveText('Continue to Bellwater');
  await activate(page, 'continue-story', true);
  await expect(page.locator('#dialog-title')).toHaveText('Another bell');
  await skipStory(page);
  await activate(page, 'story-continue', true);
  await expect(page.locator('#seascape')).toHaveAttribute('aria-label', 'Bellwater Cove');
  await expect(page.getByTestId('turn')).toHaveText('00');
  await expect(page.locator('#world canvas')).toHaveAccessibleName(fitted);
  const best = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('last-ferry.mastery.v1')!).results['holding-pier@1']);
  expect(best).toMatchObject({ lanterns: 3, actions: 9, successfulUndos: 0 });
});
