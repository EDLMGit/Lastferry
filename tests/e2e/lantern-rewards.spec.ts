import { expect, test, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resultFor } from '../../src/game/mastery';
import type { Action } from '../../src/game/rules';
import { productionURL } from './evidence';
import { film, picture, receipt } from './lantern-reward-capture';
import { fixture, home, skipStory, witness } from './three-lanterns-support';
import { activate, idle, undo } from './ui';
import { transferStart } from './large-cove-support';

const portrait = { width: 390, height: 844 };
const short = { width: 780, height: 320 };
const ordinary = witness('holding-pier');
const lamp = /Rue’s brass bow lantern is fitted/i;
const completed = ['holding-pier', 'bellwater', 'driftwood-yard', 'two-shelters'];
const tenJourney = { version: 1, completed, checkpoint: { kind: 'cove', id: 'wide-berth' },
  acknowledgedScenes: ['opening', 'another-bell', 'driftwood-light', 'among-the-reeds', 'a-wider-deck'] };
const tenMastery = { version: 1, results: Object.fromEntries([
  ['holding-pier@1', resultFor('holding-pier', 10, 0)], ['bellwater@1', resultFor('bellwater', 10, 0)],
  ['driftwood-yard@1', resultFor('driftwood-yard', 12, 0)], ['two-shelters@1', resultFor('two-shelters', 12, 0)],
  ['first-crossing@1', resultFor('first-crossing', 8, 0)],
]) };

test.use({ viewport: portrait, deviceScaleFactor: 2, isMobile: true, hasTouch: true, video: 'off', actionTimeout: 15000 });
test.describe.configure({ timeout: 420000 });

const tap = (page: Page, id: string) => activate(page, id, true);
const stored = (page: Page) => page.evaluate(() => ({
  mastery: JSON.parse(localStorage.getItem('last-ferry.mastery.v1') ?? 'null'),
  journey: JSON.parse(localStorage.getItem('last-ferry.journey.v1') ?? 'null'),
}));
const turn = (page: Page, actions: number) => expect(page.getByTestId('turn')).toHaveText(String(actions).padStart(2, '0'));

async function openHome(page: Page) {
  await page.goto(productionURL);
  await expect(page.locator('#home-play')).toBeVisible();
  expect(await page.evaluate(() => '__LAST_FERRY__' in window)).toBe(false);
}

async function log(page: Page, total: number) {
  await tap(page, 'home-practice');
  await expect(page.locator('#dialog-title')).toHaveText('Harbor log');
  await expect(page.locator('#journey-lantern-total')).toContainText(new RegExp(total + '\\s*(?:/|of)\\s*24'));
}

async function begin(page: Page) {
  await tap(page, 'home-play');
  await skipStory(page);
  await tap(page, 'story-continue');
  await turn(page, 0);
}

async function restartPlaying(page: Page) {
  await tap(page, 'menu');
  await tap(page, 'restart');
  await turn(page, 0);
}

// Inspect using the ferry's accessible stop list when the local camera clips a remote label.
async function select(page: Page, place: string) {
  await tap(page, 'load-toggle');
  if (place === 'harbor') await tap(page, 'find-home');
  else {
    if (!await page.locator('#place-index').evaluate(index => (index as HTMLDetailsElement).open))
      await page.locator('#place-index summary').tap();
    await page.locator('[data-inspect-place="' + place + '"]').tap();
  }
  await expect(page.locator('#local-context')).toHaveAttribute('data-location', place);
}

async function playActions(page: Page, actions: Action[], previousTurn = 0) {
  const turns = [];
  for (const [index, action] of actions.entries()) {
    await idle(page);
    if (action.type === 'move') {
      await select(page, action.to);
      await tap(page, 'sail');
    } else if (action.type === 'board' || action.type === 'unload') {
      await transferStart(page, action);
    } else {
      await tap(page, action.type);
      await tap(page, 'commit');
    }
    await turn(page, previousTurn + index + 1);
    await idle(page);
    turns.push({ action, turn: previousTurn + index + 1, tide: Number(await page.getByTestId('tide').textContent()) });
    // Let the previous touch's short double-activation guard expire before another intended tap.
    await page.waitForTimeout(300);
  }
  return turns;
}

