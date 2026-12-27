// Reproduce the rushes from a fresh game using real keyboard and mouse
// controls. No state writes or debug commands. Frames go outside docs.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {Theatre} from '../docs/play/engine.js';
import * as L from '../docs/play/layout.js';
import {routes,perform} from '../tests/routes.mjs';
import {lab,cmd,state,f,press} from '../tests/browser.mjs';
const env=await lab();
const out='.private/shoot';
const module=new WebAssembly.Module(readFileSync('docs/play/game.wasm'));
mkdirSync(out,{recursive:true});
const seq=i=>String(i).padStart(4,'0');
const photo=(p,name)=>p.screenshot({type:'jpeg',quality:96,path:out+'/'+name+'.jpg',animations:'disabled'});
const shots={
 '0-1':[0,286], '1-0':[-86,469], '2-1':[18,244], '3-0':[40,464],
 '4-1':[166,376],'5-0':[-118,94],'5-2':[0,508], '6-2':[322,718],
 '7-1':[34,586],'8-3':[0,580],'9-3':[392,592],'10-0':[0,236],
 '10-2':[532,808],'11-3':[0,614]
};
const stills={
 '0-1':{198:'stage-door'},'1-0':{86:'bell'},'2-1':{128:'mask'},
 '3-0':{330:'winter'},'4-1':{282:'lift'},'5-2':{184:'vault',424:'dash'},
 '6-2':{465:'ballroom'},'7-1':{490:'roof'},'8-3':{198:'archive',402:'archive-dash'},
 '9-3':{474:'loft'},'10-2':{702:'black-box'},'11-3':{216:'trio',482:'bow'}
};

async function material(){
  const p=await env.page({w:2048,h:1230}),g=new Theatre(module);
  await cmd(p,'mute');await cmd(p,'start');await f(p,2);
  const h=await p.evaluate(()=>innerHeight-document.querySelector('#stage').clientHeight);
  await p.setViewportSize({width:2048,height:h+1000});
  await p.waitForFunction(()=>{
    const stage=document.querySelector('#stage');
    return stage.clientHeight===stage.height&&Math.abs(stage.width-2*stage.height)<2;
  },null,{polling:30});
  await f(p,33);
  async function advance(ticks,id) {
    const data=await p.evaluate(([n,shoot])=>{
      window.framesForTest(n);
      if(shoot)return document.querySelector('#stage').toDataURL('image/jpeg',.965).split(',')[1];
    },[ticks,!!id]);
    if(data)writeFileSync(out+'/'+id+'.jpg',Buffer.from(data,'base64'));
  }
  const filter=process.argv.slice(2).filter(x=>x!=='full');
  const timeline=[];
  for(let id=0;id<12;id++){
    const route=routes[id].slice();
    if(id===0)route.splice(2,0,'w68');
    if(id===11)route.splice(route.length-2,0,'w62');
    assert.ok(g.begin(id));
    const takes=[[]];
    const all=perform(g,route,{after:(a,d,k,e)=>{if(e)timeline.push([id,a.count,a.time,e,Math.round(a.x)])}});
    for(const [d,k] of all){
      if(d==='record')takes.push([]);else takes.at(-1).push([d,k]);
    }
    for(const [take,inputs] of takes.entries()){
      const key=id+'-'+take;
      const selected=(!filter.length||filter.includes(key))&&shots[key];
      const [first,last]=selected||[1,0];
      const snaps=selected&&stills[key]||{};
      const filename=t=>key+'_'+seq(t+200);
      if(first<0){
        // Input is at rest. The watch waits until the first movement.
        for(let t=first;t<0;t+=2)await advance(2,filename(t));
      }else if(id||take)await f(p,32);
      if(selected&&first<=0)await advance(1,filename(0));
      const size=await p.locator('#stage').evaluate(c=>[c.width,c.height]);
      if(Math.abs(size[0]-size[1]*2)>1)throw Error(key+' expected native 2:1 stage, got '+size.join('x'));
      let dir=0,n=0;
      const steer=async d=>{
        if(dir===d)return;
        if(dir)await p.keyboard.up(dir<0?'ArrowLeft':'ArrowRight');
        if(d)await p.keyboard.down(d<0?'ArrowLeft':'ArrowRight');
        dir=d;
      };
      while(n<inputs.length){
        const [d,k]=inputs[n];
        await steer(d);
        if(k&&!(k===L.WAIT&&inputs[n-1]?.[1]===L.WAIT))
          await p.keyboard.press(k===L.ACTION?'Space':k===L.BURST?'Shift':'h');
        const start=n;
        const shoot=at=>selected&&at%2===0&&at>=first&&at<=last;
        n++;
        while(n<inputs.length&&inputs[n][0]===d&&inputs[n][1]===k&&!shoot(n)&&!snaps[n])n++;
        await advance(n-start,shoot(n)?filename(n):null);
        if(snaps[n])await photo(p,snaps[n]+'-game');
      }
      await steer(0);
      const s=await state(p);
      assert.equal(s.id,id);
      assert.equal(s.time,inputs.length,JSON.stringify(s));
      if(selected)console.log('Captured',key,first,last,size.join('x'));
      if(take!==takes.length-1)await press(p,'r');
    }
    assert.equal((await state(p)).screen,'win');
    if(!filter.length&&id===0)await photo(p,'freed');
    await press(p,'Enter');
  }
  assert.equal((await state(p)).screen,'ending');
  writeFileSync(out+'/timeline.json',JSON.stringify(timeline));
  await p.context().close();
}
async function cuttingRoom(){
  const p=await env.page({w:1280,h:720});
  await cmd(p,'mute');await cmd(p,'start');await f(p,64);
  let n=0;
  const grab=async()=>{await f(p,2);await photo(p,'cut_'+seq(n++))};
  await p.keyboard.down('ArrowRight');
  for(let i=0;i<60;i++)await grab();
  await p.keyboard.up('ArrowRight');
  await p.keyboard.press('f');
  const scrub=p.locator('#scrubber');
  const {x,y,width,height}=await scrub.boundingBox();
  for(let i=0;i<8;i++)await grab();
  await p.mouse.move(x+width-7,y+height/2);await p.mouse.down();
  for(let i=1;i<=34;i++) {
    const u=(1-Math.cos(i/34*Math.PI))*.5;
    await p.mouse.move(x+7+(width-14)*(1-.565*u),y+height/2);
    await grab();
  }
  await p.mouse.up();
  const at=Number(await scrub.inputValue());
  assert.ok(at>=49&&at<58);
  await p.locator('[data-command="cast"]').hover({force:true});
  for(let i=0;i<9;i++)await grab();
  await cmd(p,'cast');
  for(let i=0;i<14;i++)await grab();
  await p.keyboard.press('h');await f(p,70);
  assert.equal((await state(p)).switches,1);
  console.log('Editor recorded',n,'frames. Cut at tick',at);
  await p.context().close();
}
try{
  if(process.argv.length===2||process.argv.includes('edit'))await cuttingRoom();
  if(process.argv[2]!=='edit')await material();
  assert.deepEqual(env.errors,[]);
} finally {await env.close()}
