import { expect, test, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { storyCoves, supperScene } from '../../src/campaign/registry';
import { productionURL } from './evidence';
import { listenToGameAudio } from './runtime-audio-capture';
import { film } from './lantern-reward-capture';
import { transferStart } from './large-cove-support';
import { activate, idle, restart, undo } from './ui';
import { home, skipStory } from './three-lanterns-support';

const output = process.env.NELL_TOW_PLAY_DIR;
const capture = !!output;
const portrait = { width: 390, height: 844 },
  short = { width: 780, height: 320 };
const logKey = 'last-ferry.harbor-log.v1',
  saveKey = 'last-ferry.journey.v1',
  scoresKey = 'last-ferry.mastery.v1';
const archived = JSON.parse(
  readFileSync('reviews/lantern-rewards/play/ten-to-twelve.json', 'utf8'),
).accepted;
const oldPages = JSON.parse(
  readFileSync('reviews/lantern-rewards/play/returning-captain.json', 'utf8'),
).originalRecords[logKey];
const previous = {
  [saveKey]: JSON.stringify(archived.journey),
  [scoresKey]: JSON.stringify(archived.mastery),
  [logKey]: oldPages,
};
const endJourney = (credits: boolean) =>
  JSON.stringify({
    version: 1,
    completed: storyCoves.map((c) => c.id),
    acknowledgedScenes: [...storyCoves.map((c) => c.entryScene), ...(credits ? [supperScene] : [])],
    checkpoint: credits ? { kind: 'complete' } : { kind: 'scene', id: supperScene },
  });
const towardWide = JSON.stringify({
  ...archived.journey,
  acknowledgedScenes: archived.journey.acknowledgedScenes.slice(0, -1),
  checkpoint: { kind: 'scene', id: 'a-wider-deck' },
});
const places = ['harbor', 'yard', 'mooring', 'bend', 'reeds'] as const;
type Step = (typeof places)[number] | 'take-tow' | 'moor-skiff' | 'board' | 'unload' | 'wait';
const staged: Step[] = [
  'yard',
  'take-tow',
  'mooring',
  'moor-skiff',
  'bend',
  'reeds',
  'board',
  'bend',
  'mooring',
  'take-tow',
  'harbor',
  'unload',
  'moor-skiff',
];
const rabbits: Step[] = [
  'mooring',
  'bend',
  'reeds',
  'board',
  'wait',
  'wait',
  'wait',
  'bend',
  'mooring',
  'yard',
  'take-tow',
  'harbor',
  'moor-skiff',
  'unload',
];
const recovered: Step[] = [
  'yard',
  'take-tow',
  'moor-skiff',
  'mooring',
  'bend',
  'reeds',
  'board',
  'bend',
  'mooring',
  'yard',
  'take-tow',
  'harbor',
  'unload',
  'moor-skiff',
];
const tap = (p: Page, id: string) => activate(p, id, true);
const turn = (p: Page, t: number) =>
  expect(p.getByTestId('turn')).toHaveText(String(t).padStart(2, '0'));
const record = async (p: Page) =>
  p.evaluate(
    (keys) => Object.fromEntries(keys.map((k) => [k, localStorage.getItem(k)])),
    [saveKey, scoresKey, logKey],
  );
const shot = async (p: Page, name: string) => {
  if (output) {
    mkdirSync(output, { recursive: true });
    await p.screenshot({ path: join(output, name + '.jpg'), quality: 92 });
  }
};
const receipt = (name: string, data: unknown) => {
  if (output) {
    mkdirSync(output, { recursive: true });
    writeFileSync(join(output, name + '.json'), JSON.stringify(data, null, 2) + '\n');
  }
};
const clip = (p: Page, name: string, action: () => Promise<void>) =>
  capture ? film(p, name, action, { output, sound: true }) : action();

test.use({
  viewport: portrait,
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  video: 'off',
  actionTimeout: 14000,
});
test.describe.configure({ timeout: 400000 });

async function seed(page: Page, save = previous[saveKey], deny = false) {
  await page.addInitScript(
    ({ entries, deny, logKey }) => {
      if (!location.protocol.startsWith('http') || sessionStorage.getItem('tow-seeded')) return;
      for (const [k, v] of Object.entries(entries)) localStorage.setItem(k, v);
      sessionStorage.setItem('tow-seeded', '1');
      if (deny) {
        const original = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
          if (
            this === localStorage &&
            key === logKey &&
            sessionStorage.getItem('allow-real-save') !== 'yes'
          ) {
            sessionStorage.setItem(
              'denied-awards',
              String(Number(sessionStorage.getItem('denied-awards')) + 1),
            );
            throw new DOMException(
              'Review fixture denies Harbor book writes',
              'QuotaExceededError',
            );
          }
          return original.call(this, key, value);
        };
      }
    },
    { entries: { ...previous, [saveKey]: save }, deny, logKey },
  );
}
async function log(page: Page, total = 12) {
  await tap(page, 'home-practice');
  await expect(page.locator('#journey-lantern-total')).toContainText(total + '/24');
}
async function enter(page: Page, direct = false) {
  await page.goto(productionURL + (direct ? '/?cove=nells-tow' : '/'));
  expect(await page.evaluate(() => '__LAST_FERRY__' in window)).toBe(false);
  if (!direct) {
    await log(page);
    await expect(page.locator('#harbor-lantern-page')).toBeVisible();
    await expect(page.locator('#harbor-moss-page')).toHaveAttribute('data-earned', 'true');
    await tap(page, 'open-nell-letter');
    await tap(page, 'take-nells-tow');
  }
  await expect(page.locator('#seascape')).toHaveAttribute('aria-label', /Nell’s tow/i);
  await turn(page, 0);
  await idle(page);
}
// Use a directly touchable world marker when possible. The list preserves the chosen
// play camera when a distant stop is off screen or covered by another real control.
async function select(page: Page, where: string) {
  const marker = page.locator('#map-' + where + ' .map-hit');
  const reachable = await marker.evaluate((el) => {
    if (el.closest('.offscreen')) return false;
    const r = el.getBoundingClientRect(),
      point = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return (
      !!point && (el.contains(point) || point.closest('.map-target') === el.closest('.map-target'))
    );
  });
  if (reachable) await marker.tap();
  else {
    await tap(page, 'load-toggle');
    if (where === 'harbor') await tap(page, 'find-home');
    else {
      const index = page.locator('#place-index');
      if (!(await index.evaluate((el) => (el as HTMLDetailsElement).open)))
        await index.locator('summary').tap();
      await page.locator('[data-inspect-place="' + where + '"]').tap();
    }
  }
  await expect(page.locator('#local-context')).toHaveAttribute('data-location', where);
}
async function step(page: Page, action: Step, index: number) {
  await idle(page);
  if ((places as readonly string[]).includes(action)) {
    await select(page, action);
    await tap(page, 'sail');
  } else if (action === 'board' || action === 'unload')
    await transferStart(page, { type: action, passengerIds: ['fern', 'oat'] });
  else {
    if (action !== 'wait' && !(await page.locator('#' + action).isVisible())) {
      const here = await page.locator('.map-target[aria-current="location"]').getAttribute('id');
      await select(page, here!.slice(4));
    }
    await tap(page, action);
    await tap(page, 'commit');
  }
  await turn(page, index);
  await idle(page);
  const observed = {
    action,
    turn: index,
    tide: Number(await page.getByTestId('tide').textContent()),
    place: (await page.locator('.map-target[aria-current="location"]').getAttribute('id'))?.slice(
      4,
    ),
    boat: await page.locator('#load-toggle').getAttribute('aria-label'),
  };
  await page.waitForTimeout(300);
  return observed;
}
async function route(page: Page, actions: Step[], start = 0) {
  const observations = [];
  for (const [i, action] of actions.entries())
    observations.push(await step(page, action, start + i + 1));
  return observations;
}
const result = async (p: Page) => {
  await expect(p.locator('#dialog[open]')).toHaveAttribute('data-outcome', 'won');
  await expect(p.locator('#dialog-title')).toHaveText('Nell’s tow');
};
const quiet = async (p: Page) => p.emulateMedia({ reducedMotion: 'reduce' });
const noAward = async (p: Page) =>
  expect(JSON.parse((await record(p))[logKey]!).entries).not.toContain('nells-tow');

