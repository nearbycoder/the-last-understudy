import {icon,icons,mark} from './deco.js';
import {cameo} from './cameos.js';
import {company,cases} from './play/program.js';

const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const music=$('#orchestra'),whisper=$('#cue'),trailer=$('video');
const overture=$('#overture');
let step=0,noticeTimer;
// Some browsers ignore the default attribute. Set it once, then leave
// subtitle selection to the viewer, including when the trailer is replayed.
trailer.addEventListener('playing',()=>{
  const tracks=Array.from(trailer.textTracks);
  if(!tracks.some(t=>t.mode==='showing')){
    const en=tracks.find(t=>t.language==='en'&&t.kind==='captions');
    if(en)en.mode='showing';
  }
},{once:true});
icons();
all('[data-mark]').forEach(el=>el.innerHTML=mark);

const plates=[
  ['door','Stage Door','Vesper runs toward the stairs while her blue understudy holds the switch on the left.',
   'Record a run to the blue switch. Let your understudy hold the gate while you climb to the contract.'],
  ['masque','Borrowed Faces','Disguised in a gold mask, Vesper approaches a watchman in the blue ballroom.',
   'Walk past the watch in a borrowed mask. Save your dash for the spotlight upstairs. A dash will tear the costume.'],
  ['slate','Slate & Rain','A shadow holds the switch below the rain while Vesper slips onto the roof.',
   'Cut the lights from below. Ring a bell to distract the guard, then turn a painted flat to open the rooftop route.'],
  ['archive','The Glass Archive','Three understudies hold switches around an enormous clock as Vesper runs for the vault key.',
   'Leave one shadow on each of three switches. When the locks lift, take the key and ride up to the vault.']
];

function showPlate(index) {
  step=(index+plates.length)%plates.length;
  const [file,name,alt,copy]=plates[step];
  for(const image of [$('#still'),$('#bigger')]){
    image.src='./media/'+file+'.webp';image.alt=alt;
  }
  for(const btn of all('[data-plate]'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.plate)===step));
  $('#tableau').textContent=name;$('#annotation').textContent=copy;
  $('#gallery-name').textContent=(step+1)+' / '+plates.length+'   ·   '+name;
  $('#gallery-copy').textContent=copy;
}
for(const b of all('[data-plate]'))b.onclick=()=>showPlate(Number(b.dataset.plate));
for(const b of all('[data-step]'))b.onclick=()=>showPlate(step+Number(b.dataset.step));

function actor(i) {
  const [,name,job]=cases[i];
  for(const [j,b] of all('.cast button').entries())b.setAttribute('aria-pressed',String(i===j));
  $('#sitter').textContent=name;
  $('#role').textContent=job;
  const member=company.find(([person])=>person===name);
  const [,title,skill]=member||['Vesper','The last bow','Only you can break the final clause. Get all four of you to bow at the same time.'];
  const heading=document.createElement('strong');
  heading.textContent=title+'. ';
  $('#talent').replaceChildren(heading,document.createTextNode(skill));
}
for(let i=0;i<12;i++){
  const b=document.createElement('button');
  b.innerHTML=cameo(i)+'<span>'+cases[i][1]+'</span>';
  b.onclick=()=>actor(i);$('.cast').append(b);
}
actor(0);

function browse(e) {
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
  const group=e.currentTarget,els=Array.from(group.querySelectorAll('button'));
  const columns=els.filter(el=>el.offsetTop===els[0].offsetTop).length;
  const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns}[e.key];
  const next=e.key==='Home'?0:e.key==='End'?els.length-1:(els.indexOf(document.activeElement)+els.length+d)%els.length;
  e.preventDefault();els[next].focus();els[next].click();
}
for(const list of all('[role="group"]'))list.addEventListener('keydown',browse);

