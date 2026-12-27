import * as L from './layout.js';
import {loadGame,SAVE,GUEST_SAVE,PREFS} from './engine.js';
import {Stage} from './stage.js';
import {Morning} from './dawn.js';
import {Score} from './sound.js';
import {Controls,pads} from './input.js';
import {menu} from './views.js';
import {cases,company,number,secs,modes,motionNames,years} from './program.js';
import {portrait} from '../cameos.js';
import {directions,plot} from './guide.js';
import {icon,icons} from '../deco.js';

const $=id=>document.getElementById(id);
const set=(id,txt)=>{if($(id).textContent!==txt)$(id).textContent=txt};
const html=(id,txt)=>{if($(id).dataset.content!==txt){$(id).innerHTML=txt;$(id).dataset.content=txt}};
const clamp=(value,n=100)=>Math.max(0,Math.min(n,Math.round(value||0)));
const defaultPrefs=()=>({volume:80,music:72,effects:85,voice:true,mute:false,captions:true,
  reduce:matchMedia('(prefers-reduced-motion:reduce)').matches,low:false,contrast:false,assist:0,keepsake:false,brocade:false});
const keySpec=[
  ['left','Left','A','left'],['right','Right','D','right'],['quiet','Sneak','C','stealth'],
  ['dash','Dash','Shift','dash'],['use','Use','Space','use'],['record','Record','R','record'],
  ['edit','Edit','F','edit'],['retry','Retry','T','retry']
];