test('the staged tow departs, moors, returns to Harbor and keeps the captain’s Wide Berth checkpoint', async ({
  page,
  browser,
}) => {
  if (capture) test.setTimeout(720000);
  if (capture) await listenToGameAudio(page);
  await seed(page);
  await enter(page);
  const bundle: Record<string, string> = {};
  for (const uri of await page
    .locator('script[src],link[rel=stylesheet]')
    .evaluateAll((nodes) => nodes.map((n) => n.getAttribute('src') ?? n.getAttribute('href')!))) {
    const response = await page.request.get(new URL(uri, productionURL).href);
    expect(response.ok()).toBe(true);
    bundle[uri] = createHash('sha256')
      .update(await response.body())
      .digest('hex');
  }
  receipt('build', {
    browser: browser.version(),
    node: process.version,
    bundle,
    platform: process.platform,
    touch: true,
    dpr: 2,
  });
  await tap(page, 'status-toggle');
  await expect(page.locator('.tow-forecast')).toContainText(
    /line before the cleat goes under after action 11/i,
  );
  await expect(page.locator('#dialog-content')).toContainText(/Reed Landing/);
  await tap(page, 'cancel');
  const steps = await route(page, staged.slice(0, 2));
  await tap(page, 'status-toggle');
  await expect(page.locator('.tow-forecast')).toContainText(/skiff in tow/i);
  await expect(page.locator('.tow-forecast')).not.toContainText(/cleat goes under/i);
  await tap(page, 'cancel');
  await shot(page, 'attached-portrait');
  await page.setViewportSize(short);
  await page.waitForTimeout(600);
  await shot(page, 'attached-landscape');
  const departure = await clip(page, 'high-mooring', async () => {
    steps.push(...(await route(page, staged.slice(2, 3), 2)));
    await page.waitForTimeout(600);
    steps.push(...(await route(page, staged.slice(3, 4), 3)));
    await page.waitForTimeout(800);
    await shot(page, 'high-mooring-landscape');
    await step(page, 'bend', 5);
    await page.waitForTimeout(700);
    await shot(page, 'skiff-left-at-mooring');
  });
  await undo(page, true);
  await turn(page, 4);
  await page.waitForTimeout(320);
  await page.setViewportSize(portrait);
  await page.waitForTimeout(550);
  await shot(page, 'high-mooring-portrait');
  await quiet(page);
  await undo(page, true);
  await turn(page, 3);
  await select(page, 'bend');
  await expect(page.locator('#local-context')).toContainText(/tow.*bend|bend.*tow/i);
  await expect(page.locator('#sail:enabled')).toHaveCount(0);
  await step(page, 'moor-skiff', 4);
  steps.push(...(await route(page, staged.slice(4, 7), 4)));
  await expect(page.getByTestId('tide')).toHaveText('1');
  await undo(page, true);
  await turn(page, 6);
  await expect(page.getByTestId('tide')).toHaveText('0');
  await step(page, 'board', 7);
  steps.push(...(await route(page, staged.slice(7, 10), 7)));
  await step(page, 'harbor', 11);
  await step(page, 'unload', 12);
  await expect(page.locator('#dialog[open][data-outcome=won]')).toHaveCount(0);
  await step(page, 'moor-skiff', 13);
  await result(page);
  await noAward(page);
  await tap(page, 'cancel');
  await noAward(page);
  await tap(page, 'menu');
  await tap(page, 'return-arrival');
  await undo(page, true);
  await turn(page, 12);
  await noAward(page);
  await page.waitForTimeout(300);
  await undo(page, true);
  await turn(page, 11);
  await page.waitForTimeout(300);
  await undo(page, true);
  await turn(page, 10);
  await page.setViewportSize(short);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const arrival = await clip(page, 'harbor-to-wide-berth', async () => {
    steps.push(await step(page, 'harbor', 11));
    await page.waitForTimeout(500);
    await shot(page, 'harbor-arrival');
    steps.push(...(await route(page, ['unload', 'moor-skiff'], 11)));
    await result(page);
    await page.waitForTimeout(1050);
    await shot(page, 'unaccepted-keepsake');
    const onward = page.locator('#continue-journey');
    await expect(onward).toContainText('Wide Berth');
    await onward.dblclick({ delay: 80 });
    await expect(page.locator('#seascape')).toHaveAttribute('aria-label', /Wide Berth/i);
    await turn(page, 0);
    await expect(page.locator('#dialog[open]')).toHaveCount(0);
    await idle(page);
    await page.waitForTimeout(600);
    await tap(page, 'load-toggle');
    await expect(page.locator('#crossing-details')).toContainText(/Wide Berth/i);
    await page.waitForTimeout(800);
    await shot(page, 'accepted-wide-berth');
  });
  const accepted = await record(page);
  expect(accepted[saveKey]).toBe(previous[saveKey]);
  expect(accepted[scoresKey]).toBe(previous[scoresKey]);
  expect(JSON.parse(accepted[logKey]!).version).toBe(2);
  expect(JSON.parse(accepted[logKey]!).entries.sort()).toEqual([
    'moss-own-crossing',
    'nells-tow',
    'rue-lantern',
  ]);
  await page.goto(productionURL);
  await log(page);
  await expect(page.locator('#harbor-nell-page')).toBeVisible();
  await expect(page.locator('#harbor-moss-page')).toHaveAttribute('data-earned', 'true');
  await expect(page.locator('#harbor-lantern-page')).toBeVisible();
  await page.locator('#harbor-nell-page').scrollIntoViewIfNeeded();
  await shot(page, 'accepted-log');
  await tap(page, 'harbor-replay-tow');
  await turn(page, 0);
  receipt('staged', {
    originProfile: 'lantern-rewards/play/ten-to-twelve.json + actual v0.1.6 two-entry log bytes',
    before: previous,
    steps,
    after: accepted,
    departure,
    arrival,
    terminalUndoAndDismissKeptUnaccepted: true,
    tideUndo: [1, 0, 1],
    replayed: true,
  });
});

