// Run every story set using only the selected device. Touch holds arrive as
// actual emulated finger contacts. The gamepad is a polled standard mapping.
import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import * as L from '../docs/play/layout.js';
import {Theatre} from '../docs/play/engine.js';
import {perform} from './routes.mjs';
import {lab,cmd,f,shot,state,pad} from './browser.mjs';
const module=new WebAssembly.Module(readFileSync('docs/play/game.wasm'));
const env=await lab();

async function campaign(type){
  const touch=type==='touch',controller=type==='pad';
  const p=await env.page(touch?{touch:true,w:390,h:844}:controller?{w:1280,h:800,pad:true}:{w:1440,h:900});
  const input=touch?await p.context().newCDPSession(p):null;
  async function axis(d,down) {
    if(!d)return;
    if(controller) {
      await p.evaluate(([id,down])=>window.pressPad(id,down),[d<0?14:15,down]);return;
    }
    const pos=await p.locator('#keys .'+(d<0?'left':'right')).boundingBox();
    const x=pos.x+pos.width/2,y=pos.y+pos.height/2;
    if(touch)await input.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',
      touchPoints:down?[{x,y,id:0,force:.8,radiusX:6,radiusY:6}]:[]});
    else if(down){await p.mouse.move(x,y);await p.mouse.down()}else await p.mouse.up();
  }
  const button=async (name,n=1)=>{
    const id={use:0,dash:2,record:3,wait:5}[name];
    if(controller)await p.evaluate(id=>window.pressPad(id,true),id);
    else await cmd(p,name,touch);
    await f(p,n);
    if(controller)await p.evaluate(id=>window.pressPad(id,false),id);
  };
  const next=async name=>{
    if(controller){await f(p);await pad(p,0)}
    else await cmd(p,name,touch);
  };
  const expect=async(view,id,step)=>{
    const s=await state(p);
    if(s.screen!==view||s.id!==id){
      await shot(p,'problem-'+type);
      assert.fail(JSON.stringify({type,view,id,step,s}));
    }
    return s;
  };
  const g=new Theatre(module);
  await next('start');let total=0;
  for(let id=0;id<12;id++) {
    await expect('live',id);
    await f(p,32);
    assert.ok(g.begin(id));
    const inputs=perform(g);
    for(let i=0;i<inputs.length;){
      const [d,k]=inputs[i++];
      if(d==='record') {await button('record');continue}
      let n=1;
      while(i<inputs.length&&inputs[i][0]===d&&inputs[i][1]===k){n++;i++}
      if(!k) {
        await axis(d,true);await f(p,n);await axis(d,false);
      }else if(k===L.BURST){
        // A click dashes along the direction the thief currently faces.
        await button('dash');
      }else await button(k===L.ACTION?'use':'wait',n);
      if(i<inputs.length)await expect('live',id,i);
    }
    const s=await expect('win',id);
    assert.equal(s.completed,id+1);
    assert.equal(s.clock,g.state[L.BEAT]+g.time);
    if(id===11)assert.equal(s.n,3);
    total+=s.clock;
    await next(id===11?'ending':'next');
  }
  await expect('ending',11);await shot(p,'ending-'+type);
  await next('book');await expect('book',11);
  await p.context().close();
  console.log(type+' only, 12 rescues, '+total+' active ticks, ending and casebook.');
}
try{
 for(const device of process.argv.length>2?process.argv.slice(2):['mouse','touch','pad'])await campaign(device);
 assert.deepEqual(env.errors,[]);
}finally{await env.close()}
