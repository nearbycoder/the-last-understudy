import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {Theatre,SAVE,GUEST_SAVE} from '../docs/play/engine.js';
import * as L from '../docs/play/layout.js';
import {perform,guestRoute} from './routes.mjs';
import {lab,state,f,cmd,shot,press,pad,base} from './browser.mjs';
const env=await lab();

const scene=async(p,expect)=>{
  const s=await state(p);
  assert.equal(s.screen,expect,JSON.stringify(s));return s;
};
async function gotoObject(p,worldX,floor,touch=true) {
  const [x,y]=await p.evaluate(async({worldX,floor})=>{
    const {production:a}=await import('./play.js');
    const v=a.stage,c=v.canvas,r=c.getBoundingClientRect();
    const sx=v.border[0]+(worldX-v.cam)*v.zoom;
    const sy=v.border[1]+(539-floor*196-55)*v.zoom;
    if(sx<0||sx>c.width) {
      const m=document.querySelector('#floorplan').getBoundingClientRect();
      return [m.left+m.width*worldX/1200,m.top+m.height/2];
    }
    return [r.left+sx*r.width/c.width,r.top+sy*r.height/c.height];
  },{worldX,floor});
  if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
}
async function checkLayout(p) {
  const d=await p.evaluate(()=>{
    const c=document.querySelector('#stage');
    const r=c.getBoundingClientRect();
    const o=document.querySelector('#over');
    const ctx=c.getContext('2d');
    const lit=ctx.getImageData(c.width>>1,0,1,c.height).data.some((v,i)=>i%4!==3&&v>45);
    return {w:innerWidth,h:innerHeight,width:r.width,height:r.height,
      overflowing:o.clientWidth+2<o.scrollWidth,buf:c.width,lit,
      offscreen:[...document.querySelectorAll('#room button')].filter(x=>x.getBoundingClientRect().right>innerWidth+2||x.getBoundingClientRect().bottom>innerHeight+2).map(x=>x.outerHTML.slice(0,60))};
  });
  assert.ok(!d.overflowing&&d.width>=270&&d.height>=145&&d.buf>=260&&d.lit,JSON.stringify(d));
  assert.deepEqual(d.offscreen,[],JSON.stringify(d));
}
async function pointer(touch) {
  const p=await env.page(touch?{w:390,h:844,touch:true}:{w:1440,h:900});
  const click=async(k)=>cmd(p,k,touch);
  const step=(x,floor=0)=>gotoObject(p,x,floor,touch);
  await shot(p,touch?'touch-title':'desktop-title');
  await click('guide');await scene(p,'guide');await click('back');
  await click('start');await f(p,34);
  await checkLayout(p);
  await step(325);await f(p,65);
  assert.equal((await scene(p,'live')).switches,1);
  assert.match(await p.locator('#note').textContent(),/Press Record/);
  await click('record');await f(p,24);
  assert.equal((await state(p)).n,1);
  await click('pause');
  await scene(p,'pause');await click('settings');
  await click('low');await click('reduce');await click('mute');
  await click('back');await click('resume');await f(p,10);
  const conf=await state(p);
  assert.ok(conf.low&&conf.motion);
  await step(826);await f(p,231);
  assert.equal((await state(p)).floor,1);
  assert.match(await p.locator('#note').textContent(),/Go down/);
  await step(861,1);await f(p,54);
  assert.ok((await state(p)).loot&1);
  await shot(p,touch?'touch-escape':'mouse-escape');
  await step(1080,1);await f(p,75);
  assert.equal((await scene(p,'win')).completed,1);
  await shot(p,touch?'win-mobile':'win');
  await click('crew');await click('hire:0');await scene(p,'crew');
  await shot(p,touch?'company-mobile':'company');await click('back');
  assert.equal((await state(p)).hires,1);
  await click('next');await scene(p,'live');
  await step(244);await f(p,45);await step(436);await f(p,68);
  assert.equal(await p.locator('#risk').textContent(),'Hidden');
  await shot(p,touch?'hiding-phone':'hiding');
  await click('use');await f(p,5);
  assert.notEqual(await p.locator('#risk').textContent(),'Hidden');
  await click('retry');await click('pause');await scene(p,'pause');
  if(touch){
    await click('resume');
    for(const [width,height] of [[320,568],[360,740],[430,932],[768,1024],[568,320],[640,360],[844,390],[932,430],[1024,768]]) {
      await p.setViewportSize({width,height});await f(p,8);
      await checkLayout(p);
      await shot(p,'viewport-'+width+'x'+height);
    }
  }
  await p.context().close();
  console.log(touch?'Touch':'Mouse','completed, hired, resumed and retried.');
}
async function gamepad() {
  const p=await env.page({w:1024,h:680,pad:true});
  const btn=(id,n)=>pad(p,id,n);
  await btn(0);await scene(p,'live');await btn(15,52);
  assert.equal((await state(p)).switches,1);
  assert.match(await p.locator('#note').textContent(),/Press Y/);
  await btn(3);await f(p,25);
  assert.equal((await state(p)).n,1);
  await btn(9);await scene(p,'pause');await btn(1);await scene(p,'live');
  await btn(4);await scene(p,'edit');await btn(14);await btn(1);
  await btn(15,169);await btn(0);await f(p,44);
  assert.equal((await state(p)).floor,1);
  await btn(15,46);await btn(0);
  assert.ok((await state(p)).loot&1);
  await btn(15,51);await btn(0);await scene(p,'win');
  await btn(13);await btn(14);
  console.log('Pad focus after D-pad navigation', (await state(p)).focus);
  for(let i=0;i<8&&(await state(p)).focus!=='crew';i++)await btn(i%2===0?13:14);
  assert.equal((await state(p)).focus,'crew');
  await btn(0);await scene(p,'crew');
  for(let i=0;i<8&&!(await state(p)).focus?.startsWith('hire:');i++)await btn(12);
  await btn(0);assert.ok((await state(p)).hires);await btn(1);
  await btn(0);await scene(p,'live');
  await btn(15,23);await btn(1);assert.equal((await state(p)).time,0);
  await p.context().close();
  console.log('Gamepad completed a rescue, cast an echo, used the editor, hired, resumed and retried.');
}
async function reload() {
  const p=await env.page();
  await press(p,'Enter');await press(p,'ArrowRight',52);await press(p,'r');
  await press(p,'ArrowRight',68);await press(p,'f');
  await scene(p,'edit');
  await press(p,'ArrowLeft',1);
  await cmd(p,'cut');await f(p,8);
  const before=await scene(p,'live');
  assert.equal(before.time,67);
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await scene(p,'pause');
  await p.reload();await p.waitForSelector('[data-screen=title]',{state:'attached'});
  await press(p,'Enter');
  const after=await scene(p,'live');
  assert.equal(after.n,before.n);assert.equal(after.time,before.time);
  await press(p,'t');assert.equal((await state(p)).n,1);
  await press(p,'f');await press(p,'ArrowLeft');await cmd(p,'trim');await scene(p,'live');
  await press(p,'f');await cmd(p,'remove');assert.equal((await state(p)).n,0);
  await p.context().close();
  console.log('Keyboard cut, trim, eject, pause on blur and full resume passed.');
  const temp=await env.page({storage:false});
  await press(temp,'Enter');await press(temp,'ArrowRight',51);await press(temp,'r');
  assert.equal((await scene(temp,'live')).n,1);
  await temp.context().close();console.log('Storage denial tolerated.');
}
async function guest() {
  const p=await env.page({w:1280,h:820});
  await press(p,'Enter');await press(p,'ArrowRight',52);await press(p,'r');
  await press(p,'Escape');
  const saved=key=>p.evaluate(key=>localStorage.getItem(key),key);
  const before=await saved(SAVE);assert.ok(before);
  const visit=async(path)=>{
    await p.goto(env.origin+base+'play/'+path);
    await p.waitForSelector('[data-screen="title"]',{state:'attached'});
  };
  await visit('?house=ghost-light');
  await shot(p,'guest-title');await press(p,'Enter');await f(p,33);
  assert.equal((await state(p)).id,L.SCENES);
  const reference=new Theatre(new WebAssembly.Module(readFileSync('docs/play/game.wasm')));
  reference.begin(L.SCENES,L.GUEST);
  const inputs=perform(reference,guestRoute());
  let records=0;
  for(let i=0;i<inputs.length;){
    const [d,k]=inputs[i++];
    if(d==='record'){await press(p,'r');records++;continue}
    if(k){await press(p,'Space');continue}
    let n=1;while(i<inputs.length&&inputs[i][0]===d&&!inputs[i][1]){n++;i++}
    if(d)await press(p,d<0?'ArrowLeft':'ArrowRight',n);else await f(p,n);
    if(records===2&&(await state(p)).switches===3)await shot(p,'duet');
  }
  await scene(p,'win');await shot(p,'guest-win');
  assert.ok(await saved(GUEST_SAVE));
  assert.equal(await saved(SAVE),before);
  await visit('');
  await cmd(p,'settings');
  assert.match(await p.locator('[data-command=brocade]').textContent(),/On/);
  await cmd(p,'back');await cmd(p,'start');await f(p,40);
  const main=await scene(p,'live');assert.equal(main.n,1);assert.equal(main.id,0);
  await shot(p,'scarf');await p.context().close();
  console.log('Separate guest heist and wardrobe reward passed. Story take intact.');
}
async function keyboard() {
  const p=await env.page({w:1280,h:800});
  const reference=new Theatre(new WebAssembly.Module(readFileSync('docs/play/game.wasm')));
  await press(p,'Enter');
  let lastDir=0,total=0;
  const setDir=async d=>{
    if(lastDir===d)return;
    if(lastDir)await p.keyboard.up(lastDir<0?'ArrowLeft':'ArrowRight');
    lastDir=d;
    if(d)await p.keyboard.down(d<0?'ArrowLeft':'ArrowRight');
  };
  for(let id=0;id<12;id++){
    assert.ok(reference.begin(id));const inputs=perform(reference);
    const start=await scene(p,'live');assert.equal(start.id,id);
    await f(p,31);
    for(let n=0;n<inputs.length;){
      const [d,key]=inputs[n++];
      if(d==='record'){await setDir(0);await press(p,'r');continue}
      await setDir(d);
      if(key){
        const button=key===L.ACTION?'Space':key===L.BURST?'Shift':'h';
        await press(p,button);
      }else{
        let count=1;
        while(n<inputs.length&&inputs[n][0]===d&&!inputs[n][1]){count++;n++}
        await f(p,count);
      }
    }
    await setDir(0);
    const win=await scene(p,'win');total+=win.clock;
    assert.equal(win.completed,id+1);assert.equal(win.hires,0);
    console.log('Heist',id+1,'rescues',win.completed,'exposure',win.exposure,'inputs',inputs.length);
    await press(p,'Enter');
  }
  await scene(p,'ending');
  await f(p,184);
  await shot(p,'ending');
  await press(p,'Enter');await scene(p,'book');
  await shot(p,'casebook');
  assert.deepEqual(await p.locator('[data-command^="mode:"]').allTextContents(),['Story','Night Shift','Bare Hands']);
  await cmd(p,'mode:1');await cmd(p,'case:0');await f(p,32);
  assert.match(await p.locator('#note').textContent(),/Move left/);
  await press(p,'Escape');await cmd(p,'guide');
  await cmd(p,'back');await cmd(p,'resume');await press(p,'ArrowLeft',52);
  await press(p,'Space');assert.equal((await state(p)).n,1);
  await p.context().close();
  console.log('Campaign via keyboard. Active simulation '+(total/60).toFixed(2)+'s.');
}

try{
 const cases={mouse:()=>pointer(false),touch:()=>pointer(true),gamepad,reload,keyboard,guest};
 for(const test of process.argv.length>2?process.argv.slice(2):Object.keys(cases))await cases[test]();
 assert.deepEqual(env.errors,[]);
}finally{await env.close()}
