// Optional wall-clock playtest. Chrome owns the frame clock. Drive the game
// with keys and clicks on a fresh origin, observing progress without writes.
import {strict as assert} from 'node:assert';
import {routes} from './routes.mjs';
import {lab,state,shot} from './browser.mjs';
import {setTimeout as think} from 'node:timers/promises';
const env=await lab();
const p=await env.page({w:1360,h:816,controlled:false});
const key=k=>p.keyboard.press(k);
const click=name=>p.locator('#over [data-command="'+name+'"]').first().click();
const elapsed=()=>((performance.now()-start)/1000).toFixed(2);
const start=performance.now();
let played=0,failures=0;
const hires=new Map([[0,0],[1,1],[2,2],[4,3],[5,4],[7,5],[10,6]]);
const leg=async (type,v=0,d=0)=>p.evaluate(async ({type,v,d})=>{
  const {production:a}=await import('./play.js');
  const {g}=a;
  const timeout=performance.now()+10000;
  await new Promise((accept,reject)=>{
    function check(){
      if(a.view!=='live')return accept();
      if(performance.now()>timeout)return reject(Error('Could not finish '+type+' '+v+' at '+g.x));
      if(type==='move'&&((v-g.x)*d<=7||g.state[30]&&g.state[3]===d&&g.state[2]===0))return accept();
      if(type==='at'&&g.time>=v)return accept();
      if(type==='land'&&!g.state[10]&&g.time>v)return accept();
      requestAnimationFrame(check);
    }
    requestAnimationFrame(check);
  });
},{type,v,d});

async function run(route) {
  for(let i=0;i<route.length;i++){
    const item=route[i];
    const before=await state(p);
    if(before.screen!=='live')return before.screen;
    if(typeof item==='number'){
      const d=Math.sign(item-before.x);
      const name=d<0?'ArrowLeft':'ArrowRight';
      if(d) {
        await p.keyboard.down(name);
        await leg('move',item,d);
        await p.keyboard.up(name);
        await think(85);
      }
    }else if(item==='record'){
      await key('r');
      await think(825);
    }else if(item==='use'){
      await key('Space');
      await leg('land',before.time);
    }else if(item==='dash'){
      const name=route[i+1]<before.x?'ArrowLeft':'ArrowRight';
      await p.keyboard.down(name);
      await key('Shift');
      await p.keyboard.up(name);
    }else{
      await key('h');await leg('at',before.time+Number(item.slice(1)));
    }
  }
  return (await state(p)).screen;
}
try {
  await click('guide');await think(6500);await click('back');
  await click('start');
  for(let id=0;id<12;id++) {
    const enter=await state(p);
    assert.equal(enter.id,id);assert.equal(enter.assistance,0);
    await think(id<3?1500:2600);
    if(id===1) {
      assert.equal(await run([850]),'loss');
      await think(1900);await click('retry');failures++;
    }
    if(id===4||id===9) {
      await key('Escape');await click('guide');
      await p.locator('summary').click();await think(4400);
      await click('back');await click('resume');
    }
    const route=id===0?[325,'record',1080,'use',826,'use',861,'use',1080,'use']:routes[id];
    for(let attempt=0;attempt<4;attempt++){
      const s=await state(p);
      const resume=s.n?route.slice(route.reduce((a,k,i)=>{if(k==='record')a.push(i+1);return a},[])[s.n-1]):route;
      const view=await run(resume);
      if(view==='win')break;
      const stop=await state(p);
      console.log('Retry',id+1,stop);
      await shot(p,'retry-'+(id+1)+'-'+attempt);
      failures++;
      if(view==='loss')await click('retry');else if(view==='live')await key('t');else break;
      await think(1200+attempt*155);
    }
    const s=await state(p);
    assert.equal(s.screen,'win',JSON.stringify(s));
    assert.equal(s.completed,id+1);
    played+=s.clock;
    console.log(elapsed()+' s  heist '+(id+1)+'   active '+(s.clock/60).toFixed(2)+' s   bank '+s.years+'   crew '+s.hires);
    await think(3100);
    if(hires.has(id)){
      await click('crew');await think(2100);
      const index=hires.get(id);
      await click('hire:'+index);
      assert.ok((await state(p)).hires&(1<<index));
      await think(1100);await click('back');
    }
    await click(id===11?'ending':'next');
  }
  assert.equal((await state(p)).screen,'ending');
  console.log('Ending at '+elapsed()+' seconds elapsed, '+(played/60).toFixed(2)+' s active, '+failures+' retries.');
  await think(5000);
  await click('book');
  await shot(p,'realtime');
  assert.deepEqual(env.errors,[]);
} catch(e) {
  console.log('At failure',await state(p));
  await shot(p,'realtime-failed');
  throw e;
} finally {await env.close()}