test('rabbit-first can wait out the shallows and deliver the skiff before its passengers', async ({
  page,
}) => {
  await quiet(page);
  await seed(page, towardWide);
  await enter(page, true);
  const steps = await route(page, rabbits.slice(0, 4));
  await select(page, 'bend');
  await expect(page.locator('#sail:enabled')).toHaveCount(0);
  const shallow = await page.locator('#local-context').innerText();
  steps.push(...(await route(page, rabbits.slice(4, 10), 4)));
  await step(page, 'wait', 11);
  await expect(page.locator('#dialog[open]')).toHaveAttribute('data-outcome', 'lost');
  const lost = await page.locator('#dialog-content').innerText();
  expect(lost).toMatch(/cleat|towline|line/i);
  await undo(page, true);
  await turn(page, 10);
  steps.push(...(await route(page, rabbits.slice(10, 13), 10)));
  await expect(page.locator('#dialog[open][data-outcome=won]')).toHaveCount(0);
  steps.push(await step(page, 'unload', 14));
  await result(page);
  await tap(page, 'continue-journey');
  await expect(page.locator('#dialog-title')).toHaveText('A wider deck');
  expect((await record(page))[saveKey]).toBe(towardWide);
  await skipStory(page);
  await tap(page, 'story-continue');
  await turn(page, 0);
  await expect(page.locator('#seascape')).toHaveAttribute('aria-label', /Wide Berth/i);
  receipt('rabbit-first', {
    steps,
    shallow,
    unreachableCleat: lost,
    resumed: 'A wider deck, then Wide Berth at turn zero',
  });
});

