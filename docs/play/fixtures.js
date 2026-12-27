import * as L from './layout.js';
import {PI,TAU,sin,cos,clamp,mix,grad,ink,gold,leaf,paper,ice,red,green,bloom,rect,art,poly,line,oval,dot,arc,spark,label,diamond,fan,foot,smooth} from './ink.js';

export const links=['','#78e5f2','#feb06f','','#eb9cf8','','','','#ffffc3'];
export const roman=['','I','II','','III','','','','IV'];
const brass='#b57640',shadow='#36202a',nearBlack='#100e17',mint='#92f6cb',cream='#ffe6b3';
export function powers(bits) {return [1,2,4,8].filter(n=>bits&n)}
export const unlit=(o,s,g)=>!!((o.c&&(s[L.POWER]&o.c)===o.c)||(g.state[L.DUTY]&128&&s[L.LURE]>0));
export function available(o,s,id) {
  switch(o.kind) {
    case L.GRILLE:return o.a===1?s[L.MASK]>0:!!(s[L.LOOT]&4);
    case L.SCREEN:case L.CRANK:return !!(s[L.WALLS]&o.a);
    case L.GATE:return (s[L.POWER]&o.a)===o.a||(id===11&&(s[L.LOOT]&1));
    case L.LIFT:return (s[L.POWER]&o.b)===o.b;
    case L.PLATE:case L.MARK:return !!(s[L.POWER]&o.a);
    case L.EXIT:return !!(s[L.LOOT]&1);
    default:return true;
  }
}
export function collected(o,s) {
  return (o.kind===L.CONTRACT && s[L.LOOT]&1)||(o.kind===L.RUBY && s[L.LOOT]&2)||(o.kind===L.KEY && s[L.LOOT]&4);
}
function ivoryMask(c,color,scale=1) {
  c.save();c.scale(scale,scale);
  art(c,'M-18 -6 L-16 -11 L-4 -7 L0 -4 L4 -7 L16 -11 L18 -5 L12 5 L5 6 L0 11 L-4 6 L-12 5Z',color,'#693428',.9);
  art(c,'M-13 -4 Q-9 -5 -4 1 Q-10 3 -13 -4 M13 -4 Q9 -5 4 1 Q10 3 13 -4',nearBlack);
  diamond(c,0,1,2.35,'#973735');c.restore();
}
function key(c,col,scale=1) {
  c.save();c.scale(scale,scale);c.rotate(.74);dot(c,0,-8,6,null,col,3.3);
  line(c,col,3.1,0,-2,0,13,6,13);line(c,col,2.8,0,8,5,8);
  c.restore();
}
function parchment(c) {
  art(c,'M-9 -12 H6 Q9 -12 9 -9 L8 9 Q8 14 3 13 L-10 12 Q-13 11 -10 7 L-9 -3Z',paper,brass,1.2);
  art(c,'M-11 -8 Q-13 -13 -7 -13 H9 Q13 -13 11 -8Z','#f2cc92',brass,1);
  line(c,'#84462e',1,-6,-4,5,-4);line(c,'#84462e',1,-6,0,2,0);
  poly(c,[2,6,8,5,10,17,6,14,3,18],'#ae162c');
  dot(c,5,7,4.2,'#b71129','#ffa764',1.1);
}
function garnet(c) {
  poly(c,[-14,-2,-7,-11,7,-11,14,-2,0,13],'#f03551','#ffb997',1.6);
  poly(c,[-14,-2,0,13,-5,-2],'#8e143b');
  poly(c,[14,-2,2,10,5,-2],'#c01f3f');
  poly(c,[-7,-10,3,-10,-4,-3,-11,-3],'#fff6e3');
  poly(c,[-4,-2,4,-2,0,10],'#ff7b82');
}
function bell(c) {
  dot(c,0,-13,3,cream,brass);
  art(c,'M-16 5 Q-14 -12 0 -12 Q14 -12 16 5 L19 7 L19 10 L-19 10 L-19 7Z',grad(c,-16,0,16,0,'#9f5928',leaf,'#da8c40','#773617'),cream,1.3);
  line(c,nearBlack,1.7,-15,5,15,5);
  line(c,cream,1.7,-9,0,-6,-5);
}
function plinth(c) {
  art(c,'M-22 0 V-4 H-17 L-9 -12 L-6 -39 H-14 L-20 -46 H20 L14 -39 H6 L9 -12 L17 -4 H22 V0Z',
    grad(c,-15,0,15,0,shadow,brass,ink,brass,nearBlack),gold,1.1);
  line(c,leaf,1,-18,-43,18,-43);
  diamond(c,0,-29,4,nearBlack,brass);
}
function token(c,kind,t,small=false) {
  c.save();if(small)c.scale(.66,.66);
  if(kind===L.KEY)key(c,leaf,1.2);
  if(kind===L.CONTRACT)parchment(c);
  if(kind===L.RUBY)garnet(c);
  if(kind===L.COSTUME)ivoryMask(c,leaf);
  if(kind===L.BELL)bell(c);
  c.restore();
}
function item(c,o,s,t,near) {
  const good=o.kind===L.CONTRACT||o.kind===L.KEY;
  const ruby=o.kind===L.RUBY;
  const color=ruby?'#ff506d':good?'#ffd052':'#ffab46';
  if(o.kind!==L.COSTUME)plinth(c);
  if(collected(o,s))return;
  if(o.kind===L.COSTUME) {
    art(c,'M-18 -1 L-6 -5 L-3 -12 V-30 L-17 -40 L-11 -56 L-3 -59 L-2 -73 H2 L3 -59 L13 -55 L18 -40 L4 -30 V-8 L17 -1Z',nearBlack,brass,1.4);
    art(c,'M-5 -55 L-26 -49 L-20 -42 L-25 -8 L-10 -10 L-2 -29 L6 -10 L22 -6 L19 -46 L24 -49 L5 -55 L1 -33Z',
      grad(c,-24,-33,22,-33,'#641222','#c75227','#531627','#9b2a2e'),gold,.95);
    fan(c,0,-65,29,'#7d3732',leaf,4);
  }
  const y=o.kind===L.BELL?-56:o.kind===L.COSTUME?-70:-71+sin(t*3+o.x)*3;
  c.save();c.translate(0,y);
  bloom(c,0,0,near?60:46,color+'67');
  if(good||ruby) {
    diamond(c,0,0,26,'#2a1319ca',color,1.25);
    diamond(c,0,0,29,null,color+'77',.7);
  }
  token(c,o.kind,t);
  if(ruby||good)spark(c,14,-17,5.4+2.5*sin(t*6));
  if(o.kind===L.BELL && (o.a?!!(s[L.POWER]&o.a):s[L.LURE]>0&&s[L.LURE_X]===o.x)){
    for(let side of [-1,1]){
      c.save();c.scale(side,1);
      for(let j=0;j<3;j++)arc(c,6,0,18+j*7,-.83,.44,leaf,1.6);
      c.restore();
    }
  }
  c.restore();
  if(o.kind===L.BELL&&o.a){
    stamp(c,o.a,s[L.POWER],-105);
    const delay=(s[L.LATCHES]>>(o.a===1?0:8))&255;
    if(delay>0)arc(c,0,-105,19,-PI/2,-PI/2+TAU*Math.min(1,delay/120),links[o.a],2.5);
  }
}
function stamp(c,bits,current,y,open=false) {
  const marks=powers(bits);
  for(const [i,b] of marks.entries()) {
    const x=(i-(marks.length-1)/2)*22,color=links[b],on=open||!!(current&b);
    if(on)bloom(c,x,y,29,color+'91');
    diamond(c,x,y,15,on?color:'#17121e',on?'#fffceb':color,1.45);
    label(c,roman[b],x,y+.5,13,on?ink:color);
  }
}
function switchPad(c,o,s,t,on) {
  const color=links[o.a],mark=o.kind===L.MARK;
  const delay=(s[L.LATCHES]>>(8*Math.log2(o.a)))&255;
  if(on)bloom(c,0,-11,73,color+'71');
  const y=on?-2:-5;
  poly(c,[-43,1,-36,y-4,36,y-4,43,1],on?color:nearBlack,color,1.65);
  line(c,on?paper:color,2.5,-34,y-3,34,y-3);
  for(let n=-2;n<=2;n++)diamond(c,n*12,1,2,nearBlack);
  if(!on){
    for(const side of [-1,1]){
      line(c,color,1.7,side*40,-13,side*40,-28,side*32,-28);
      dot(c,side*40,-12,1.9,color);
    }
    const d=sin(t*3)*3;
    line(c,color,2,-6,-25+d,0,-20+d,6,-25+d);
  }
  if(mark) {
    for(const dir of [1,-1]){
      c.save();c.scale(dir,1);
      art(c,'M18 -88 Q28 -51 13 -21 L21 -26 Q33 -47 18 -88',color+'88');
      c.restore();
    }
  }
  stamp(c,o.a,s[L.POWER],-86+sin(t*2+o.x)*2);
  if(delay>0&&delay<120)arc(c,0,-86+sin(t*2+o.x)*2,19,-PI/2,-PI/2+TAU*delay/120,color,2.75);
}
function exit(c,o,s,on,t) {
  const color=on?mint:gold;
  const panel=grad(c,0,-126,0,0,'#10141b',on?'#2c6866':'#2c1b26',on?'#ffd583':'#3d2530');
  rect(c,-33,-116,66,116,panel);
  if(on) {
    bloom(c,0,-45,70,'#ffc76f5c');
    poly(c,[-13,0,-29,0,-92,-1,-12,-96],mint+'23');
    for(let i=0;i<5;i++)rect(c,-20,-7-i*6,40,2,'#ffd78b66');
  }
  for(const side of [-1,1]) {
    c.save();c.scale(side,1);
    rect(c,31,-124,8,124,shadow);rect(c,32,-124,2,124,color);
    const w=on?8:30;
    rect(c,31-w,-106,w,106,nearBlack);
    line(c,brass,1,31-w,-3,31-w,-103,29,-103,29,-2);
    if(!on){
      line(c,'#c38e53',1,7,-83,23,-98,23,-18,7,-7,7,-83);
      dot(c,6,-44,2.3,leaf);
    }
    c.restore();
  }
  poly(c,[-40,-108,-37,-121,-26,-122,-21,-130,21,-130,26,-122,37,-121,40,-108],nearBlack,color,1.35);
  label(c,'EXIT',0,-118,15,color);
  if(on){
    const x=2*sin(t*4);
    bloom(c,0,-72,41,'#a9fff495');line(c,paper,3,-13+x,-71,12+x,-71);
    line(c,paper,3,2+x,-81,13+x,-71,2+x,-61);
  }
}
function hideaway(c,hidden) {
  art(c,'M-32 0 V-108 Q0 -151 32 -108 V0Z','#180f1b','#a4623b',1.7);
  for(let dir of [1,-1]){
    c.save();c.scale(dir,1);
    art(c,hidden?'M0 -117 H33 V0 H-2 Q-10 -36 0 -117Z':'M6 -117 H33 V0 H17 Q32 -37 21 -52 Q18 -91 6 -117Z',
      grad(c,0,0,33,0,'#8f2331','#4b1021','#aa3138','#3c1120'),'#ed9764',1.05);
    line(c,brass,1,24,-51,34,-55);c.restore();
  }
  rect(c,-39,-118,78,5,gold);
  diamond(c,0,-115,15,ink,gold);
  oval(c,0,-115,8,3.8,null,cream,1.2);line(c,cream,1.6,-6,-109,6,-121);
}
function door(c,o,s,opened,t,id) {
  const f=o.kind===L.GRILLE,unlocked=available(o,s,id);
  const h=(1-opened)*127;
  const color=f?gold:links[powers(o.a)[0]];
  rect(c,-18,-148,36,14,shadow);
  rect(c,-17,-143,34,4,brass);
  if(h>1){
    c.save();c.beginPath();c.rect(-20,-133,40,h+7);c.clip();c.translate(0,h-127);
    for(let i=-1;i<=1;i++) {
      rect(c,i*10-3,-146,6,146,grad(c,i*10-3,0,i*10+3,0,shadow,brass,soot));
    }
    for(let k=-1;k<6;k++) {
      line(c,brass,2,-13,-k*25,13,-k*25-25);line(c,'#603524',2,13,-k*25,-13,-k*25-25);
    }
    rect(c,-17,-7,34,7,nearBlack);
    rect(c,-17,-7,34,1.5,color);c.restore();
  }
  if(!f)stamp(c,o.a,s[L.POWER],-125,unlocked);
  else {
    diamond(c,0,-112,21,unlocked?mint:ink,gold,1.5);
    c.save();c.translate(0,-112);if(o.a===1)ivoryMask(c,leaf,.72);else key(c,leaf,.78);c.restore();
  }
  if(!unlocked) {
    dot(c,0,-57,11,nearBlack,color,1.4);
    arc(c,0,-60,3.3,PI,TAU,color,1.7);rect(c,-5,-60,10,9,color);
  }
}
const soot='#1d141b';
function flat(c,s,on,width) {
  c.save();c.scale(Math.max(.06,width),1);
  rect(c,-42,-139,84,139,grad(c,-40,0,42,0,shadow,'#8f432b','#392234'));
  rect(c,-36,-133,72,128,grad(c,0,-128,0,-5,'#212d47','#486077','#1d192b'));
  dot(c,5,-97,21,'#ffe4af');
  for(let i=-1;i<=1;i++){
    c.save();c.translate(i*24,-5);
    art(c,'M-16 0 L-8 -22 L-13 -19 L-6 -42 L-10 -39 L1 -80 L10 -44 L6 -45 L16 -21 L10 -23 L18 0Z','#151521','#637282',.75);c.restore();
  }
  line(c,gold,1,-37,-4,-37,-134,37,-134,37,-4);
  dot(c,-34,-2,4,ink,brass);dot(c,34,-2,4,ink,brass);c.restore();
}
function wheel(c,s,on) {
  plinth(c);c.save();c.translate(0,-63);
  c.rotate(on?PI*(1-s[L.TURN]/38):0);
  dot(c,0,0,19,'#1a1218',leaf,3);
  for(let k=0;k<6;k++){c.rotate(PI/3);line(c,brass,3,0,0,0,23);dot(c,0,22,2.5,cream)}
  dot(c,0,0,6,on?mint:gold,shadow,1.5);c.restore();
}
function landing(c,o,s,t,on) {
  const up=o.f<o.a;
  const color=o.kind===L.LIFT?gold:cream;
  const y=-93;
  c.save();c.translate(0,y);
  diamond(c,0,0,16,nearBlack,color,1.15);
  c.scale(1,up?1:-1);
  line(c,color,2.2,-6,0,0,-6,6,0);line(c,color,2.2,0,-6,0,8);
  c.restore();
  if(o.kind===L.LIFT)stamp(c,o.b,s[L.POWER],-131,on);
  else {
    line(c,color,1.5,-18,0,-8,-5,8,-5,18,0);
    rect(c,-18,-2,36,2,brass);
  }
}
export function cage(c,x,y,end,progress,on) {
  c.save();c.translate(x,y);const d=end-y;
  for(let i of [-1,1]) {
    rect(c,i*43-3,d-127,6,-d+132,nearBlack);
    rect(c,i*43,d-127,1.4,-d+132,brass);
    dot(c,i*26,d-123,7,nearBlack,brass,1.4);
    line(c,ink,3,i*26,d-123,i*26,progress*d-108);
  }
  c.translate(0,progress*d);
  rect(c,-38,-113,76,113,'#160f1c88');
  for(let i=-2;i<=2;i++)line(c,'#c1825399',2,i*14,-109,i*14,-3);
  for(let j=0;j<2;j++)line(c,gold,1.4,-38,-54*j,38,-54*j-54,-38,-54*j-54,38,-54*j);
  rect(c,-41,-116,82,8,nearBlack);rect(c,-42,-110,84,1.8,brass);
  rect(c,-44,-4,88,10,nearBlack);rect(c,-44,-4,88,2.5,on?ice:gold);
  c.restore();
}
export function drawFixture(c,o,game,s,levels,t,animation) {
  const y=foot(o.f,levels),on=available(o,s,game.id);
  c.save();c.translate(o.x,y);c.lineJoin='round';
  switch(o.kind) {
    case L.PLATE:case L.MARK:switchPad(c,o,s,t,on);break;
    case L.STAIRS:case L.LIFT:landing(c,o,s,t,on);break;
    case L.GATE:case L.GRILLE:door(c,o,s,animation,t,game.id);break;
    case L.SCREEN:flat(c,s,on,1-animation);break;
    case L.EXIT:exit(c,o,s,on,t);break;
    case L.COVER:hideaway(c,s[L.HIDE]===o.k);break;
    case L.CRANK:wheel(c,s,on);break;
    case L.COSTUME:case L.KEY:case L.RUBY:case L.BELL:case L.CONTRACT:item(c,o,s,t,s[L.NEAR]===o.k);break;
  }
  c.restore();
}

export function icon(c,kind,x,y,scale=1) {
  c.save();c.translate(x,y);c.scale(scale,scale);
  token(c,kind,0);c.restore();
}
