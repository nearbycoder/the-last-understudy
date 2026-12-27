import * as L from './layout.js';
import {cases,secs} from './program.js';
import {powers,roman,links,available,collected,unlit} from './fixtures.js';
import {rect,line,diamond,dot,foot,ice,gold,leaf,red,green} from './ink.js';

const signal=bits=>powers(bits).map(x=>roman[x]).join(' + ');
const names={
  [L.PLATE]:'Switch',[L.STAIRS]:'Stairs',[L.GATE]:'Locked',[L.CONTRACT]:'Steal',
  [L.EXIT]:'Escape',[L.COVER]:'Hide',[L.COSTUME]:'Disguise',[L.BELL]:'Ring',
  [L.SCREEN]:'Locked',[L.RUBY]:'Pocket',[L.KEY]:'Take key',[L.MARK]:'Bow',
  [L.LIFT]:'Lift',[L.CRANK]:'Rotate',[L.GRILLE]:'Locked'
};
export function directions(g,s,device) {
  const o=g.object(s[L.NEAR]),n=g.count;
  const stairs=o?.kind===L.STAIRS||o?.kind===L.LIFT;
  const verb=stairs?(o.a>o.f?'Go up':'Go down'):names[o?.kind]||'Use';
  const use=device==='pad'?'A':device==='tap'?verb:'Space';
  const rec=device==='pad'?'Y':device==='tap'?'Record':'R';
  const dash=device==='pad'?'X':device==='tap'?'Dash':'Shift';
  const find=type=>g.objects.find(o=>o.kind===type)?.k||0;
  const taken=s[L.LOOT]&1;
  const out=[verb,cases[g.id][3],0];
  const say=(hint,focus=0,verb='Use')=>[verb,hint,focus];
  if(s[L.HIDE])return say('Hidden. Wait for a clear path, then move to slip out.',0,'Leave');
  if(s[L.TRAVEL])return say(g.object(s[L.RIDE])?.kind===L.LIFT?'Riding the lift…':'Taking the stairs…',0,'Moving');
  if(s[L.BOW]&&!taken)return n>=g.state[L.CAPACITY]?
    say('Stay in the bow until all four marks light up.',0,'Recast'):
    say('Keep this bow. Press '+rec+' to leave a shadow here.',0,'Cast');
  if(s[L.HOLD]&&g.id!==11&&!taken&&n<g.state[L.CAPACITY])return say('Switch '+signal(s[L.HOLD])+' is down. Press '+rec+' to leave a shadow here.',0,'Cast');
  if(s[L.DANGER]&&!s[L.ASSIST])return say('Exposed! Dash through with '+dash+' or get into cover.',0,out[0]);
  if(g.id===L.SCENES&&!taken){
    if(s[L.FLOOR]===0&&(!o||o.kind===L.BELL)){
      if(o?.kind===L.BELL)return s[L.POWER]&o.a?
        say('Bell '+signal(o.a)+' is ringing. Record with '+rec+'.',0,'Ring'):
        say('Ring bell '+signal(o.a)+' with '+use+', then record.',0,'Ring');
      if(n>=2)return say('Climb now. Cross the gate when the bells overlap.',find(L.STAIRS));
      const bells=g.objects.filter(v=>v.kind===L.BELL);
      const first=n?g.ghost(0,g.state[L.LENGTHS])[0]/60:1200;
      return say(n?'Mirror the first run. Ring the other bell and record.':'Run to a bell. Ring it and record a take.',bells[first<600?1:0].k);
    }
    if(o?.kind===L.GATE)return say('The gate opens while both bells ring. Time your shadows together.',0,'Locked');
    if(!o&&s[L.FLOOR]===1)return s[L.X]/60<780?
      say(s[L.POWER]===3?'Through the open gate!':'Be ready at the gate when the bells overlap.'):
      say('Wear the mask and take the lift.',find(s[L.MASK]?L.LIFT:L.COSTUME));
    if(!o&&s[L.FLOOR]===2)return say('Walk left through the light in costume. Take Rook’s contract.',find(L.CONTRACT));
  }
  if(o) {
    const name=out[0];
    switch(o.kind){
      case L.CONTRACT:return say('Press '+use+' to steal the sealed contract.',0,name);
      case L.RUBY:return say('Optional garnet · '+use+' to pocket it for '+(g.id===L.SCENES?'a seal.':'an extra year.'),0,name);
      case L.KEY:return say('Take the vault key with '+use+'.',0,name);
      case L.COSTUME:return say('Press '+use+' for a disguise. Dashing tears it off.',0,name);
      case L.COVER:return say('Press '+use+' to hide behind the curtain.',0,name);
      case L.BELL:return say('Press '+use+' to draw this floor’s watchman to the bell.',0,name);
      case L.CRANK:return say('Rotate the scenery with '+use+' to open a path.',0,name);
      case L.SCREEN:return say('The painted flat blocks the way. Turn its brass wheel.',find(L.CRANK),name);
      case L.GRILLE:return say(o.a===1?'A gold costume opens this grille.':'Find the brass key to open this grille.',find(o.a===1?L.COSTUME:L.KEY),name);
      case L.PLATE:return taken?say('Reach the exit.',find(L.EXIT)):say('Switch '+signal(o.a)+' · edit a take to replace an existing shadow.',0,'Recast');
      case L.MARK:if(!taken)return say('Press '+use+' to bow on mark '+signal(o.a)+'.',0,name);break;
      case L.GATE:return say('Needs '+signal(o.a&~s[L.POWER])+'. Record a shadow on each matching '+(g.id===11?'bow mark.':'switch.'),0,name);
      case L.LIFT:if(!available(o,s,g.id))return say('Lift power · waiting for switch '+signal(o.b&~s[L.POWER])+'.',0,'Wait');
      // Both a powered lift and stairs use the landing's direction.
      case L.STAIRS:return say('Press '+use+' to go '+(o.a>o.f?'up':'down')+(o.kind===L.STAIRS?' the stairs.':' in the lift.'),0,o.a>o.f?'Go up':'Go down');
      case L.EXIT:return taken?say('Press '+use+' to leave with the contract.',0,name):say(g.id===11?'Four bows must overlap before you can escape.':'Steal the sealed contract before leaving.',find(L.CONTRACT),'Locked');
    }
  }
  if(g.id===0){
    const reverse=g.state[L.MODE]===1;
    if(!n)return say('Move '+(reverse?'left':'right')+' to switch I. '+(device==='pad'?'Use the left stick.':device==='tap'?'Tap the blue diamond.':'Hold '+(reverse?'← or A':'→ or D')+', or tap the blue diamond.'),find(L.PLATE));
    if(s[L.FLOOR]===0)return say('Your shadow repeats the take. Go through the gate and climb the stairs.',find(L.STAIRS));
    if(!taken)return say('Take the contract from the gold lectern.',find(L.CONTRACT));
  }
  if(taken)return say('Contract in hand. Reach the exit.',find(L.EXIT));
  if(s[L.MASK])return say('Disguised for '+secs(s[L.MASK])+' s. Walk past the watch. Dashing breaks the disguise.');
  if(g.id===1){
    if(s[L.LURE]>0)return say('The watchman is distracted. Get past him before he looks back.',find(L.CONTRACT));
    return say('Ring the service bell to distract the watchman.',find(L.BELL));
  }
  if(g.id===11)return say('Record three bows, then bow on IV. '+n+' of 3 shadows cast.');
  if(s[L.T]===0)return say(cases[g.id][3]);
  if(s[L.ACTIVE]&&g.id>=4&&n>0&&s[L.POWER])return say('Live circuits · '+signal(s[L.POWER])+'   /   '+n+' of '+g.state[L.CAPACITY]+' shadows');
  return out;
}
export function plot(canvas,g,s,stage) {
  if(!canvas.clientWidth)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const d=Math.min(2,devicePixelRatio||1);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  }
  const c=canvas.getContext('2d');
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
  const sx=w/1200,fy=f=>h-8-f*(h-16)/(g.levels-1);
  rect(c,stage.cam*sx,0,stage.width*sx,h,'#ffedc81a');
  for(let f=0;f<g.levels;f++)line(c,'#857277',1,9,fy(f),w-9,fy(f));
  for(const o of g.objects) {
    const x=o.x*sx,y=fy(o.f);
    switch(o.kind){
      case L.WATCH:dot(c,s[L.GUARDS+o.id*L.GSIZE]/60*sx,y,3,red);break;
      case L.STAIRS:case L.LIFT:line(c,gold,1,x,y,o.c*sx,fy(o.a));break;
      case L.EXIT:rect(c,x-3,y-5,6,9,green);break;
      case L.CONTRACT:case L.KEY:case L.RUBY:if(!collected(o,s))diamond(c,x,y,4,o.kind===L.RUBY?'#f9899a':leaf);break;
      case L.PLATE:case L.MARK:diamond(c,x,y,4,available(o,s,g.id)?links[o.a]:'#1c131c',links[o.a],1.3);break;
      case L.COSTUME:case L.CRANK:case L.BELL:dot(c,x,y,2.7,gold);break;
      case L.GATE:case L.GRILLE:case L.SCREEN:if(!available(o,s,g.id))rect(c,x-1,y-6,2,12,red);break;
      case L.SPOT:if(!unlit(o,s,g))rect(c,(g.spot(o,s[L.T])-84)*sx,y-2,168*sx,4,'#ffc5768f');break;
    }
  }
  for(let i=0;i<g.count;i++) {
    const m=g.ghost(i,s[L.T]);dot(c,m[0]/60*sx,fy(m[1]),3.4,ice);
  }
  dot(c,s[L.X]/60*sx,fy(s[L.FLOOR]),4.8,'#ff464c','#fff5c3',1.5);
}