async function rescue(page: Page, actions: Action[] = ordinary) {
  const turns = await playActions(page, actions);
  await expect(page.locator('#dialog[open]')).toHaveAttribute('data-outcome', 'won');
  return turns;
}

async function sailAtPhoneSize(page: Page, size: typeof portrait, fitted: boolean, acceptMoss = false) {
  await page.setViewportSize(size);
  const name = size.width + 'x' + size.height + '-' + (fitted ? 'fitted' : 'before');
  const canvas = page.locator('#world canvas');
  const movement = await film(page, name + '-sail', async () => {
    if (acceptMoss) {
      await page.waitForTimeout(1000);
      await tap(page, 'take-moss-request');
      await expect(page.locator('#objective')).toContainText('Moss’s request');
    }
    await idle(page);
    await turn(page, 0);
    if (fitted) await expect(canvas).toHaveAccessibleName(lamp);
    else await expect(canvas).not.toHaveAccessibleName(lamp);
    await expect(page.locator('#load-toggle')).toHaveAccessibleName(/Moss aboard/);
    await expect(page.locator('#view-toggle')).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('#back-to-boat')).toBeHidden();
    await expect(page.locator('#view-notice')).toBeHidden();
    await page.waitForTimeout(600);
    await picture(page, name);
    // The world marker keeps the regular ferry-following camera for every comparison.
    await page.locator('#map-harbor .map-hit').tap();
    await expect(page.locator('#sail')).toBeEnabled();
    await tap(page, 'sail');
    await turn(page, 1);
    await idle(page);
  });
  await expect(page.locator('#map-harbor')).toHaveAttribute('aria-current', 'location');
  return { size, name, movement, canvasName: await canvas.getAttribute('aria-label') };
}

test('a provisional perfect rescue leaves the ferry bare, and Moss receives the fitted ferry on acceptance', async ({ page, browser }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await openHome(page);
  const urls = await page.locator('script[src], link[rel="stylesheet"]').evaluateAll(nodes =>
    nodes.map(node => node.getAttribute('src') ?? node.getAttribute('href')!));
  const bundles: Record<string, string> = {};
  for (const url of urls) {
    const response = await page.request.get(new URL(url, productionURL).href);
    expect(response.ok()).toBe(true);
    bundles[url] = createHash('sha256').update(await response.body()).digest('hex');
  }
  receipt('build', { bundles, browser: browser.version(), platform: process.platform, node: process.version,
    touch: true, emulation: 'Chromium with SwiftShader', deviceScaleFactor: 2 });
  await log(page, 0);
  await expect(page.locator('[data-practice]')).toHaveCount(0);
  await tap(page, 'journey-title');
  await begin(page);
  const comparisons = [];
  for (const size of [portrait, short]) {
    comparisons.push(await sailAtPhoneSize(page, size, false));
    await restartPlaying(page);
  }
  await rescue(page);
  await expect(page.locator('.arrival-lantern-count')).toHaveText('3/3 lanterns');
  await page.locator('#arrival-details summary').tap();
  expect((await stored(page)).mastery).toBeNull();
  await page.locator('#arrival-details summary').tap();
  await tap(page, 'cancel');
  expect((await stored(page)).mastery).toBeNull();
  await tap(page, 'menu');
  await tap(page, 'return-arrival');
  await undo(page, true);
  await turn(page, 8);
  const provisional = await stored(page);
  expect(provisional.mastery).toBeNull();
  expect(provisional.journey.completed).toEqual([]);
  await openHome(page);
  await log(page, 0);
  await tap(page, 'journey-title');
  await tap(page, 'home-play');
  await turn(page, 0);
  const steps = await rescue(page);
  await expect(page.locator('#take-moss-request')).toBeVisible();
  await expect(page.locator('#continue-story')).toBeVisible();
  await picture(page, 'first-rescue-before-accept');
  comparisons.push(await sailAtPhoneSize(page, short, true, true));
  const accepted = await stored(page);
  expect(accepted.mastery.results['holding-pier@1']).toMatchObject({ lanterns: 3, actions: 9, successfulUndos: 0 });
  expect(accepted.journey.checkpoint).toEqual({ kind: 'scene', id: 'another-bell' });
  await restartPlaying(page);
  comparisons.push(await sailAtPhoneSize(page, portrait, true));
  await home(page);
  await log(page, 3);
  await expect(page.locator('#harbor-reward-goal')).toContainText(/3\/12.*9 more/);
  await picture(page, 'three-accepted');
  expect(errors).toEqual([]);
  receipt('first-rescue', { provisional, accepted, detailsDismissedBeforeAcceptance: true, terminalUndoRestoredTurn: 8,
    acceptedThrough: 'Replay Holding Pier for Moss', steps, comparisons });
});

