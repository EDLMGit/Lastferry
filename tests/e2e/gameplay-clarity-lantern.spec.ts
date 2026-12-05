import { expect, test, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { storyCoves } from '../../src/campaign/registry';
import { initial, preview, type State, type Action } from '../../src/game/rules';
import { lanternReach } from '../../src/levels/level';
import { productionURL } from './evidence';
import { idle, undo } from './ui';
import { recordRescue } from './large-cove-support';
import { skipStory } from './three-lanterns-support';
import { listenToOutput } from '../../reviews/lantern-reach-difficulty/play/controls';

const out = process.env.CLARITY_LATER_DIR;
const film = process.env.CLARITY_LATER_RECORD === '1' && !!out;
const plans = JSON.parse(readFileSync('data/lantern-reach/witnesses.json','utf8'));
const winning:Action[] = plans.witnesses.find((w:{id:string})=>w.id==='signal-first').actions;
const mistake:Action[] = plans.losingAlternatives.find((w:{id:string})=>w.id==='board-at-six').actions;
const tap = (p:Page,id:string)=>p.locator('#'+id).tap();
const turn = (p:Page,n:number)=>expect(p.getByTestId('turn')).toHaveText(String(n).padStart(2,'0'));
const saved = (p:Page)=>p.evaluate(()=>JSON.parse(localStorage.getItem('last-ferry.journey.v1')!));

test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1,
  reducedMotion:'no-preference',video:'off'});