const bindings=[
  ['Move','[A] [D] or [←] [→]','Tap a destination or hold an arrow','Left stick or D-pad'],
  ['Sneak','Hold [C]','Hold Sneak while moving','Hold left trigger'],
  ['Use / climb','[Space] or [E]','Tap a prop on your floor or tap Use','[A]'],
  ['Dash','[Shift]','Tap Dash','[X]'],
  ['Record & rewind','[R]','Tap Record','[Y]'],
  ['Edit takes','[F] then [←] [→] to scrub','Tap Edit and drag the timeline','Left bumper, then D-pad left / right'],
  ['Start the clock','[H] to wait','Tap the clock to wait','Right bumper to wait'],
  ['Retry loop','[T]','Tap Retry','[B]'],
  ['Pause / resume','[Esc] or [P]','Pause, then Resume','[Start]'],
  ['Menus','Arrows or [Tab], [Enter], [Esc]','Tap a choice or the close button','D-pad, [A] to select, [B] to go back']
];

const keyNames={key:'Keyboard',tap:'Mouse and touch',pad:'Standard gamepad'};
function setDevice(name) {
  for(const b of all('[data-device]'))b.setAttribute('aria-pressed',String(b.dataset.device===name));
  $('#bindings caption').textContent=keyNames[name]+' controls';
  const k={key:1,tap:2,pad:3}[name];
  $('#bindings tbody').innerHTML=bindings.map(row=>'<tr><th scope="row">'+row[0]+'</th><td>'+
    row[k].replace(/\[(.+?)\]/g,'<kbd>$1</kbd>')+'</td></tr>').join('');
}
for(const b of all('[data-device]'))b.onclick=()=>setDevice(b.dataset.device);
setDevice(matchMedia('(pointer:coarse)').matches?'tap':'key');

function toast(message){
  const box=$('#notice');box.textContent=message;box.hidden=false;
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>box.hidden=true,3500);
}
function stopAudio() {
  for(const a of [music,whisper])a.pause();
}
function play(a) {
  a.play().catch(e=>{if(e.name!=='AbortError')toast('Playback is unavailable. Use the transcript or try the media link.')});
}
music.volume=.55;
const musicState=()=>{
  const playing=!music.paused;
  overture.setAttribute('aria-pressed',String(playing));
  overture.title=playing?'Pause the overture':'Listen to the overture';
  $('#overture span').textContent=playing?'Pause':'Overture';
};
music.onpause=music.onplay=musicState;
overture.onclick=()=>{
  if(!music.paused){music.pause();return}
  stopAudio();play(music);
};
const cueButton=$('#whisper');
const hint=$('#hint');
const clue=hint.innerHTML;
whisper.onplay=()=>{
  cueButton.innerHTML=icon('pause')+'<span>Pause cue<small>Rook, the lookout</small></span>';
  hint.textContent='Rook — “Leave your shadow on the switch.”';
};
whisper.onpause=()=>{
  cueButton.innerHTML='<i>'+icon('sound')+'</i><span>Hear Rook<small>A backstage cue</small></span>';
  if(!whisper.ended)hint.innerHTML=clue;
};
whisper.onended=()=>setTimeout(()=>{if(whisper.paused)hint.innerHTML=clue},1600);
cueButton.onclick=()=>{
  if(!whisper.paused){whisper.pause();return}
  stopAudio();whisper.currentTime=0;play(whisper);
};
hint.addEventListener('click',e=>{
  if(!e.target.closest('a'))return;
  e.preventDefault();
  const cord=$('.pull');
  window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
  cord.focus({preventScroll:true});cord.classList.add('tug');
  setTimeout(()=>cord.classList.remove('tug'),3200);
});
function toggleMenu(on){
  $('.house').classList.toggle('menu',on);
  $('#contents').setAttribute('aria-expanded',String(on));
  if(on)$('#chapters a').focus({preventScroll:true});
}
$('#contents').onclick=()=>toggleMenu(!$('.house').classList.contains('menu'));
document.addEventListener('focusin',e=>{
  if(!e.target.closest('.house')&&$('.house').classList.contains('menu'))toggleMenu(false);
});
document.addEventListener('click',e=>{
  if(!e.target.closest('#contents'))toggleMenu(false);
  const opener=e.target.closest('[data-open]');
  if(!opener)return;
  const panel=document.getElementById(opener.dataset.open);
  if(typeof panel?.showModal!=='function')return;
  e.preventDefault();
  if(panel.id==='gallery')showPlate(step);
  stopAudio();
  panel.showModal();panel.scrollTop=0;
  if(panel.id==='trailer'){
    trailer.currentTime=0;
    play(trailer);
  }
});
for(const dialog of all('dialog')){
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
  });
  dialog.addEventListener('close',()=>{
    if(dialog.id==='trailer'&&!dialog.open)trailer.pause();
  });
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('.house').classList.contains('menu')){toggleMenu(false);$('#contents').focus()}
  if(!$('#gallery').open)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();showPlate(step+(e.key==='ArrowLeft'?-1:1));
  }
});
function quiet(){stopAudio();trailer.pause()}
window.addEventListener('pagehide',quiet);
document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()});