test('an accepted v0.1.6 best rises by two, opens Nell’s real letter and survives a weaker rescue and New journey', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fixture(page, JSON.stringify(tenJourney), JSON.stringify(tenMastery));
  await openHome(page);
  await log(page, 10);
  await expect(page.locator('#nell-envelope')).toHaveAttribute('data-sealed', 'true');
  const suggestion = page.locator('#harbor-reward-revisit [data-practice="holding-pier"]');
  await expect(suggestion).toBeVisible();
  await expect(suggestion).toHaveAccessibleName(/Holding Pier.*1 of 3 lanterns/i);
  await expect(page.locator('#harbor-reward-goal')).toContainText(/2 more/i);
  await picture(page, 'ten-sealed');
  await suggestion.tap();
  await expect(page.locator('#world canvas')).toHaveAccessibleName(lamp);
  const steps = await playActions(page, ordinary.slice(0, -1));
  const letter = page.locator('#nell-letter');
  await page.setViewportSize(short);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const crossing = await film(page, 'ten-to-twelve-letter', async () => {
    steps.push(...await playActions(page, ordinary.slice(-1), 8));
    await expect(page.locator('.arrival-lantern-count')).toHaveText('3/3 lanterns');
    expect((await stored(page)).mastery).toEqual(tenMastery);
    await expect(page.locator('#arrival-reward-letter')).toBeVisible();
    await picture(page, 'twelve-preview');
    await page.waitForTimeout(1300);
    await tap(page, 'arrival-reward-letter');
    await expect(letter).toHaveJSProperty('open', true);
    await expect(page.locator('#journey-lantern-total')).toContainText(/12\s*(?:\/|of)\s*24/);
    await page.waitForTimeout(2300);
  });
  await page.setViewportSize(portrait);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(letter).toHaveJSProperty('open', true);
  await expect(letter.locator('blockquote')).toContainText('Captain,');
  await expect(letter.locator('blockquote')).toContainText('There’s an empty skiff at Driftwood Yard, and the tide is on the turn.');
  await expect(letter.locator('blockquote')).toContainText('I’ve left the towline coiled by the slip.');
  await expect(letter.locator('blockquote')).toContainText('Nell');
  await expect(letter.locator('#take-nells-tow')).toBeEnabled();
  await expect(page.locator('#journey-lantern-total')).toContainText(/12\s*(?:\/|of)\s*24/);
  await picture(page, 'nell-letter-open');
  const accepted = await stored(page);
  expect(accepted.journey).toEqual(tenJourney);
  expect(accepted.mastery.results['holding-pier@1']).toEqual(resultFor('holding-pier', 9, 0));
  await tap(page, 'take-nells-tow');
  await expect(page.locator('#seascape')).toHaveAttribute('aria-label', /Nell’s tow/i);
  await turn(page, 0);
  expect((await stored(page)).journey).toEqual(accepted.journey);
  await openHome(page);
  await log(page, 12);
  const summary = page.locator('#open-nell-letter');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(letter).toHaveJSProperty('open', true);
  await expect(letter.locator('blockquote')).toBeVisible();
  const spoken = await letter.ariaSnapshot();
  expect(spoken).toContain('Driftwood Yard');
  await page.keyboard.press('Space');
  await expect(letter).toHaveJSProperty('open', false);
  await tap(page, 'practice-holding-pier');
  const lower = await rescue(page, [...ordinary.slice(0, -1), { type: 'wait' }, ordinary.at(-1)!]);
  await expect(page.locator('.arrival-lantern-count')).toHaveText('1/3 lanterns');
  await page.locator('#arrival-details summary').tap();
  await expect(page.locator('#mastery-best')).toContainText('3 of 3 lanterns');
  await picture(page, 'lower-trip-previous-best');
  await tap(page, 'accept-harbor-home');
  await log(page, 12);
  expect((await stored(page)).mastery).toEqual(accepted.mastery);
  await tap(page, 'journey-title');
  await tap(page, 'home-new');
  await tap(page, 'journey-replace-confirm');
  await skipStory(page);
  await tap(page, 'story-continue');
  await expect(page.locator('#world canvas')).toHaveAccessibleName(lamp);
  await home(page);
  await log(page, 12);
  await expect(page.locator('[data-practice="holding-pier"], #harbor-reward-revisit')).toHaveCount(0);
  await expect(page.locator('#open-nell-letter')).toBeVisible();
  await expect(page.locator('#dialog')).toContainText('0 of 12 coves rescued');
  receipt('ten-to-twelve', { startingProfile: { journey: tenJourney, mastery: tenMastery }, steps, crossing, accepted, lower,
    final: await stored(page), keyboardLetter: spoken, standaloneFirstCrossingExcluded: true });
});