test('Lantern Reach shows Wait, the winch, a costly wrong boarding and the accepted Far Shore continuation',async({page,browser})=>{
  test.setTimeout(520000);
  const index=storyCoves.findIndex(c=>c.id==='lantern-reach');
  const captain={version:1,checkpoint:{kind:'cove',id:'lantern-reach'},completed:storyCoves.slice(0,index).map(c=>c.id),
    acknowledgedScenes:storyCoves.slice(0,index+1).map(c=>c.entryScene)};
  await page.addInitScript(record=>{
    if(!localStorage.getItem('last-ferry.journey.v1')) localStorage.setItem('last-ferry.journey.v1',JSON.stringify(record));
  },captain);
  if(film) await listenToOutput(page);
  await page.goto(productionURL);
  expect(await page.evaluate(()=>'__LAST_FERRY__' in window)).toBe(false);
  await tap(page,'home-play');
  await expect(page.locator('#seascape')).toHaveAttribute('aria-label','Lantern Reach');
  const hashes: Record<string,string> = {};
  for(const url of await page.locator('head script[src],head link[rel=stylesheet]').evaluateAll(els=>
    els.map(e=>e.getAttribute('src')??e.getAttribute('href')!))) {
    hashes[url]=createHash('sha256').update(await (await page.request.get(new URL(url,productionURL).href)).body()).digest('hex');
  }
  const timeline:object[]=[];
  const shots:Record<string,string>={};
  async function picture(name:string) {
    if(!out)return;
    mkdirSync(out,{recursive:true});
    const bytes=await page.screenshot({path:join(out,name+'.png'),scale:'css'});
    expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual([390,844]);
    shots[name]=createHash('sha256').update(bytes).digest('hex');
  }
  let state=initial(lanternReach);
  const history:State[]=[];
  async function check(action:string) {
    await idle(page);await turn(page,state.turn);
    await expect(page.getByTestId('tide')).toHaveText(String(state.tideLevel));
    const location=await page.locator('.map-target[aria-current="location"]').getAttribute('id');
    expect(location).toBe('map-'+state.boatNodeId);
    if(state.status!=='playing') await expect(page.locator('#dialog[open]')).toHaveAttribute('data-outcome',state.status);
    timeline.push({action,visibleTurn:await page.getByTestId('turn').textContent(),visibleTide:await page.getByTestId('tide').textContent(),
      location,visibleDock:await page.locator('#dock-actions').innerText(),outcome:state.status});
  }
  async function doAction(a:Action,name?:string) {
    await idle(page);
    const next=preview(state,a,lanternReach);
    expect(next.error).toBeNull();
    if(a.type==='move') {
      await tap(page,'choose-sail');
      await page.locator('#route-choices [data-inspect-route="'+a.to+'"]').tap();
      await turn(page,state.turn);
      if(name) await picture(name);
      await tap(page,'sail');
    }else if(a.type==='board'||a.type==='unload'){
      await tap(page,'choose-passengers');await tap(page,a.type);
      if(await page.locator('#dialog[open][data-mode=action]').count()) {
        for(const b of await page.locator('.passenger-options button').all()) {
          const id=(await b.getAttribute('id'))!.slice('passenger-'.length);
          if(((await b.getAttribute('aria-pressed'))==='true')!==a.passengerIds.includes(id)) await b.tap();
        }
        await turn(page,state.turn);
        if(name) await picture(name);
        await tap(page,'commit');
      }
    }else{
      await tap(page,a.type);
      await turn(page,state.turn);
      await expect(page.locator('#dialog[open]')).toContainText(/1 action/i);
      if(name) await picture(name);
      await tap(page,'commit');
    }
    history.push(state);state=next.state;
    await check(a.type==='move'?'Sail to '+a.to:a.type==='board'||a.type==='unload'?a.type+' '+a.passengerIds.join(', '):a.type);
  }
  async function back() {
    await undo(page,true);state=history.pop()!;
    await check('Undo');
  }
  await check('Opening');
  await picture('lantern-opening');
  if(film) await expect.poll(()=>page.evaluate(()=>(window as any).__lastFerryMonitoredContext?.state)).toBe('running');
  const stop=film?await recordRescue(page,join(process.env.CLARITY_LATER_CAPTURE??'.cache/clarity-later-capture','390x844'),'final-arrival',true):null;
  try{
    await doAction({type:'wait'},'wait-preview');await back();
    await doAction(winning[0],'signal-passage');
    await doAction(winning[1],'bridge-preview');
    await doAction(winning[2]);expect(state.tideLevel).toBe(1);
    await back();expect(state.tideLevel).toBe(0);
    await doAction(winning[2]);expect(state.tideLevel).toBe(1);
    await page.waitForTimeout(500);
  }finally{if(stop)await stop();}
  for(const a of winning.slice(3,6))await doAction(a);
  await doAction(mistake[6],'wrong-pickup');await doAction(mistake[7]);
  expect(state.status).toBe('lost');
  await expect(page.locator('#dialog[open]')).toContainText('Sorbus');
  await picture('loss-at-lantern-steps');
  await back();await back();
  for(const a of winning.slice(6))await doAction(a);
  expect(state.status).toBe('won');
  expect(await saved(page)).toEqual(captain);
  await back();expect(state.delivered).toEqual(['flax']);
  await doAction(winning.at(-1)!);
  await picture('unaccepted-arrival');expect(await saved(page)).toEqual(captain);
  await expect(page.locator('#continue-story')).toHaveAccessibleName(/Far Shore/i);
  await tap(page,'continue-story');
  await expect(page.locator('#dialog-title')).toHaveText('Across Far Reach');
  const accepted=await saved(page);expect(accepted.checkpoint).toEqual({kind:'scene',id:'across-far-reach'});
  expect(accepted.completed).toEqual([...captain.completed,'lantern-reach']);
  await skipStory(page);await tap(page,'story-continue');
  await expect(page.locator('#seascape')).toHaveAttribute('aria-label','Far Shore');
  await turn(page,0);await picture('far-shore-continuation');
  const continued=await saved(page);expect(continued.checkpoint).toEqual({kind:'cove',id:'far-shore'});
  if(out)writeFileSync(join(out,'run.json'),JSON.stringify({browser:browser.version(),viewport:page.viewportSize(),motion:'normal',
    fixture:captain,servedFiles:hashes,timeline,accepted,continued,frameSha256:shots},null,2)+'\n');
});
