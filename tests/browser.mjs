import {chromium} from 'playwright-core';
import {mkdirSync} from 'node:fs';
import {serve} from '../scripts/serve.mjs';

export const output='.private/inspection';
export const base='/the-last-understudy/';
export async function lab() {
  const server=await serve();
  const origin='http://127.0.0.1:'+server.address().port;
  const chrome=process.env.CHROME_PATH;
  let browser;
  try {
    browser=await chromium.launch({
      ...(chrome?{executablePath:chrome}:{channel:'chrome'}),
      headless:true,args:['--autoplay-policy=no-user-gesture-required']
    });
  } catch(e) {server.close();throw e}
  mkdirSync(output,{recursive:true});
  const errors=[];
  const page=async({w=1280,h=800,touch=false,controlled=true,storage=true,route='play/',pad=false}={})=>{
    const context=await browser.newContext({
      viewport:{width:w,height:h},hasTouch:touch,isMobile:touch,deviceScaleFactor:1,
      reducedMotion:'no-preference'
    });
    const p=await context.newPage();
    p.setDefaultTimeout(6000);
    p.on('pageerror',error=>{console.error(error);errors.push(error.message)});
    p.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+res.url())});
    if(!storage)await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Unavailable','SecurityError')}}));
    if(pad)await p.addInitScript(()=>{
      const buttons=Array.from({length:17},()=>({pressed:false,value:0,touched:false}));
      const stick={connected:true,mapping:'standard',index:0,id:'Test controller',buttons,axes:[0,0,0,0]};
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[stick]});
      window.pressPad=(id,active)=>{buttons[id].pressed=active;buttons[id].value=Number(active)};
    });
    if(controlled)await p.addInitScript(()=>{
      // Advance only the browser's presentation clock. No game calls or
      // memory writes. DOM events reach the same application loop as usual.
      const callbacks=new Map();let key=0,now=1000;
      Object.defineProperty(performance,'now',{value:()=>now});
      window.requestAnimationFrame=fn=>{callbacks.set(++key,fn);return key};
      window.cancelAnimationFrame=i=>callbacks.delete(i);
      window.framesForTest=(n=1)=>{
        for(let j=0;j<n;j++){
          const batch=[...callbacks.values()];callbacks.clear();now+=1000/60+.000001;
          for(const fn of batch)fn(now);
        }
      };
    });
    await p.goto(origin+base+route);
    if(route.startsWith('play/'))await p.waitForSelector('[data-screen="title"]',{state:'attached'});
    await p.evaluate(()=>document.fonts.ready);
    return p;
  };
  return {browser,server,page,errors,origin,close:async()=>{await browser.close();server.close()}};
}
export const state=p=>p.evaluate(async()=>{
  const {production:a}=await import('./play.js'),g=a.g,s=g.state;
  return {screen:a.view,x:Math.round(g.x),floor:s[4],heat:s[5],time:g.time,limit:s[63],n:g.count,id:g.id,
    completed:s[59],years:s[60],hires:s[61],loot:s[13],mask:s[6],ride:s[10],status:g.status,exposure:s[28],
    event:s[19],assistance:s[58],clock:s[0]+s[70],switches:s[14],record:s[114],motion:a.prefs.reduce,low:a.prefs.low,
    focus:document.activeElement?.dataset.command||document.activeElement?.id,caption:document.querySelector('#caption').textContent};
});
export const f=(p,n=1)=>p.evaluate(n=>window.framesForTest(n),n);
export async function cmd(p,name,touch=false) {
  const e=p.locator('[data-command="'+name+'"]:visible').filter({visible:true});
  const target=await p.locator('#over [data-command="'+name+'"]').count()?p.locator('#over [data-command="'+name+'"]'):e;
  if(touch)await target.last().tap({force:true});else await target.last().click({force:true});
}
export async function shot(p,file) {
  await p.screenshot({path:output+'/'+file+'.png',animations:'disabled',timeout:10000});
}
export async function press(p,k,n=1){
  await p.keyboard.down(k);await f(p,n);await p.keyboard.up(k);
}
export async function pad(p,id,n=1) {
  await p.evaluate(id=>window.pressPad(id,true),id);
  await f(p,n);await p.evaluate(id=>window.pressPad(id,false),id);await f(p);
}