class Production {
  constructor(g) {
    this.g=g;
    this.guest=new URLSearchParams(location.search).get('house')==='ghost-light';
    this.saveKey=this.guest?GUEST_SAVE:SAVE;
    if(this.guest){
      document.title='The Ghost Light · A guest performance';
      $('game').setAttribute('aria-label','The Ghost Light');
      set('game-name','The Ghost Light');
    }
    this.view='loading';
    this.paths=[];this.mode=0;this.hasSave=false;this.storage=true;
    this.prefs=defaultPrefs();
    this.elapsed=0;this.last=0;this.acc=0;this.lastPaint=0;this.lastSave=0;
    this.stage=new Stage($('stage'));
    this.stage.redraw=()=>this.draw();
    this.score=new Score(this.prefs,(...args)=>this.say(...args));
    this.controls=new Controls(this);
    this.focus=0;this.dirty=true;this.swap=0;this.next=null;
    this.load();
    this.appearance();
    this.show('title');
    addEventListener('resize',()=>{this.measure();this.draw()});
    addEventListener('fullscreenchange',()=>{if(this.view==='settings')this.refresh('full')});
    document.addEventListener('keydown',e=>{if(e.code==='Tab')this.controls.tabbed=true});
    requestAnimationFrame(this.loop);
  }
  load() {
    try {
      const stored=JSON.parse(localStorage.getItem(PREFS)||'{}');
      for(const [k,v] of Object.entries(this.prefs)){
        if(typeof stored[k]===typeof v)this.prefs[k]=typeof v==='number'?clamp(stored[k],k==='assist'?2:100):stored[k];
      }
      const raw=localStorage.getItem(this.saveKey);
      if(raw)this.hasSave=this.g.restore(raw)&&(this.g.id===L.SCENES)===this.guest;
      if(raw&&!this.hasSave)this.message('Unreadable save. A new casebook is ready.');
    } catch { this.storage=false }
    if(!this.hasSave)this.g.begin(this.guest?L.SCENES:0,this.guest?L.GUEST:0,this.prefs.assist);
    else this.mode=this.g.state[L.MODE];
  }
  save() {
    if(!this.storage)return;
    try {
      localStorage.setItem(PREFS,JSON.stringify(this.prefs));
      if(this.hasSave)localStorage.setItem(this.saveKey,this.g.snapshot());
      this.lastSave=performance.now();
    } catch {
      this.storage=false;
      this.message('Saving is unavailable. Progress will last for this tab.');
    }
  }
  message(txt) {
    set('quiet',txt);$('quiet').hidden=false;
    clearTimeout(this.msgTimer);this.msgTimer=setTimeout(()=>$('quiet').hidden=true,3300);
  }
  say(who,txt,ms) {
    $('caption').innerHTML='<b>'+who+'</b>'+txt;
    if($('line')&&this.prefs.captions)set('line',who+' · “'+txt+'”');
    this.captionEnd=this.elapsed+ms/1000;
    $('caption').hidden=!this.prefs.captions;
  }
  toast(txt,ms=1850,member=-1) {
    const node=$('toast');
    node.classList.toggle('credited',member>=0);
    node.replaceChildren();
    if(member>=0){
      node.insertAdjacentHTML('afterbegin',portrait(member)+'<b>'+company[member][0]+'</b>');
    }
    node.append(document.createTextNode(txt));
    node.hidden=false;this.toastEnd=this.elapsed+ms/1000;
  }
  appearance() {
    document.body.classList.toggle('high',this.prefs.contrast);
    document.body.classList.toggle('reduce',this.prefs.reduce);
    this.stage.reduce=this.prefs.reduce;
    this.stage.brocade=this.prefs.keepsake&&this.prefs.brocade;
    $('perk').hidden=this.guest;
    const btn=document.querySelector('.satchel [data-command="mute"]');
    btn.innerHTML=icon(this.prefs.mute?'mute':'sound');
    btn.setAttribute('aria-label',this.prefs.mute?'Enable sound':'Mute sound');
    this.score.refresh();
  }
  refresh(cmd='') {
    const top=cmd?$('over').scrollTop:0;
    $('over').innerHTML=menu(this);
    $('over').scrollTop=top;
    this.controls.focus(cmd?'[data-command="'+cmd+'"]':undefined);
    this.measure();
    if(this.view==='ending') {
      if(!this.morning)this.sunrise=performance.now();
      this.morning=new Morning($('dawn'),this.prefs.low);
      this.morning.draw((performance.now()-this.sunrise)/1000,this.prefs.reduce);
    }
  }
  measure(){
    if(this.view==='edit'){
      const h=document.querySelector('.editor')?.offsetHeight;
      if(h)$('room').style.setProperty('--edit-h',h+'px');
    }
    this.stage.resize();this.dirty=true;
  }
  get previous() {return this.paths.at(-1)}
  open(view) {
    this.paths.push(this.view);
    this.show(view);
  }
  show(view) {
    this.controls.clear();
    this.morning=null;
    this.view=view;
    this.dirty=true;
    document.body.dataset.screen=view;
    $('game-name').hidden=view==='title';
    $('room').hidden=view==='title'||!this.hasSave||!this.stage.back||this.paths.includes('title')&&view!=='live';
    $('room').inert=view!=='live';
    $('over').scrollTop=0;
    this.acc=0;
    this.last=performance.now();
    if(view==='live'){
      this.paths=[];
      $('quiet').hidden=true;
      $('over').replaceChildren();
      document.activeElement?.blur();
      this.stage.resize();
      this.score.pause(false);
      this.hud(this.g.state);
      this.draw();
      return;
    }
    this.score.pause(['pause','edit','guide','book','post','reset','confirm','settings','crew'].includes(view));
    if(view==='title'){
      this.paths=[];
      this.score.clearLines();
      this.score.track(null);
    }
    if(view==='pause'||view==='loss'||view==='win')this.paths=[];
    if(view==='edit'){
      this.track=this.g.time>0||!this.g.count?-1:0;
      this.projection=this.g.count?this.g.projection():null;
      this.cursor=this.track===-1?this.g.time:this.g.state[L.LENGTHS+this.track];
    }
    if(view==='ending'){
      this.paths=[];this.score.clearLines();this.score.track('curtaincall');this.score.cue(12,false);
    }
    if(view==='win'&&this.guest&&!this.prefs.keepsake){
      this.prefs.keepsake=true;this.prefs.brocade=true;this.appearance();
    }
    this.save();
    this.refresh();
    if(view==='edit')this.seek(this.cursor);
  }
  back() {
    if(this.view==='title')return;
    if(this.view==='pause'){this.show('live');return}
    if(this.view==='loss'){this.restart();return}
    if(this.view==='win'||this.view==='ending'){this.show('title');return}
    if(this.view==='edit')this.projection=null;
    this.show(this.paths.pop()||'title');
  }
  adjust(key,value) {
    this.prefs[key]=clamp(value);
    const out=document.querySelector('[data-slider="'+key+'"]');
    if(out)out.textContent=value+'%';
    this.score.refresh();
    this.save();
  }
  seek(t) {
    this.cursor=t;
    $('cursor').textContent=secs(t)+' s';
    const max=+this.overSlider().max;
    for(const b of document.querySelectorAll('[data-needs]')) {
      const type=b.dataset.needs;
      b.disabled=type==='cut'?t===max&&this.g.status!==0:t===0||type==='trim'&&t===max;
    }
    this.hud(this.look());
    this.dirty=true;this.draw();
  }
  overSlider(){return $('scrubber')}
  look() {
    return this.view!=='edit'?this.g.state:this.track<0?this.g.moment(this.cursor):this.projection.moment(this.cursor);
  }
  start(id,mode=0,keep=false) {
    this.score.unlock();
    if(!keep&&!this.g.begin(id,mode,this.prefs.assist))return;
    this.hasSave=true;
    this.sessionTick=0;
    this.mode=this.g.state[L.MODE];
    $('room').hidden=false;
    this.stage.prepare(this.g,this.prefs);
    this.captionEnd=this.toastEnd=0;
    $('caption').hidden=$('toast').hidden=true;
    if(keep&&this.g.status!==L.LIVE){
      this.show(this.g.status===L.CLEAR?'win':'loss');
      this.draw();return;
    }
    this.show('live');
    this.iris=this.prefs.reduce?0:.49;
    this.score.scene(this.g.id);
    if(!keep&&this.g.state[L.DUTY]&64)this.toast('First disguise ready',2100,6);
    this.save();
  }
  restart(action='retry',...args) {
    const g=this.g;
    if(!g.call(action,...args))return false;
    this.projection=null;
    this.show('live');
    this.stage.shutters.clear();
    this.stage.events.length=0;
    this.toastEnd=this.captionEnd=0;
    this.stage.pendingJump=true;
    this.iris=this.prefs.reduce?0:.25;
    if(action==='cast'){
      this.score.play('reel',.8,2);
      this.score.cue(3);
      this.toast('Take '+(args[0]+1)+' saved · '+secs(args[1])+' s');
    }else if(action==='cut'){
      this.score.play('snap',.85);this.toast('Rewound · move to resume');
    }else {
      this.score.play('silk',.75,.75);
      this.toast(action==='retry'?'Fresh loop · shadows kept':action==='trim'?'Take trimmed':'Take removed');
    }
    this.save();return true;
  }
  command(full) {
    const [cmd,val]=full.split(':'),v=Number(val),g=this.g,s=g.state,p=this.prefs;
    if(this.view==='loading')return;
    if(cmd==='back'){this.back();return}
    if(cmd==='mute'){
      p.mute=!p.mute;this.appearance();this.save();
      if(this.view!=='live')this.refresh('mute');
      else {
        this.toast(p.mute?'Muted':'Sound on');
        if(!p.mute)this.score.track(g.id>=6?'midnight':'gilt');
      }
      return;
    }
    if(cmd==='start'){
      this.score.unlock();
      if(this.guest){this.start(L.SCENES,L.GUEST,this.hasSave&&g.status!==L.CLEAR);return}
      if(!this.hasSave)this.start(0);
      else if(g.status===L.CLEAR&&s[L.TOTAL]===L.SCENES)this.open('book');
      else if(g.status===L.CLEAR&&s[L.MODE]===0)this.start(Math.min(11,g.id+1));
      else this.start(g.id,s[L.MODE],true);
      return;
    }
    if(cmd==='home'){this.show('title');return}
    if(cmd==='pause'&&this.view==='live'){this.show('pause');return}
    if(cmd==='resume'){this.show('live');return}
    if(cmd==='next'){this.start(g.id+1,0);return}
    if(cmd==='again'){this.start(g.id,s[L.MODE]);return}
    if(cmd==='fresh'){this.open('reset');return}
    if(cmd==='post'){
      if(s[L.BADGES+v]!==31||this.guest)return;
      const turn=document.activeElement?.dataset.turn;
      this.letter=v;
      if(this.view!=='post')this.open('post');
      else {
        this.refresh();
        if(turn)this.controls.focus('[data-turn="'+turn+'"]');
      }
      return;
    }
    if(cmd==='ending'){this.show('ending');return}
    if(['guide','crew','settings','edit','book'].includes(cmd)){
      if(cmd==='book')this.mode=s[L.MODE];
      this.open(cmd);return;
    }
    if(cmd==='retry'){this.restart();return}
    if(cmd==='record'){
      if(!g.time){this.toast('Move to start your take.');return}
      if(g.count>=s[L.CAPACITY]){this.open('edit');return}
      this.restart('cast',g.count,g.time);return;
    }
    if(cmd==='track'){
      this.track=v-1;
      this.cursor=this.track<0?g.time:s[L.LENGTHS+this.track];
      this.refresh();this.seek(this.cursor);return;
    }
    if(cmd==='cast'||cmd==='replace'){this.restart('cast',cmd==='cast'?g.count:v,this.cursor);return}
    if(cmd==='cut'){
      if(this.cursor===g.time)this.show('live');else this.restart('cut',this.cursor);
      return;
    }
    if(cmd==='remove'){this.restart('remove',this.track);return}
    if(cmd==='trim'){this.restart('trim',this.track,this.cursor);return}
    if(cmd==='mode'){this.mode=v;this.refresh(full);return}
    if(cmd==='case'){
      if(g.status===L.LIVE&&this.hasSave&&(g.count||g.time)){
        if(g.id===v&&this.mode===s[L.MODE])this.start(g.id,this.mode,true);
        else {this.next=v;this.open('confirm')}
      }else this.start(v,this.mode);
      return;
    }
    if(cmd==='change'){this.start(this.next,this.mode);return}
    if(cmd==='hire'){
      const active=s[L.CREW]&(1<<v);
      if(g.call(active?'enable':'hire',v)){
        this.save();this.refresh(full);
        this.message(company[v][0]+(s[L.TOGGLES]&(1<<v)?' will rest next loop.':' joins your next loop.'));
      }
      return;
    }
    if(cmd==='full'){
      (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
        .catch(()=>this.message('Full screen unavailable.'));return;
    }
    if(cmd==='assist'||['low','captions','voice','reduce','contrast','brocade'].includes(cmd)) {
      if(cmd==='assist'){
        p.assist=(p.assist+1)%3;
        if(g.status!==L.CLEAR)g.call('assist',p.assist);
      }else p[cmd]=!p[cmd];
      if(cmd==='low'&&this.hasSave)this.stage.prepare(g,p);
      if(cmd==='captions')$('caption').hidden=!p.captions||this.elapsed>this.captionEnd;
      this.appearance();this.refresh(cmd);this.save();return;
    }
  }
  controlsBar() {
    // Pointer and keyboard share one set of buttons. Replacing a pressed
    // button on a hybrid laptop would release its pointer capture.
    const device=this.controls.device==='pad'?'pad':'keys';
    if(this.scheme===device)return;
    this.scheme=device;
    $('keys').innerHTML=keySpec.map(([cmd,name,hot,ico])=>{
      const hold=['left','right','quiet'].includes(cmd);
      const text=cmd==='left'||cmd==='right'?'<span class="sr-only">'+name+'</span>':'<span id="key-'+cmd+'">'+name+'</span>';
      return '<button class="'+cmd+'" '+(hold?'data-hold':'data-command')+'="'+cmd+
        '" aria-keyshortcuts="'+hot+'" title="'+name+' ('+(device==='pad'?pads[cmd]:hot)+')">'+icon(ico)+text+
        ' <kbd>'+(device==='pad'?pads[cmd]:hot)+'</kbd></button>';
    }).join('');
  }
  hud(s) {
    const g=this.g,meta=g.state,edit=this.view==='edit';
    this.controlsBar();
    set('case-no',this.guest?'Guest performance':modes[meta[L.MODE]]+' · '+number(g.id+1)+' / 12');
    set('case-title',cases[g.id][0]);
    const total=meta[L.LIMIT],t=s[L.T];
    set('time',secs(total-t));
    $('clock').classList.toggle('urgent',total-t<=240);
    $('sand').style.transform='scaleX('+Math.max(0,1-t/total)+')';
    html('slots',Array.from({length:meta[L.CAPACITY]},(_,i)=>'<i class="'+(i<g.count?'taken':'')+'"></i>').join(''));
    $('slots').setAttribute('aria-label',g.count+' of '+meta[L.CAPACITY]+' shadows');
    html('notches',Array.from({length:g.count},(_,i)=>'<i style="left:'+Math.min(99,meta[L.LENGTHS+i]/total*100)+'%"></i>').join(''));
    const active=meta[L.DUTY],cast=active+'-'+meta[L.BANK];
    if(this.onStage!==cast) {
      this.onStage=cast;
      const names=company.map((v,i)=>i).filter(i=>active&(1<<i));
      const faces=names.slice(0,5).map(portrait).join('');
      $('perk').innerHTML=names.length?
        '<span>'+faces+'</span>'+names.length+' on duty · '+years(meta[L.BANK]):
        icon('crew')+years(meta[L.BANK])+' free';
      $('perk').title='Your company'+(names.length?' · '+names.map(i=>company[i][0]).join(', '):'');
      $('perk').setAttribute('aria-label',$('perk').title+' · '+years(meta[L.BANK])+' free');
    }
    const status=s[L.HIDE]?'Hidden':s[L.MASK]?'Masked · '+secs(s[L.MASK])+' s':
      s[L.HEAT]?'Exposure '+Math.ceil(s[L.HEAT]/10)+'%':meta[L.ASSIST]?motionNames[meta[L.ASSIST]]:'Unseen';
    set('risk',status);
    $('risk').classList.toggle('hot',s[L.HEAT]>0);
    const taken=s[L.LOOT]&1;
    set('mission',taken?'Escape through EXIT':g.id===11?'Four simultaneous bows':this.guest?'Free Rook':'Steal the contract');
    html('inventory',icon('page',taken?'':'inactive')+icon('diamond',s[L.LOOT]&2?'':'inactive')+
      (s[L.LOOT]&4?icon('lock'):'')+(s[L.MASK]?icon('mask'):''));
    const items=[taken&&'contract',s[L.LOOT]&2&&'garnet',s[L.LOOT]&4&&'key',s[L.MASK]&&'mask'].filter(Boolean);
    const inventory=items.length?'Carrying '+items.join(', '):'Empty inventory';
    if($('inventory').getAttribute('aria-label')!==inventory)$('inventory').setAttribute('aria-label',inventory);
    const [verb,note,point]=directions(g,s,this.controls.device);
    this.focus=point;
    set('note',note);
    set('key-use',verb);
    const record=document.querySelector('#keys .record');
    record.classList.toggle('ready',!!s[L.HOLD]&&!taken);
    set('key-record',g.count===meta[L.CAPACITY]?'Recast':'Record');
    const dash=document.querySelector('#keys .dash');
    dash.disabled=meta[L.MODE]===2;
    dash.style.setProperty('--charge',Math.max(0,100*(1-s[L.REST]/(active&8?46:82)))+'%');
    if(!edit){
      $('caption').hidden=!this.prefs.captions||this.elapsed>=this.captionEnd;
      $('toast').hidden=this.elapsed>=this.toastEnd;
    }
  }
  step() {
    const g=this.g,s=g.state;
    const oldMask=s[L.MASK],before=s[L.T],oldLure=s[L.LURE];
    const [dir,input]=this.controls.input();
    const event=g.tick(dir,input);
    if(s[L.T]===before)return;
    this.score.sound(event,g);
    if(event)this.stage.event(event,s,this.elapsed);
    if(event===L.EV_BLOCK)this.toast('Still locked · check the matching symbol');
    if(event===L.EV_SAVE)this.toast('Body double! Slip away.',1900,5);
    if(event===L.EV_RELEASE)this.toast('All four bows · the last lock is open',2900);
    const auto=input&L.ACTION?-1:0;
    if(event===L.EV_PAPER)this.toast('Contract stolen',1850,auto);
    if(event===L.EV_KEY)this.toast('Vault key secured',1850,auto);
    if(event===L.EV_GEM)this.toast('Garnet secured',1850,auto);
    if(event===L.EV_FETCH)this.toast('A shadow passed the key',1850,8);
    if(event===L.EV_SEAL)this.toast('A shadow stole the contract',1850,10);
    if(event===L.EV_STONE)this.toast('A shadow passed the garnet',1850,8);
    if(event===L.EV_BELL) {
      const dark=s[L.DUTY]&128&&g.objects.some(o=>o.kind===L.SPOT);
      if(this.guest)this.toast(s[L.POWER]===3?'Both bells · gate open!':'Bell '+(s[L.POWER]===1?'I':'II')+' ringing',1400);
      else this.toast(dark?'Watch distracted · lights out':'Watch distracted',1850,dark?7:s[L.T]===72&&s[L.USE]===0?4:-1);
    }
    if(event===L.EV_MASK)this.toast('Costume on · a dash will tear it');
    if(event===L.EV_TURN)this.toast('Scenery turned');
    if(event===L.EV_DASH&&oldMask)this.toast('Disguise torn');
    if(oldLure===1&&!this.guest)this.toast('The watch is back on patrol.');
    if(g.status!==L.LIVE) {
      this.hud(s);this.draw();
      this.show(g.status===L.CLEAR?'win':'loss');
      if(g.status===L.CLEAR&&(g.id!==11||s[L.MODE]))this.score.cue(10,false);
    }
  }
  draw() {
    if(!this.hasSave||!this.stage.back||$('room').hidden)return;
    const s=this.look();
    this.stage.draw(s,this.elapsed,{preview:this.view==='edit',iris:Math.min(1,(this.iris||0)*2),focus:this.focus});
    plot($('floorplan'),this.g,s,this.stage);this.dirty=false;
  }
  loop=now=>{
    this.controls.poll(now);
    const dt=Math.min(.18,Math.max(0,(now-this.last)/1000));this.last=now;
    if(this.view==='live') {
      this.elapsed+=dt;
      if(this.iris>0)this.iris=Math.max(0,this.iris-dt);
      this.acc+=dt*60*(this.prefs.assist===1?.78:1);
      while(this.acc>=1&&this.view==='live'){
        this.acc--;this.step();
      }
      if(this.view==='live'&&now-this.lastPaint>=(this.prefs.low?31:14)){
        this.hud(this.g.state);
        this.draw();this.lastPaint=now;
      }
      if(this.g.time&&now-this.lastSave>2400)this.save();
    }else if(this.morning&&!this.prefs.reduce&&now-this.lastPaint>=(this.prefs.low?41:28)){
      this.morning.draw((now-this.sunrise)/1000,false);this.lastPaint=now;
    }else if(this.dirty){this.draw()}
    requestAnimationFrame(this.loop);
  };
}

export let production;
async function boot(){
  icons();
  const [g]=await Promise.all([loadGame(),document.fonts.load('16px Barlow'),document.fonts.load('600 40px Bodoni')]);
  production=new Production(g);
}
boot().catch(error=>{
  console.error(error);
  $('over').innerHTML='<section class="ticket"><h2>Stage door closed</h2><p>The game could not load. Use a current browser with WebAssembly and a connection to the site.</p><a class="cta" href="./">Try again</a></section>';
});
