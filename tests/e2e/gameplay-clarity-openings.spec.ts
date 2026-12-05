import { expect,test } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { storyCoves } from '../../src/campaign/registry';
import { productionURL } from './evidence';

const out=process.env.CLARITY_OPENINGS;
const all=process.env.CLARITY_ALL==='1';
test.use({hasTouch:true,isMobile:true,deviceScaleFactor:1,video:'off'});
for (const [view,w,h] of [['portrait',390,844],['landscape',780,320],['desktop',1440,900]] as const) {
  test('untouched Journey openings '+view, async({browser})=>{
    test.setTimeout(600000);
    for (const [i,c] of storyCoves.entries()) {
      if(view==='desktop' && c.id!=='holding-pier') continue;
      if(!all && !['holding-pier','bellwater','far-shore','wide-berth','lantern-reach'].includes(c.id)) continue;
      const p=await browser.newPage({viewport:{width:w,height:h},isMobile:view!=='desktop',hasTouch:true,deviceScaleFactor:1});
      const save={version:1,completed:storyCoves.slice(0,i).map(x=>x.id),acknowledgedScenes:storyCoves.slice(0,i+1).map(x=>x.entryScene),checkpoint:{kind:'cove',id:c.id}};
      await p.addInitScript(record=>localStorage.setItem('last-ferry.journey.v1',JSON.stringify(record)),save);
      if(all) await p.addInitScript(()=>{
        type Camera = { projectionMatrix:{elements:number[]};matrixWorld:{elements:number[]} };
        type Renderer = {isWebGLRenderer:boolean;render:(scene:unknown,camera:Camera)=>void};
        const w=window as unknown as {__THREE_DEVTOOLS__:EventTarget;readClarityCamera?:()=>number[]};
        w.__THREE_DEVTOOLS__=new EventTarget();
        w.__THREE_DEVTOOLS__.addEventListener('observe',e=>{
          const r=(e as CustomEvent<Renderer>).detail;
          if(!r.isWebGLRenderer)return;
          const draw=r.render;
          r.render=function(s,c){draw.call(this,s,c);w.readClarityCamera=()=>[...c.projectionMatrix.elements,...c.matrixWorld.elements];};
        });
      });
      await p.goto(productionURL);
      const dir=out && join(out,view); if(dir) mkdirSync(dir,{recursive:true});
      if(dir && i===1) await p.screenshot({path:join(dir,'home-continue.png')});
      await p.locator('#home-play').tap();
      await expect(p.locator('#seascape')).toHaveAttribute('aria-label',c.level.title);
      await expect(p.getByTestId('turn')).toHaveText('00');
      await p.waitForTimeout(300);
      if (dir) {
        await p.screenshot({path:join(dir,c.id+'.png')});
        const info=await p.evaluate(()=>({headings:document.body.innerText,nav:[...document.querySelectorAll('.map-stop:not(.offscreen) .map-target')].map(e=>e.getAttribute('aria-label')),script:document.querySelector<HTMLScriptElement>('script[src]')!.src}));
        const hash=createHash('sha256').update(await (await p.request.get(info.script)).body()).digest('hex');
        writeFileSync(join(dir,c.id+'.json'),JSON.stringify({browser:browser.version(),viewport:[w,h],sha256:hash,turn:0,...info},null,2)+'\n');
      }
      if(all){
        if(view==='portrait' && (c.id==='holding-pier'||c.id==='bellwater')){
          const warning=c.id==='holding-pier'?'rabbit-pier':'low-pier';
          const neighbor=c.id==='holding-pier'?'shallows':'east-buoy';
          await expect(p.locator('#stop-'+warning)).toHaveAttribute('data-label-visible','true');
          await expect(p.locator('#stop-'+neighbor)).toHaveAttribute('data-label-visible','true');
          const label=await p.locator('#stop-'+warning+' .map-name').boundingBox();
          const hit=await p.locator('#stop-'+neighbor+' .map-hit').boundingBox();
          expect(label && hit && (label.y>=hit.y+hit.height || label.y+label.height<=hit.y || label.x>=hit.x+hit.width || label.x+label.width<=hit.x)).toBe(true);
        }
        const matrix=()=>p.evaluate(()=>(window as unknown as {readClarityCamera:()=>number[]}).readClarityCamera());
        const initialCamera=await matrix();
        await expect(p.locator('#load-toggle')).toContainText('Bring');
        await expect(p.locator('#choose-passengers')).toBeVisible();
        await expect(p.locator('#wait')).toHaveAccessibleName(/Wait.*1 action/);
        await p.locator('#choose-sail').tap();
        const options=p.locator('#route-choices [data-inspect-route]');
        await expect(options.first()).toBeVisible();
        await options.first().tap();
        await expect(p.locator('#local-context')).toBeVisible();
        await expect(p.getByTestId('turn')).toHaveText('00');
        expect(await matrix()).toEqual(initialCamera);
        await p.locator('#close-location').tap();
        await p.locator('#view-zoom').tap();
        await expect(p.locator('#chart-locations')).toContainText('Your ferry');
        await expect(p.locator('#chart-locations')).toContainText('Bring neighbors home');
        await expect(p.locator('#chart-locations')).toContainText('waiting');
        await p.locator('#view-zoom').tap();
        await expect(p.locator('#zoom-tools')).toBeHidden();
        expect(await matrix()).toEqual(initialCamera);
      }
      await p.context().close();
    }
  });
}