test('an unwritable mastery record fits the lamp for this visit; a fresh tab sees disk and retry restores it', async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openHome(page);
  await begin(page);
  await rescue(page);
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'last-ferry.mastery.v1' && sessionStorage.getItem('allow-mastery-write') !== 'yes')
        throw new DOMException('Test quota exhausted', 'QuotaExceededError');
      return write.call(this, key, value);
    };
  });
  await page.locator('#arrival-details summary').tap();
  await tap(page, 'accept-harbor-home');
  await log(page, 3);
  await expect(page.locator('#dialog')).toContainText('Saving is unavailable');
  expect((await stored(page)).mastery).toBeNull();
  await picture(page, 'save-unavailable');
  await tap(page, 'practice-holding-pier');
  await turn(page, 0);
  await expect(page.locator('#world canvas')).toHaveAccessibleName(lamp);
  await home(page);
  await log(page, 3);
  const cold = await context.newPage();
  await openHome(cold);
  await log(cold, 0);
  expect((await stored(cold)).mastery).toBeNull();
  await cold.close();
  await page.evaluate(() => sessionStorage.setItem('allow-mastery-write', 'yes'));
  await tap(page, 'journey-title');
  await log(page, 3);
  await expect(page.locator('#dialog')).not.toContainText('Saving is unavailable');
  const recovered = await stored(page);
  expect(recovered.mastery.results['holding-pier@1'].lanterns).toBe(3);
  await openHome(page);
  await log(page, 3);
  receipt('save-retry', { failedRecord: null, sameVisitTotal: 3, sameVisitFittedAtHelm: true,
    coldTabTotalBeforeRetry: 0, recovered });
});

test('the recorded v0.1.6 captain takes the fitted ferry to Bellwater on the first visit', async ({ page }) => {
  const source = 'reviews/moss-invitation/android-film.json';
  const archive = JSON.parse(readFileSync(source, 'utf8'));
  const original: Record<string, string> = archive.after.native;
  expect(archive.package.versionName).toBe('0.1.6-playtest');
  await page.addInitScript(records => {
    if (!location.protocol.startsWith('http') || sessionStorage.getItem('old-captain')) return;
    for (const [key, value] of Object.entries(records)) localStorage.setItem(key, value);
    sessionStorage.setItem('old-captain', '1');
  }, original);
  await openHome(page);
  await log(page, 3);
  await expect(page.locator('#harbor-moss-page')).toHaveAttribute('data-earned', 'true');
  await tap(page, 'journey-title');
  await tap(page, 'home-play');
  await turn(page, 0);
  await expect(page.locator('#seascape')).toHaveAttribute('aria-label', 'Bellwater Cove');
  await expect(page.locator('#world canvas')).toHaveAccessibleName(lamp);
  const after = await page.evaluate(keys =>
    Object.fromEntries(keys.map(key => [key, localStorage.getItem(key)])), Object.keys(original));
  expect(after).toEqual(original);
  receipt('returning-captain', { source, originalGame: archive.source, package: archive.package.versionName,
    restoredCove: 'Bellwater Cove', turn: 0, fitted: true, originalRecords: original, recordsAfterResume: after });
});
