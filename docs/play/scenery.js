import {PI,TAU,sin,cos,clamp,mix,rng,ink,gold,leaf,paper,grad,bloom,rect,art,poly,line,oval,dot,arc,spark,label,diamond,fan,foot,surface} from './ink.js';
import * as L from './layout.js';

// Three depths of scenery. The architecture and mezzanines are painted once
// per set; rain, trim curtains, flying dust and machinery live on top.
export const venues = ['opera','gallery','ball','winter','loft','vault','ball','roof','vault','loft','roof','opera','pit'];
const tones={
  opera:['#21131c','#714131','#f1a85b','#992134','#431225'],
  gallery:['#171622','#483443','#d69a70','#832032','#351123'],
  ball:['#121927','#295063','#d9bf90','#2d5468','#112433'],
  winter:['#131928','#2a435e','#96e5e8','#406473','#1b283e'],
  loft:['#231823','#6a3933','#e79452','#9b2a2f','#40121a'],
  vault:['#1c1420','#744130','#ffbe58','#6c2027','#361322'],
  roof:['#131528','#38425b','#8fbac7','#762337','#301529'],
  pit:['#141021','#4f2c59','#dabde5','#5b2456','#2b112e']
};
const brass='#b77b43', glint='#f0c47e', soot='#1a1219';
function bracket(c,x,y,side=1) {
  c.save();c.translate(x,y);c.scale(side,1);
  art(c,'M0 0 H68 L60 6 H51 Q17 7 8 43 L0 48Z',soot,brass,1);
  art(c,'M4 29 Q15 6 38 4 Q24 5 17 11 C9 16 6 9 10 8 Q14 7 13 11',null,'#d59552',1.2);
  diamond(c,5,6,2.8,glint);c.restore();
}
function pillar(c,x,y,h,w=27,light=1) {
  c.save();c.translate(x,y);c.scale(w/27,1);c.globalAlpha*=light;
  rect(c,-13,-h,26,h,grad(c,-13,0,13,0,'#251720','#68402c','#c68647','#61372d','#190f18','#71442f'));
  for(let i=-10;i<=10;i+=4) {
    rect(c,i,-h,1,h,'#271819aa');rect(c,i+1,-h,.75,h,'#f2b46696');
  }
  for(const d of [0,-h]){
    c.save();c.translate(0,d);if(d)c.scale(1,-1);
    poly(c,[-18,0,18,0,17,-7,13,-10,13,-17,-13,-17,-14,-10,-18,-7],soot,brass);
    rect(c,-18,-8,36,2,brass);rect(c,-16,-11,32,1,glint);
    c.restore();
  }
  c.restore();
}
function balcony(c,x,y,w,hue,bright=1) {
  c.save();c.translate(x,y);c.globalAlpha*=bright;
  rect(c,0,0,w,22,grad(c,0,0,0,22,'#956335','#371e22','#170f19'));
  rect(c,0,-2,w,2,glint);rect(c,0,16,w,1.5,brass);
  for(let u=21;u<w-10;u+=42){
    fan(c,u,14,12,'#432323',brass,3);
    oval(c,u,-22,15,14,'#361622',hue,2);
    rect(c,u-15,-21,30,18,grad(c,0,-23,0,-3,hue,'#2b111c'));
  }
  line(c,brass,2,0,-13,w,-13);
  c.restore();
}
function arch(c,x,y,w,h,p,mask=false) {
  c.save();c.translate(x,y);const r=w/2;
  const shape=()=>{
    c.beginPath();c.moveTo(-r,0);c.lineTo(-r,-h+r);
    c.bezierCurveTo(-r,-h-r*.12,r,-h-r*.12,r,-h+r);c.lineTo(r,0);
  };
  shape();c.fillStyle=grad(c,0,-h,0,0,p[0],p[1],p[0]);c.fill();
  c.lineWidth=6;c.strokeStyle='#291b20';c.stroke();
  c.lineWidth=2;c.strokeStyle=brass;c.stroke();
  c.save();c.scale(.895,.955);shape();c.lineWidth=1.35;c.strokeStyle='#f9c579a6';c.stroke();c.restore();
  c.save();shape();c.clip();
  bloom(c,0,-h*.22,r*1.36,p[2]+'97');
  for(let i=-5;i<=5;i++) {
    const a=i*.11;
    poly(c,[0,3,h*sin(a-.02),-h*cos(a-.02),h*sin(a+.02),-h*cos(a+.02)],'#faebac1f');
  }
  for(let i=-2;i<=2;i++)rect(c,i*r*.3-1,-h,2,h,'#321d24a1');
  line(c,brass,1,-r,-h+r,r,-h+r);
  if(mask) {
    c.translate(0,-h*.53);c.scale(.9,.9);c.globalAlpha*=.43;
    fan(c,0,-8,r*.87,'#254252','#9c8560',8);
    art(c,'M-44 -16 L-18 -11 Q0 -7 0 1 Q4 -14 45 -16 L32 7 L11 11 L0 24 L-9 11 L-30 7Z','#b6915e','#f5d192',2);
    art(c,'M-32 -6 Q-24 -9 -9 3 Q-21 7 -32 -6 M32 -6 Q24 -9 9 3 Q21 7 32 -6','#151325');
    diamond(c,0,4,3,'#551425');
  }
  c.restore();c.restore();
}
function ropes(c,x,y,h,p) {
  c.save();c.translate(x,y);
  for(const a of [-26,26]){
    line(c,'#21141c',4,a,-h,a,0);
    line(c,'#be8c5c',.85,a+1,-h,a+1,0);
    dot(c,a,-h*.61,14,'#291925','#925937',3);
    dot(c,a,-h*.61,5,brass);
    rect(c,a-9,-h*.3,18,h*.24,'#190e15');
    rect(c,a-8,-h*.3,2,h*.24,'#c9965f');
  }
  for(let n=0;n<h-66;n+=66)line(c,'#2c1a1e',5,-42,-n,42,-n-66);
  c.restore();
}
function velvet(c,x,y,w,h,p,side) {
  const base=p[4];
  c.save();c.translate(x,y);c.scale(side*w/110,h/360);
  const profile='M0 0 H110 Q85 124 31 208 Q54 303 73 355 Q31 367 0 353 Z';
  art(c,profile,base);
  c.save();c.clip(new Path2D(profile));
  for(let j=-1;j<8;j++){
    const a=j*16;
    c.beginPath();c.moveTo(a,-2);c.bezierCurveTo(a+7,96,5+a*.23,190,3+a*.25,207);
    c.bezierCurveTo(8+a*.3,258,19+a*.55,323,12+a*.69,360);
    c.lineTo(a*.7+33,362);
    c.bezierCurveTo(24+a*.55,323,8+a*.35,258,9+a*.25,205);
    c.bezierCurveTo(a*.34+12,150,a+24,68,a+18,0);
    c.fillStyle=grad(c,a,0,a*.48+8,310,p[3],p[4],p[3],p[4]);c.fill();
    c.strokeStyle='#13091570';c.lineWidth=3;c.stroke();
  }
  c.restore();
  art(c,'M110 0 Q85 124 31 208 Q54 303 73 355',null,'#e6aa57',1.75);
  art(c,'M0 205 Q21 205 39 198 L40 209 L0 219Z',brass,glint,1.5);
  art(c,'M32 208 C69 220 57 243 44 231 Q38 228 46 219 Q51 213 42 245',null,gold,2);
  poly(c,[41,240,35,267,49,267,44,240],glint);dot(c,42,240,4,brass);
  c.restore();
}
function swag(c,x,y,w,h,p) {
  c.save();c.translate(x,y);c.scale(w/200,h/100);
  art(c,'M0 -4 H200 V3 C171 119 36 117 0 3 Z',p[4],brass,4);
  for(let i=0;i<7;i++) {
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(40,108-12*i,148,124-11*i,200,0);
    c.lineTo(200,-5);c.lineTo(0,-5);
    c.fillStyle=grad(c,0,0,0,90-i*8,p[4],p[3],p[4]);c.fill();
    c.strokeStyle=i===0?glint:'#ffd6a822';c.lineWidth=1.2;c.stroke();
  }
  for(let i=1;i<25;i++){const u=i/25;const py=4*u*(1-u)*87;line(c,'#f2b75b',1.4,u*200,py,u*200,py+5)}
  c.restore();
}
function chandelier(c,x,y,r) {
  c.save();c.translate(x,y);c.scale(r,r);
  line(c,soot,6,0,-253,0,-39);line(c,glint,.9,1,-253,1,-39);
  for(let i=-3;i<=3;i++) {
    const u=i*16;
    line(c,brass,1,0,-100,u,-30);
    line(c,soot,4,u,-30,u,0,u*.5,14);
    const a=16-Math.abs(i)*4;
    poly(c,[u-6,-17,u,-25,u+6,-17,u+5,a,u,a+6,u-5,a],grad(c,0,-22,0,16,'#b66a31','#ffecae','#e48635'),soot,1.7);
    diamond(c,u,a+11,2.1,paper);
  }
  line(c,soot,4,-54,0,0,18,54,0);
  line(c,glint,1,-54,2,0,20,54,2);
  diamond(c,0,26,4,leaf);
  bloom(c,0,-6,111,'#ffb73c6b');
  c.restore();
}
function city(c,random,winter) {
  rect(c,0,0,1200,600,grad(c,0,0,0,530,'#131426','#475469','#72a1ac','#d19d78'));
  bloom(c,874,134,261,'#fff5cf70');
  dot(c,874,134,81,'#ffdfb6');
  dot(c,873,134,79,'#ffefcb');
  for(let i=0;i<125;i++)dot(c,1200*random(),420*random(),random()*1.4,'#fef2ca98');
  for(let i=0;i<16;i++){
    let x=random()*1200,y=70+random()*385;
    oval(c,x,y,40+250*random(),3+random()*12,'#39405780');
  }
  for(let depth=0;depth<3;depth++){
    let x=-22;
    const tone=['#354258','#263048','#191d30'][depth];
    while(x<1200) {
      let w=25+random()*94, y=120+random()*217+depth*75;
      if(winter){
        y-=110;
        for(let k=0;k<5;k++)poly(c,[x+w/2,y+k*24,x-w*.16,y+110+k*36,x+w*1.2,y+110+k*36],tone);
      } else {
        rect(c,x,y,w,550-y,tone);
        if(random()<.6) {
          rect(c,x+8,y-17,w-16,18,tone);
          rect(c,x+w*.44,y-43,w*.12,32,tone);
          rect(c,x+w*.49,y-74,1.5,42,tone);
        }
        for(let a=x+7;a<x+w-6;a+=10)for(let z=y+12;z<540;z+=15)if(random()<.34)rect(c,a,z,3.5,6,random()<.35?'#f9b676a3':'#89b6c447');
      }
      x+=w-4;
    }
  }
  rect(c,0,280,1200,295,grad(c,0,280,0,575,'#46617d00','#3a486699','#121224'));
}
function clockwork(c,x,y,r,p) {
  c.save();c.translate(x,y);
  const outer=grad(c,-r,-r,r,r,'#ffe6aa','#83552c','#eeaf54','#613720','#c17b34');
  dot(c,0,0,r,'#392123',outer,13);
  dot(c,0,0,r*.953,'#281723',brass,3);
  dot(c,0,0,r*.85,grad(c,0,-r,0,r,p[0],p[1],p[0]),outer,6);
  for(let i=0;i<60;i++) {
    c.save();c.rotate(i*TAU/60);
    rect(c,-(i%5?1:3),-r*.939,i%5?2:6,i%5?5:12,glint);
    if(i%5===0) {
      dot(c,0,-r*.99,3,soot,glint);
      line(c,'#cb875263',5,0,-r*.84,0,-r*.32);
      line(c,'#fec06d91',1.2,5,-r*.81,5,-r*.32);
      diamond(c,0,-r*.77,6,gold);
    }
    c.restore();
  }
  for(let i=0;i<8;i++){
    c.save();c.rotate(i*PI/4+PI/8);
    poly(c,[-10,-r*.5,11,-r*.5,12,-r*.35,-14,-r*.35],soot,brass,1.7);
    c.restore();
  }
  dot(c,0,0,r*.54,'#59302188',brass,4);
  dot(c,0,0,r*.36,soot,glint,6);
  fan(c,0,r*.11,r*.35,'#6e4221',glint,7);bloom(c,0,0,r*1.1,'#f9892744');
  c.restore();
}
function floorDeck(c,y,f,roof) {
  const light=roof?'#9eb6c5':'#ffd898';
  const mid=roof?'#49556d':'#976040';
  rect(c,0,y-5,1200,7,grad(c,0,y-5,0,y+2,mid,light));
  rect(c,0,y+2,1200,23,grad(c,0,y+2,0,y+25,'#291924','#0f0e18','#251823'));
  rect(c,0,y+3,1200,2,mid);
  rect(c,0,y+19,1200,.8,mid);
  for(let x=-12;x<1200;x+=42){
    line(c,mid,1,x,y+13,x+8,y+7,x+32,y+7,x+42,y+13,x+32,y+18,x+8,y+18,x,y+13);
    diamond(c,x+20,y+12,3,mid);
  }
  rect(c,0,y+24,1200,17,grad(c,0,y+24,0,y+41,'#0e0a13ab','#160f1700'));
  if(!f) {
    rect(c,0,y+21,1200,50,grad(c,0,y+21,0,y+60,'#23131d','#0d0c14'));
    for(let i=0;i<21;i++){
      const x=i*60;
      line(c,mid,.8,x,y+27,x+15,y+47,x+45,y+47,x+60,y+27);
      diamond(c,x+30,y+38,4,mid);
    }
  }
}
function stair(c,o,y,end) {
  c.save();c.translate(o.x,y);c.scale(Math.sign(o.c-o.x),1);
  const rise=y-end,run=Math.abs(o.c-o.x),n=15;
  poly(c,[-6,0,run,-rise,run+31,-rise,8,8],grad(c,0,0,run,-rise,'#1c1019','#563024','#160f19'),brass,1);
  for(let i=0;i<n;i++){
    const x=i*run/n,z=-i*rise/n;
    rect(c,x,z-rise/n,run/n+16,rise/n,soot);
    rect(c,x,z-rise/n,run/n+16,1.6,glint);
    if(i%2===0){
      line(c,'#241820',4,x,z-rise/n,x,z-51);
      line(c,brass,1.2,x,z-rise/n,x,z-51);
      diamond(c,x,z-35,3,brass);
    }
  }
  line(c,'#19101a',6,-4,-43,run-1,-rise-46,run+21,-rise-46);
  line(c,glint,1.7,-4,-46,run-1,-rise-49,run+21,-rise-49);
  dot(c,-3,-45,4,glint);
  line(c,'#170f1b',4,13,5,run+28,-rise);
  c.restore();
}
function organ(c,x,y,height) {
  c.save();c.translate(x,y);
  const bronze=grad(c,-7,0,7,0,'#1a101a','#6c423b','#f7c87d','#8e5143','#271727');
  for(let i=-6;i<=6;i++){
    c.save();c.translate(i*15,0);
    const h=height*(1-Math.abs(i)*.069);
    rect(c,-6.5,-h,13,h,bronze);
    oval(c,0,-h,6.5,2,'#1f101a',brass,.9);
    rect(c,-5,-h*.47,10,9,soot);
    line(c,glint,1,-5,-h*.47,5,-h*.47);
    rect(c,-7,-h+8,14,2,'#9b6a49');
    rect(c,-6,-h+13,12,1,'#ffe2af');
    c.restore();
  }
  for(const d of [-1,1]){
    c.save();c.scale(d,1);
    art(c,'M0 0Q74 -28 96 -79L109 -91 106 0Z','#2b112c',brass,2);
    fan(c,76,-8,29,'#5c294b',brass,5);c.restore();
  }
  line(c,brass,4,-118,-8,118,-8);c.restore();
}
export function backdrop(game,scale=1.5) {
  const c=surface(1200,600,scale);
  const id=game.id,v=venues[id],p=tones[v],random=rng(913+id*313);
  const levels=game.levels,sky=v==='roof'||v==='winter',vault=v==='vault';
  const big=levels===2;
  rect(c,0,0,1200,600,grad(c,0,0,0,590,p[0],p[1],p[0]));
  if(sky)city(c,random,v==='winter');
  if(!sky) {
    for(let f=levels-1;f>=0;f--){
      const y=foot(f,levels);
      const h=f===levels-1?y:foot(f,levels)-foot(f+1,levels)-22;
      rect(c,0,y-h,1200,h,grad(c,0,y-h,0,y,p[0],p[1],p[0]));
      const cols=big&&f===1?5:v==='ball'?7:8;
      for(let j=0;j<cols;j++){
        const w=1200/cols,x=(j+.5)*w;
        arch(c,x,y,w*.82,h*.9,p,v==='ball'&&j%2===1);
        if(v==='loft') ropes(c,x,y,h,p);
        if(vault) {
          for(let a=-1;a<=1;a++)for(let b=0;b<4;b++){
            rect(c,x+a*27-12,y-28-b*24,25,23,'#170f15aa');
            rect(c,x+a*27-11,y-27-b*24,23,1.3,brass);
            rect(c,x+a*27-4,y-20-b*24,8,3,brass);
          }
        }
      }
    }
    if(v==='opera'||v==='gallery'){
      const top=foot(levels-1,levels);
      c.save();c.translate(600,top);
      const r=big?319:163;
      bloom(c,0,0,r*1.3,'#ffaf5585');
      for(let i=-30;i<31;i++){
        const a=i*.045;
        poly(c,[0,0,Math.sin(a-.01)*r,-Math.cos(a-.01)*r,Math.sin(a+.01)*r,-Math.cos(a+.01)*r],'#ffc87d30');
      }
      arc(c,0,0,r*.82,PI,TAU,glint,3);
      arc(c,0,0,r*.84,PI,TAU,'#693625',6);
      arc(c,0,0,r*.855,PI,TAU,brass,1.2);c.restore();
      for(const side of [-1,1]){
        c.save();if(side===1){c.translate(1200,0);c.scale(-1,1)}
        velvet(c,246,0,big?192:108,top,p,1);
        if(big){
          for(let j=0;j<3;j++)balcony(c,0,top-44-j*86,241-j*11,p[3]);
          pillar(c,234,top,top,36);
        }
        c.restore();
      }
      if(big){
        swag(c,247,0,352,107,p);swag(c,600,0,352,107,p);
        chandelier(c,600,137,1.07);
      }
    }
    if(vault) {
      clockwork(c,id===5?544:643,269,254,p);
      for(const x of [87,1129])clockwork(c,x,280,103,p);
    }
    if(v==='ball'||v==='gallery'){
      for(const x of [300,900])chandelier(c,x,big?92:53,.68);
    }
    if(v==='pit'){
      for(const f of [0,1,2]){
        const y=foot(f,levels);
        for(let j=0;j<4;j++){
          const x=150+j*300;
          if((j+f)%2===0)organ(c,x,y,135);
          else {
            bloom(c,x,y-68,116,'#aa6fb086');
            for(let i=-4;i<=4;i++)line(c,'#6f486c',1,x-95,y-70+7*i,x+95,y-70+7*i);
            fan(c,x,y-4,103,'#63326552','#a66f5e',10);
            chandelier(c,x,y-125,.56);
          }
        }
      }
    }
  }
  if(v==='loft') {
    for(let x=60;x<=1140;x+=180) {
      line(c,'#170e17',6,x,-10,x+159,378);
      line(c,'#281619',4,x+2,388,x+160,-26);
    }
  }
  for(let f=levels-1;f>=0;f--){
    const y=foot(f,levels),h=f===levels-1?y:y-foot(f+1,levels)-23;
    if(!sky) {
      const d=big?240:300;
      for(let x=0;x<=1200;x+=d) {
        if(f===1&&big)continue;
        pillar(c,x,y,h,19,.85);
        if(f<levels-1){
          bracket(c,x,y-h,1);bracket(c,x,y-h,-1);
        }
      }
    }
    const tint=sky?'#bbd3dc':v==='ball'?'#ade7ed':'#ffbb6c';
    // Recess the ornaments into a second plane, then rake light across them.
    rect(c,0,y-h,1200,h,grad(c,0,y-h,0,y,'#0c071173','#0c071126','#21121b32'));
    for(let j=0;j<4;j++){
      const u=98+282*j+f*49;
      poly(c,[u+100,y-h,u+161,y-h,u+36,y,u-96,y],grad(c,0,y-h,0,y,'#f9d09402',tint+'15'));
    }
    // A wash of reflected footlight keeps the black thieves legible.
    rect(c,0,y-128,1200,128,grad(c,0,y-128,0,y,tint+'00',tint+'1f',tint+'2b'));
    for(let x=65;x<=1180;x+=178){
      if(sky) {
        line(c,'#100f1b',5,x,y-47,x,y,x+178,y,x+178,y-47);
        line(c,'#100f1b',2,x,y-48,x+178,y-48);
        line(c,'#9095a2',.8,x,y-49,x+178,y-49);
        for(let xx=x+14;xx<x+178;xx+=14)line(c,'#12101d',2,xx,y-47,xx,y-4);
      }else{
        let z=y-h+49;
        if(z<98&&big)continue;
        bloom(c,x,z,78,'#ffb03d54');
        line(c,'#291821',3,x,z-12,x,z+17);
        poly(c,[x-6,z-10,x+6,z-10,x+4,z+5,x,z+11,x-4,z+5],p[2],soot,1.4);
        line(c,soot,1,x-6,z-8,x+6,z-8);
        bloom(c,x,z,22,'#ffd079a0');
      }
    }
    rect(c,0,y-14,1200,14,grad(c,0,y-14,0,y,'#120e1680','#1c1016d1'));
    floorDeck(c,y,f,sky);
  }
  for(const o of game.objects)if(o.kind===L.STAIRS&&o.a>o.f)stair(c,o,foot(o.f,levels),foot(o.a,levels));
  for(const side of [0,1]){
    c.save();if(side){c.translate(1200,0);c.scale(-1,1)}
    rect(c,0,0,150,600,grad(c,0,0,150,0,'#0a0610c4','#110d1700'));
    pillar(c,12,558,575,28);
    if(v!=='roof')velvet(c,-4,-6,55,553,tones.opera,1);
    c.restore();
  }
  rect(c,0,0,1200,53,grad(c,0,0,0,53,'#0c0a12bd','#0c0a1200'));
  if(!sky&&!big&&v!=='loft'){
    for(let i=0;i<6;i++)swag(c,i*200,-10,200,47,p);
  }
  return c.canvas;
}

// Overlay curtains rise out of the player's way. Cached at native resolution.
export function curtainSurface(scale=1) {
  const c=surface(622,620,scale),p=tones.opera;
  rect(c,0,0,622,620,p[4]);
  for(let i=0;i<19;i++){
    const x=i*35-17;
    rect(c,x,0,38,620,grad(c,x,0,x+39,0,'#250d1b','#571022','#991c31','#701126','#340e1d'));
    rect(c,x+11,0,4,620,'#ef705714');
  }
  for(let i=0;i<3;i++)swag(c,i*207,-12,210,114,p);
  line(c,gold,3,613,0,613,620);line(c,glint,1,607,0,607,620);
  return c.canvas;
}