test('the early Harbor diversion fails and returning the skiff to the Yard recovers; a failed write is retried', async ({
  page,
}) => {
  await quiet(page);
  const saved = endJourney(true);
  await seed(page, saved, true);
  await enter(page, true);
  await route(page, ['yard', 'take-tow', 'harbor', 'moor-skiff', 'mooring', 'bend', 'reeds']);
  await expect(page.locator('#dialog[open]')).toHaveAttribute('data-outcome', 'lost');
  const failed = await page.locator('#dialog-content').innerText();
  expect(failed).toMatch(/Fern|Oat|Reed/i);
  await noAward(page);
  await restart(page, true);
  await turn(page, 0);
  const steps = await route(page, recovered);
  await result(page);
  await expect(page.locator('#continue-journey')).toHaveText(/Open Harbor log/);
  await tap(page, 'continue-journey');
  await expect(page.locator('#dialog-title')).toHaveText('Harbor log');
  await expect(page.locator('#harbor-nell-page')).toBeVisible();
  const saveNotice = await page.locator('#dialog-content').innerText();
  expect(saveNotice).toMatch(/this visit|saving is unavailable/i);
  expect((await record(page))[logKey]).toBe(oldPages);
  const denied = await page.evaluate(() => Number(sessionStorage.getItem('denied-awards')));
  expect(denied).toBeGreaterThan(0);
  const cold = await page.context().newPage();
  await cold.goto(productionURL);
  await log(cold);
  await expect(cold.locator('#harbor-nell-page')).toHaveCount(0);
  await cold.close();
  await page.evaluate(() => sessionStorage.setItem('allow-real-save', 'yes'));
  await tap(page, 'journey-title');
  await log(page);
  await expect(page.locator('#harbor-nell-page')).toBeVisible();
  const kept = await record(page);
  expect(JSON.parse(kept[logKey]!).entries).toContain('nells-tow');
  expect(kept[saveKey]).toBe(saved);
  await page.goto(productionURL);
  await log(page);
  await expect(page.locator('#harbor-nell-page')).toBeVisible();
  await tap(page, 'harbor-replay-tow');
  await route(page, staged);
  await result(page);
  await tap(page, 'continue-journey');
  expect((await record(page))[logKey]).toBe(kept[logKey]);
  expect((await record(page))[scoresKey]).toBe(previous[scoresKey]);
  receipt('recovery', {
    failed,
    steps,
    deniedWrites: denied,
    sameVisitOnlyBeforeRetry: true,
    oldSave: oldPages,
    afterRetry: kept,
    replayKeptOneEntry: true,
  });
});

