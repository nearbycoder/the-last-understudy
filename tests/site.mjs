// Inspect the public-facing paths behind the same project prefix as Pages.
import {strict as assert} from 'node:assert';
import {lab,shot,pad,base} from './browser.mjs';

const env=await lab(),url=env.origin+base;
const active=p=>p.evaluate(()=>document.activeElement.id);
async function staticFiles(){
  const types={'':'text/html','play/':'text/html','play/game.wasm':'application/wasm',
    'media/trailer-720.mp4':'video/mp4','media/shadow.mp3':'audio/mpeg','media/trailer.vtt':'text/vtt',
    'media/cover.webp':'image/webp','media/stage.webp':'image/webp'};
  for(const [file,mime] of Object.entries(types)){
    const res=await fetch(url+file,{method:'HEAD'});
    assert.equal(res.status,200,file);
    assert.equal(res.headers.get('content-type').split(';')[0],mime);
    assert.ok(+res.headers.get('content-length')>0);
  }
  const range=await fetch(url+'media/trailer-720.mp4',{headers:{Range:'bytes=0-255'}});
  assert.equal(range.status,206);
  const data=Buffer.from(await range.arrayBuffer());
  assert.equal(data.length,256);
  assert.ok(data.indexOf('moov')>0,'MP4 metadata at the front');
  console.log('Prefixed site, Wasm, cover, still, audio, captions and seekable MP4 served.');
}
async function playbill(){
  const p=await env.page({w:1440,h:900,route:'',controlled:false});
  const click=s=>p.locator(s).click(),key=k=>p.keyboard.press(k);
  const matches=async(s,rx)=>assert.match(await p.locator(s).textContent(),rx);
  const quiet=()=>p.evaluate(()=>[...document.querySelectorAll('audio,video')].every(el=>el.paused));
  assert.ok(await quiet());
  await shot(p,'bill-desktop');
  await click('#overture');
  await p.waitForFunction(()=>document.querySelector('#orchestra').currentTime>.1);
  assert.equal(await p.locator('#overture').getAttribute('aria-pressed'),'true');
  await p.locator('video').evaluate(v=>v.textTracks[0].mode='disabled');
  await click('[data-open=trailer]');
  await p.waitForFunction(()=>{
    const v=document.querySelector('video');
    return v.currentTime>.1&&v.textTracks[0].cues?.length===13;
  });
  const media=await p.evaluate(()=>{
    const v=document.querySelector('video');
    v.currentTime=25.65;
    return [v.duration,v.videoWidth,v.videoHeight,v.textTracks[0].mode,document.querySelector('#orchestra').paused];
  });
  assert.deepEqual(media,[44.4,1280,720,'showing',true]);
  await p.waitForFunction(()=>document.querySelector('video').textTracks[0].activeCues[0]?.text.includes('switch'));
  await shot(p,'bill-trailer');
  await key('Escape');await p.waitForFunction(()=>document.querySelector('video').paused);
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.open),'trailer');
  await p.locator('video').evaluate(v=>v.textTracks[0].mode='disabled');
  await click('[data-open=trailer]');
  await p.waitForFunction(()=>!document.querySelector('video').paused&&document.querySelector('video').currentTime>.1);
  assert.equal(await p.locator('video').evaluate(v=>v.textTracks[0].mode),'disabled');
  await key('Escape');
  await click('[data-plate="1"]');await key('ArrowRight');await matches('#tableau',/Slate/);
  await click('#zoom');await key('ArrowRight');
  await p.locator('#bigger').evaluate(el=>el.decode());
  await matches('#gallery-name',/4.*Glass Archive/);await shot(p,'bill-gallery');
  await click('#gallery [data-step="1"]');await matches('#gallery-name',/Stage Door/);
  await key('Escape');
  assert.equal(await active(p),'zoom');
  await click('.cast button:first-child');await matches('#sitter',/Sylvie/);
  for(let i=0;i<10;i++)await key('ArrowRight');
  await matches('#sitter',/Fenn/);await matches('#talent',/steal a contract/);
  await key('End');await matches('#sitter',/Vesper/);
  await click('[data-device=pad]');await matches('#bindings',/Left bumper/);
  await key('ArrowLeft');await matches('#bindings',/Tap Dash/);
  await key('Home');await matches('#bindings',/Shift/);
  await click('.marginalia summary');await matches('.marginalia details',/Unseen/);
  await click('[data-open=editor]');await p.locator('#editor img').evaluate(el=>el.decode());
  await click('#editor [data-close]');
  await click('#whisper');
  await p.waitForFunction(()=>document.querySelector('#cue').currentTime>.05);
  await matches('#hint',/Leave your shadow on the switch/);
  await click('#whisper');assert.ok(await quiet());await click('#thread');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.open),'cellar');
  await key('Enter');await p.waitForSelector('#cellar[open]');
  await p.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.animationName==='lift').map(a=>a.finished)));
  await shot(p,'bill-trapdoor');
  assert.ok(await p.locator('#cellar').evaluate(el=>el.scrollHeight<=el.clientHeight+1));
  const links=await p.locator('#credits a').evaluateAll(els=>els.map(a=>a.href));
  assert.ok(links.includes('https://buymeacoffee.com/nearbycoder'));
  assert.ok(links.some(a=>a.endsWith('/main/LICENSE'))&&links.some(a=>a.endsWith('/main/MEDIA.md')));
  const external=await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name)
    .filter(name=>!name.startsWith(location.origin+location.pathname)&&!name.startsWith('https://app.bloodhog.com/')));
  assert.deepEqual(external,[]);
  await click('#cellar .admit');await p.waitForSelector('body[data-screen="title"]');
  assert.equal(p.url(),url+'play/?house=ghost-light');
  await matches('#over',/Ghost Light/);
  await p.context().close();
  console.log('Playbill gallery, video and timed track, overture, cast, controls, Rook and secret entry passed.');
}
async function mobile(){
  const p=await env.page({w:390,h:844,touch:true,route:'',controlled:false});
  const tap=s=>p.locator(s).tap();
  for(const [width,height] of [[320,568],[375,667],[390,844],[430,932],[768,1024],
    [480,320],[568,320],[667,375],[812,375],[932,430],[1024,768],[1280,720],[1920,1080]]){
    await p.setViewportSize({width,height});
    const check=await p.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect();
      const off=[...document.querySelectorAll('header a,main button,main a,footer a')]
        .filter(el=>el.getClientRects().length)
        .filter(el=>el.getBoundingClientRect().left<-.5||el.getBoundingClientRect().right>innerWidth+.5)
        .map(el=>el.outerHTML.slice(0,55));
      return {off,overflow:document.documentElement.scrollWidth-innerWidth,
        play:rect('.poster .admit').bottom,watch:rect('.poster .watch').bottom};
    });
    await shot(p,'bill-'+width+'x'+height);
    assert.ok(!check.off.length&&!check.overflow&&check.play<=height&&check.watch<=height,
      JSON.stringify({width,height,check}));
  }
  await p.setViewportSize({width:390,height:844});
  await p.emulateMedia({reducedMotion:'reduce'});
  await tap('#contents');
  assert.equal(await p.evaluate(()=>document.activeElement.hash),'#heist');
  await p.keyboard.press('Escape');assert.equal(await active(p),'contents');
  await tap('#contents');await tap('#chapters [href="#controls"]');
  assert.equal(p.url(),url+'#controls');
  assert.equal(await p.locator('#contents').getAttribute('aria-expanded'),'false');
  assert.equal(await p.locator('[data-device=tap]').getAttribute('aria-pressed'),'true');
  await tap('.pull');
  assert.ok(await p.locator('.floorboards').isHidden());
  await tap('#cellar [data-close]');await tap('.poster .admit');
  await p.waitForSelector('body[data-screen="title"]');
  assert.equal(p.url(),url+'play/');
  await p.context().close();
  console.log('Thirteen sizes, direct play, mobile menu, reduce motion and touch guide passed.');
}
async function controller(){
  const p=await env.page({pad:true,route:''});
  await pad(p,13);
  assert.ok(await p.locator('.poster .admit').evaluate(el=>el===document.activeElement));
  await pad(p,14);await pad(p,0);
  assert.ok(await p.locator('#cellar').isVisible());
  // Close and press Start before the browser dispatches the deferred
  // dialog close event. Input must follow the current open attribute.
  const closed=await p.evaluate(()=>{
    window.pressPad(1,true);window.framesForTest(1);
    window.pressPad(1,false);window.framesForTest(1);
    const closed=!document.querySelector('#cellar').open;
    window.pressPad(9,true);window.framesForTest(1);
    return closed;
  });
  assert.equal(closed,true);
  await p.waitForURL(url+'play/');
  await p.waitForSelector('body[data-screen="title"]');
  assert.equal(p.url(),url+'play/');
  await p.context().close();
  console.log('Simulated gamepad opened the trapdoor, backed out and entered Play.');
}
try {
  if(process.argv.includes('pad')){
    for(let i=0;i<6;i++)await controller();
  }else{
    await staticFiles();await playbill();await mobile();await controller();
  }
  assert.deepEqual(env.errors,[]);
}finally{await env.close()}
