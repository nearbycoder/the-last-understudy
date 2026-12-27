import * as L from './layout.js';
import {foot,clamp} from './ink.js';
import {collected} from './fixtures.js';

const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyC:'quiet',
  ShiftLeft:'dash',ShiftRight:'dash',Space:'use',KeyE:'use',KeyR:'record',KeyT:'retry',
  KeyF:'edit',KeyH:'wait',KeyW:'up',KeyS:'down',ArrowUp:'up',ArrowDown:'down',
  Escape:'pause',KeyP:'pause',KeyM:'mute'};
const map={dash:L.BURST,use:L.ACTION,up:L.UP,down:L.DOWN,wait:L.WAIT};
const nav='button:not(:disabled),a[href],input:not(:disabled),summary';
export const pads={left:'←',right:'→',quiet:'LT',dash:'X',use:'A',record:'Y',edit:'LB',retry:'B'};

export class Controls {
  constructor(app) {
    this.app=app;
    this.held=new Set();
    this.touch=new Map();
    this.lastPad=[];
    this.device=matchMedia('(pointer:coarse)').matches?'tap':'keys';
    const over=document.querySelector('#over');
    const stage=app.stage.canvas;
    this.over=over;
    this.clear();
    addEventListener('keydown',e=>this.key(e));
    addEventListener('keyup',e=>{
      const name=keys[e.code];
      if(name)this.held.delete(name);
    });
    document.addEventListener('pointerdown',e=>{
      document.body.classList.remove('navigating');
      if(e.pointerType==='touch')this.device='tap';
      if(!app.score.suspended)app.score.unlock();
      const btn=e.target.closest('button[data-hold]');
      if(!btn||app.view!=='live')return;
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      this.touch.set(e.pointerId,btn.dataset.hold);
      if(btn.dataset.hold!=='quiet')this.nextAxis=btn.dataset.hold==='left'?-1:1;
      this.target=null;
    });
    for(const evt of ['pointerup','pointercancel','lostpointercapture'])
      document.addEventListener(evt,e=>this.touch.delete(e.pointerId));
    stage.addEventListener('pointerdown',e=>{
      if(e.button===0&&app.view==='live')this.travel(...app.stage.hit(e.clientX,e.clientY));
    });
    document.querySelector('#floorplan').addEventListener('pointerdown',e=>{
      if(app.view!=='live')return;
      const bounds=e.currentTarget.getBoundingClientRect();
      const x=(e.clientX-bounds.x)/bounds.width*1200;
      this.travel(x,foot(app.g.state[L.FLOOR],app.g.levels));
    });
    document.addEventListener('click',e=>{
      const button=e.target.closest('[data-command]');
      if(button&&!button.disabled){
        if(button.closest('#room')&&app.view!=='live')return;
        this.trigger(button.dataset.command);
      }
    });
    document.addEventListener('input',e=>{
      if(e.target.id==='scrubber')app.seek(+e.target.value);
      if(e.target.dataset.pref)app.adjust(e.target.dataset.pref,+e.target.value);
    });
    addEventListener('blur',()=>this.blur());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.blur()});
    addEventListener('pagehide',()=>app.save());
    addEventListener('gamepaddisconnected',()=>{this.padHeld={};this.lastPad=[]});
  }
  clear() {
    this.touch.clear();this.held.clear();this.padHeld={};
    this.target=null;this.pending=0;this.nextAxis=0;
    this.app.stage.target=null;
    document.querySelectorAll('[data-hold]').forEach(b=>b.classList.remove('held'));
  }
  blur(){
    this.clear();this.app.save();
    if(this.app.view==='live')this.app.show('pause');
    this.app.score.pause(true);
  }
  trigger(cmd) {
    const {g,view}=this.app;
    if(view==='live'&&cmd==='use'&&g.state[L.HOLD]&&!(g.state[L.LOOT]&1)){
      this.app.command('record');return;
    }
    if(this.app.view==='live'&&map[cmd]){
      this.pending|=map[cmd];
      if(cmd!=='dash')this.target=null;
    }else this.app.command(cmd);
  }
  key(e) {
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    const a=this.app,code=e.code;
    if(a.view==='loading')return;
    this.device='keys';
    document.body.classList.add('navigating');
    if(a.view==='live'){
      if(code==='Tab')return;
      if((code==='Space'||code==='Enter')&&document.activeElement.matches('#room button:focus-visible')&&
         this.tabbed){if(!e.repeat){e.preventDefault();document.activeElement.click()}return}
      const name=keys[code];
      if(!name)return;
      e.preventDefault();this.tabbed=false;
      if(e.repeat)return;
      a.score.unlock();
      if(['left','right','quiet'].includes(name)){
        this.held.add(name);this.target=null;
        if(name!=='quiet')this.nextAxis=name==='left'?-1:1;
      }else this.trigger(name);
      return;
    }
    const slider=document.activeElement.matches('input[type=range]');
    if(code==='Escape'||code==='KeyP'&&a.view==='pause'){
      e.preventDefault();if(!e.repeat)a.command('back');return;
    }
    if(code==='KeyM'&&!e.repeat){this.app.command('mute');return}
    if(code==='KeyT'&&(a.view==='pause'||a.view==='loss')){a.command('retry');return}
    if(slider&&(code==='ArrowLeft'||code==='ArrowRight'))return;
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code)){
      e.preventDefault();this.navigate(code.slice(5).toLowerCase());return;
    }
    if(code==='Enter'&&(!this.over.contains(document.activeElement)||slider)){
      e.preventDefault();this.select();
    }
  }
  focus(preferred) {
    let el=this.over.querySelector(preferred||'[autofocus]')||this.over.querySelector(nav);
    if(!el)return;
    // When the ticket is taller than the screen, start with an action
    // the player can see. Preserve their place when a setting changes.
    if(!preferred&&el.getBoundingClientRect().bottom>innerHeight){
      el=this.navItems().find(node=>!node.classList.contains('dismiss')&&node.getBoundingClientRect().bottom<=innerHeight)||this.navItems()[0]||el;
    }
    el.focus({preventScroll:true});
  }
  navItems() {
    return [...this.over.querySelectorAll(nav)].filter(el=>el.getClientRects().length);
  }
  navigate(dir,pad=false) {
    const items=this.navItems(),el=document.activeElement;
    if(!items.length)return;
    const horizontal=dir==='left'||dir==='right',n=(dir==='left'||dir==='up')?-1:1;
    if(el.matches('input[type=range]')&&horizontal) {
      const steps=el.id==='scrubber'?6:1;
      if(n>0)el.stepUp(steps);else el.stepDown(steps);
      el.dispatchEvent(new Event('input',{bubbles:true}));return;
    }
    if(!items.includes(el)){this.focus();return}
    // Rank candidates by perpendicular distance and then along the movement.
    const rect=node=>{const r=node.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
    const [x,y]=rect(el);
    let score=Infinity,best=null;
    for(const target of items) {
      if(target===el)continue;
      const [a,b]=rect(target),dx=a-x,dy=b-y;
      const along=(horizontal?dx:dy)*n,across=Math.abs(horizontal?dy:dx);
      if(along<5)continue;
      const w=along+across*(horizontal?3:1.3);
      if(w<score){best=target;score=w}
    }
    (best||items[(items.indexOf(el)+n+items.length)%items.length]).focus();
    document.activeElement.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  select() {
    const el=document.activeElement;
    if(el?.matches('input[type=range]'))this.navigate('down');
    else if(this.over.contains(el)&&el.matches(nav))el.click();
    else this.over.querySelector('[autofocus],.cta')?.click();
  }
  poll(now) {
    let p;
    try{p=Array.from(navigator.getGamepads?.()||[]).find(x=>x?.connected!==false&&x?.buttons?.length>=10)}
    catch{return}
    if(!p){this.padHeld={};return}
    const pressed=i=>!!p.buttons[i]?.pressed||p.buttons[i]?.value>.56;
    const down=Array.from({length:16},(_,i)=>pressed(i));
    down[14] ||= p.axes[0]<-.42; down[15] ||= p.axes[0]>.42;
    down[12] ||= p.axes[1]<-.6; down[13] ||= p.axes[1]>.6;
    const tap=i=>down[i]&&!this.lastPad[i];
    if(down.some(Boolean)){
      this.device='pad';
      document.body.classList.add('navigating');
    }
    if(this.app.view==='live'){
      this.padHeld={left:down[14],right:down[15],quiet:pressed(6)};
      if(down[14]||down[15])this.target=null;
      if(tap(9))this.trigger('pause');
      else if(tap(4))this.trigger('edit');
      else if(tap(1))this.trigger('retry');
      else if(tap(3))this.trigger('record');
      else {
        if(tap(0))this.trigger('use');
        if(tap(2)||tap(7))this.trigger('dash');
        if(tap(12))this.trigger('up');
        if(tap(13))this.trigger('down');
        if(tap(5))this.trigger('wait');
      }
    }else if(this.app.view!=='loading'){
      if(tap(0)||tap(9)&&this.app.view==='title')this.select();
      else if(tap(1)||tap(9))this.app.command('back');
      else for(const [j,dir] of ['up','down','left','right'].entries()){
        const i=12+j;
        if(tap(i)||down[i]&&now>this.repeatAt){
          this.navigate(dir,true);this.repeatAt=now+(tap(i)?350:130);break;
        }
      }
    }
    this.lastPad=down;
  }
  travel(x,y) {
    const {g}=this.app,s=g.state;
    const landing=s[L.TRAVEL]?s[L.DEST]:s[L.FLOOR];
    let best=64,choice;
    for(const o of g.objects) {
      if(o.f!==landing||[L.WATCH,L.SPOT,L.GATE,L.GRILLE,L.SCREEN].includes(o.kind)||collected(o,s))continue;
      const y0=foot(o.f,g.levels);
      if(Math.abs(x-o.x)<best && y>=y0-153&&y<y0+26){choice=o;best=Math.abs(x-o.x)}
    }
    this.target={x:clamp(choice?.x??x,L.LEFT,L.RIGHT),use:choice&&choice.kind!==L.PLATE};
    if(s[L.HIDE])this.pending|=L.ACTION;
  }
  input() {
    const {g,stage}=this.app;
    const down=name=>this.held.has(name)||this.padHeld[name]||[...this.touch.values()].includes(name);
    const quiet=down('quiet');
    let axis=Number(!!down('right'))-Number(!!down('left'))||this.nextAxis;
    let action=this.pending|(quiet?L.WALK:0);
    this.pending=0;this.nextAxis=0;
    if(axis)this.target=null;
    if(this.target&&g.state[L.TRAVEL]===0){
      const dist=this.target.x-g.x;
      if(Math.abs(dist)<=10){
        if(this.target.use)action|=L.ACTION;
        this.target=null;
      }else if(g.state[L.BLOCK]&&Math.sign(dist)===g.state[L.FACE]&&!g.state[L.VX]){
        this.target=null;
      }else axis=Math.sign(dist);
    }
    stage.target=this.target?.x??null;
    return [axis,action];
  }
}