// Keep a controller user on the same device between playbill and game.
// Poll only while a controller is attached. A browser may require a pointer
// or keyboard gesture for media playback, even with a connected gamepad.
let prev=[],padFrame=0;
function readPad(){
  try{return Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected&&p.buttons.length>=16)}
  catch{return null}
}
function pollPad(){
  const pad=readPad();
  padFrame=0;
  if(!pad){prev=[];return}
  padFrame=requestAnimationFrame(pollPad);
  const down=Array.from(pad.buttons,b=>b.pressed);
  down[14] ||= pad.axes[0]<-.55;down[15] ||= pad.axes[0]>.55;
  down[12] ||= pad.axes[1]<-.55;down[13] ||= pad.axes[1]>.55;
  const press=down.findIndex((d,i)=>d&&!prev[i]);
  prev=down;
  if(press===-1||document.hidden||!document.hasFocus())return;
  // The close event fires later. Follow the current top layer instead.
  const dialog=$('dialog[open]'),root=dialog||document;
  const items=[...root.querySelectorAll('a[href]:not(.skip),button,summary,video')]
    .filter(el=>el.getClientRects().length&&!el.disabled);
  const selected=document.activeElement,idx=items.indexOf(selected);
  const start=$('.poster .admit');
  document.body.classList.add('pad-nav');
  if(press===1){
    if(dialog)dialog.close();
    else if($('.house').classList.contains('menu')){toggleMenu(false);$('#contents').focus()}
    else start.focus();
  }else if(press===9&&!dialog)start.click();
  else if(press===0){
    if(idx===-1)start.focus();
    else if(selected===trailer){if(trailer.paused)play(trailer);else trailer.pause()}
    else selected.click();
  }else if(press>=12&&press<=15){
    const d=press===12||press===14?-1:1;
    if(dialog?.id==='gallery'&&press>=14)showPlate(step+d);
    else if(selected===trailer&&press>=14)trailer.currentTime=Math.max(0,trailer.currentTime+5*d);
    else {
      const next=idx<0?start:items[(idx+d+items.length)%items.length];
      next.focus({preventScroll:true});
      next.scrollIntoView({block:'center',behavior:'instant'});
    }
  }
}
function connect(){if(!padFrame&&readPad())padFrame=requestAnimationFrame(pollPad)}
addEventListener('gamepadconnected',connect);
for(const event of ['pointerdown','keydown'])addEventListener(event,()=>document.body.classList.remove('pad-nav'));
connect();

// The dust catches the illustrated lamps. No ongoing canvas loop is needed.
if(!reduced.matches){
  let seed=198;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let i=0;i<58;i++){
    const p=document.createElement('i');
    const n=random()*2.25+.55;
    Object.assign(p.style,{width:n+'px',height:n+'px',left:random()*95+'%',top:random()*114+'%',
      animationDuration:8+random()*14+'s',animationDelay:-random()*27+'s'});
    $('.motes').append(p);
  }
}
