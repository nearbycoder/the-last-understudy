// A local accessibility pass. Axe is a development tool, absent from docs/.
import {strict as assert} from 'node:assert';
import {lab,f,cmd,press,state} from './browser.mjs';
const env=await lab(),failures=[];
async function audit(p,screen){
  if(!await p.evaluate(()=>!!window.axe))await p.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
  const issues=await p.evaluate(async()=>{
    // Contrast sampling needs the ticket to have finished fading in.
    const entrances=document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity);
    await Promise.allSettled(entrances.map(a=>a.finished));
    const result=await window.axe.run(document,{resultTypes:['violations']});
    return result.violations.map(v=>[v.id,v.nodes.map(n=>[n.target.join(' '),n.failureSummary])]);
  });
  console.log(screen,issues.length?JSON.stringify(issues):'pass');
  if(issues.length)failures.push(screen);
}
async function suite(touch){
  const size=touch?{w:390,h:844,touch}:{w:1280,h:800};
  console.log(size);
  const bill=await env.page({...size,route:'',controlled:false});
  await audit(bill,'Playbill');
  await bill.locator('.pull').click();await audit(bill,'Trapdoor');
  await bill.context().close();
  const p=await env.page(size);
  await audit(p,'Title');
  await cmd(p,'guide');await audit(p,'Guide');await cmd(p,'back');
  await cmd(p,'start');await f(p,60);await audit(p,'Stage Door');
  await cmd(p,'pause');await audit(p,'Pause');
  await cmd(p,'fresh');await audit(p,'Restart confirmation');await cmd(p,'back');
  await cmd(p,'settings');await audit(p,'Settings');
  await cmd(p,'back');await cmd(p,'resume');
  await press(p,'ArrowRight',52);await press(p,'r');
  await press(p,'ArrowRight',52);
  await cmd(p,'edit');await audit(p,'Editor');await cmd(p,'back');
  await f(p,975);await audit(p,'Timeout');
  assert.equal((await state(p)).screen,'loss');
  await cmd(p,'settings');await cmd(p,'assist');await cmd(p,'back');await cmd(p,'retry');
  const s=await state(p);
  assert.equal(s.assistance,1);assert.equal(s.limit,20*60);
  assert.equal(s.n,1);
  await cmd(p,'pause');await cmd(p,'fresh');await cmd(p,'again');
  assert.equal((await state(p)).n,0);
  await cmd(p,'pause');await cmd(p,'crew');await audit(p,'Company');await cmd(p,'back');
  await cmd(p,'book');await audit(p,'Casebook');
  await p.context().close();
  const guest=await env.page({...size,route:'play/?house=ghost-light'});
  await cmd(guest,'start');await f(guest,60);await audit(guest,'Guest performance');
  await guest.context().close();
}
try{
  await suite(false);await suite(true);
  assert.deepEqual(env.errors,[]);
  assert.deepEqual(failures,[]);
}finally{await env.close()}