test('fresh captains cannot open the tow; retained lanterns qualify after a real New journey', async ({
  page,
}) => {
  await quiet(page);
  await page.goto(productionURL + '/?cove=nells-tow');
  await expect(page.locator('#home-play')).toBeVisible();
  await log(page, 0);
  await expect(page.locator('#nell-envelope')).toHaveAttribute('data-sealed', 'true');
  await expect(page.locator('#take-nells-tow,#harbor-replay-tow')).toHaveCount(0);
  await seed(page);
  await page.goto(productionURL);
  await tap(page, 'home-new');
  await tap(page, 'journey-replace-confirm');
  await skipStory(page);
  await tap(page, 'story-continue');
  await home(page);
  await log(page);
  await expect(page.locator('[data-practice="holding-pier"]')).toHaveCount(0);
  await tap(page, 'open-nell-letter');
  await tap(page, 'take-nells-tow');
  await turn(page, 0);
  const records = await record(page);
  expect(JSON.parse(records[saveKey]!).completed).toEqual([]);
  expect(records[scoresKey]).toBe(previous[scoresKey]);
  receipt('gates', { lockedAt: 0, restartedWith: 12, restarted: records });
});

test('a captain at supper returns to supper on accepting the tow', async ({ page }) => {
  const saved = endJourney(false);
  await quiet(page);
  await seed(page, saved);
  await enter(page, true);
  await route(page, staged);
  await result(page);
  await expect(page.locator('#continue-journey')).toHaveText('Continue to supper');
  await tap(page, 'continue-journey');
  await expect(page.locator('#dialog-title')).toHaveText('A place for the captain');
  expect((await record(page))[saveKey]).toBe(saved);
});
