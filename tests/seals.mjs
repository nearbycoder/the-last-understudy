// Take one browser profile through every mode and the full correspondence.
// Only genuine key events and menu clicks change game state.
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {Theatre} from '../docs/play/engine.js';
import * as L from '../docs/play/layout.js';
import {perform} from './routes.mjs';
import {routeFor,cleanGarnet} from './trials.mjs';
import {lab,cmd,f,press,state,shot} from './browser.mjs';

const env=await lab();
const p=await env.page({w:1280,h:800});
const g=new Theatre(new WebAssembly.Module(readFileSync('docs/play/game.wasm')));
const click=name=>cmd(p,name);
const screen=async view=>{
  const s=await state(p);
  assert.equal(s.screen,view,JSON.stringify(s));return s;
};

async function keysFor(inputs){
  for(let i=0;i<inputs.length;){
    const [d,k]=inputs[i++];
    if(d==='record'){await press(p,'r');continue}
    let n=1;
    if(!k||k===L.WAIT)while(i<inputs.length&&inputs[i][0]===d&&inputs[i][1]===k){n++;i++}
    const dir=d<0?'ArrowLeft':'ArrowRight';
    if(d)await p.keyboard.down(dir);
    if(k)await press(p,k===L.ACTION?'Space':k===L.BURST?'Shift':'h',n);
    else await f(p,n);
    if(d)await p.keyboard.up(dir);
  }
}
async function complete(mode,treasure=false){
  if(mode||treasure)await click('mode:'+mode);
  let ticks=0;
  for(let id=0;id<12;id++){
    if(mode||treasure)await click('case:'+id);
    else if(!id)await click('start');
    assert.equal((await screen('live')).id,id);
    assert.ok(g.begin(id,mode));
    const inputs=perform(g,treasure?cleanGarnet(id):routeFor(id,mode));
    await keysFor(inputs);
    const win=await screen('win');
    assert.equal(win.clock,g.time+g.state[L.BEAT]);
    assert.equal(win.years,g.state[L.BANK]);
    assert.equal(win.hires,g.state[L.CREW]);
    ticks+=win.clock;
    if(treasure)assert.ok(await p.locator('[data-command="post:'+id+'"]').isVisible());
    if(mode===0&&id===11){
      await click('ending');await screen('ending');
      if(treasure){
        await f(p,62);
        assert.match(await p.locator('#over').textContent(),/post office/);
        await shot(p,'all-dawn');
      }
      await click('book');
    }else if(mode===2&&id===11){
      await click('crew');
      for(let i=0;i<L.MEMBERS;i++){
        assert.ok(g.call('hire',i));await click('hire:'+i);
      }
      assert.equal((await screen('crew')).hires,2047);
      await click('back');await click('book');
    }else if(treasure){await click('home');await click('book')}
    else await click(mode?'book':'next');
  }
  await screen('book');
  console.log(treasure?'Clean garnets':'Mode '+mode, ticks,'ticks');
}

try{
  await click('mute');
  await complete(0);await complete(1);await complete(2);await complete(0,true);
  const result=await screen('book');
  assert.equal(result.years,18);
  await p.reload();await p.waitForSelector('[data-screen="title"]',{state:'attached'});
  await click('book');
  assert.match(await p.locator('#over').textContent(),/60 \/ 60 seals/);
  assert.equal(await p.locator('.case .off').count(),0);
  await shot(p,'all-seals');
  for(const n of [1,2,0]){
    await click('mode:'+n);
    assert.equal(await p.locator('.case small').count(),12);
  }
  await click('post:0');await screen('post');await shot(p,'first-postcard');
  const signatures=new Set();
  for(let i=0;i<12;i++){
    signatures.add(await p.locator('.sign').textContent());
    await p.locator('[data-turn="1"]').click();
  }
  assert.equal(signatures.size,12);
  await p.setViewportSize({width:320,height:568});
  await p.locator('[data-turn="-1"]').click();
  assert.match(await p.locator('.sign').textContent(),/Vesper/);
  await shot(p,'last-postcard');
  assert.ok(await p.locator('#over').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  assert.ok(await p.locator('[data-turn="-1"]').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
  await press(p,'Escape');await screen('book');
  assert.deepEqual(env.errors,[]);
  console.log('60 seals, 36 records, 11 hires, 12 postcards and completed epilogue survived reload.');
}catch(e){
  console.error(await state(p));
  await shot(p,'seals-error');throw e;
}finally{await env.close()}
