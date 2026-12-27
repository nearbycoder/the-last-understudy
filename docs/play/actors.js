import {PI,TAU,sin,cos,abs,clamp,mix,grad,bloom,art,poly,line,oval,dot,arc,spark} from './ink.js';

// Two-link IK. Feet trace planted intervals in world space. The far arm
// swings opposite its leg; a separate upper-body transform carries the mask,
// bun, cape and key chain through lunges, crouches and the four-way bow.
function joint(x,y,u,v,a,b,side) {
  const dx=u-x,dy=v-y,len=Math.max(.01,Math.hypot(dx,dy));
  const d=clamp(len,Math.abs(a-b)+.01,a+b-.01);
  const mid=(a*a-b*b+d*d)/(2*d);
  const h=Math.sqrt(Math.max(0,a*a-mid*mid))*side;
  return [x+(dx*mid+dy*h)/len,y+(dy*mid-dx*h)/len];
}
function limb(c,x,y,u,v,r,s,color,shine) {
  const length=Math.max(1,Math.hypot(v-y,u-x));
  const nx=(v-y)/length,ny=(u-x)/length;
  const pts=[x-r*nx,y+r*ny,u-s*nx,v+s*ny,u+s*nx,v-s*ny,x+r*nx,y-r*ny];
  poly(c,pts,color);
  dot(c,x,y,r,color);dot(c,u,v,s,color);
  if(shine)line(c,shine,.95,x+r*nx,y-r*ny,u+s*nx,v-s*ny);
}
function leg(c,hx,hy,x,y,angle,dark,edge,far,watch=false) {
  const [kx,ky]=joint(hx,hy,x,y,20.8,20.5,1);
  limb(c,hx,hy,kx,ky,watch?6.5:5.8,3.75,dark,edge);
  limb(c,kx,ky,x,y,3.7,2.3,dark,edge);
  c.save();c.translate(x,y);c.rotate(angle);
  art(c,'M-3 -4 L3 -4 L3 0 Q6 1 9 2 L10 4 L-3.2 4Z',dark,edge,.65);
  if(!far)line(c,edge,.8,-2.5,-7,2,-7.8);
  c.restore();
}
function arm(c,x,y,u,v,coat,glove,edge,watch=false) {
  const [ex,ey]=joint(x,y,u,v,watch?15:14,14.5,-1);
  limb(c,x,y,ex,ey,watch?5.9:4.5,3.45,coat,edge);
  limb(c,ex,ey,u,v,3.2,2.35,glove,edge);
  dot(c,u,v,2.65,glove);
  line(c,edge,.7,ex-2,ey,ex+2,ey+1);
}
function step(phase,run,stride,stair,slow) {
  const t=(phase%1+1)%1;
  const lift=t>.44?Math.sin(PI*(t-.44)/.56):0;
  const x=t<.44?mix(.92,-1,t/.44):-1+1.92*(.5-.5*cos(PI*(t-.44)/.56));
  return [run*stride*x,-4-run*lift*(slow?6:12)-stair*lift*4,run*lift*(t<.71?.82:-.25)];
}
function pennant(c,t,run,high,streak,bright,shade,brocade) {
  const n=12;
  const len=31+run*26+streak*22;
  for(let j=1;j>=0;j--) {
    const outer=[],inner=[];
    for(let i=0;i<=n;i++) {
      const q=i/n, x= -len*q*(j?.82:1)-4;
      const y=(sin(t*6.2-i*.63+j)*4.2+sin(t*3+i*.4)*2.4)*q
        +(1-run)*q*q*25-(high+(j?4:13))*q+(j?3:0)+q*10*streak;
      const w=(2.5+1.5*sin(q*PI))*(1-.85*q*q*q);
      outer.push(x,y-w);inner.unshift(x,y+w);
    }
    poly(c,outer.concat(inner),j?shade:bright);
    if(!j)line(c,'#ffe0ac99',.72,...outer);
    if(brocade&&!j)for(const i of [6,9])spark(c,outer[i*2],outer[i*2+1]+2,2.65,'#fff2c3');
  }
}

// The borrowed opera mantle hangs from the shoulders. The weighted hem
// follows each stride with less lift than the light scarf above it.
function mantle(c,t,run,lean,echo) {
  const outer=[],inner=[];
  for(let i=0;i<=12;i++){
    const q=i/12,r=q*q;
    const wind=run*(q*26+12*r)+sin(t*5.6-4*q)*4*r;
    const x=-6-lean*15*q-wind;
    const y=q*(51-15*run)+Math.cos(t*6+q*3)*2*r;
    outer.push(x-8*q,y);inner.unshift(x+9*q+4,y+3*cos(3*q));
  }
  const dark=echo?'#184362':'#72152b';
  const edge=echo?'#a9e7ff':'#ffe198';
  poly(c,outer.concat(inner),grad(c,-10,0,-20,46,echo?'#59abc5':'#ce6a2a',dark),edge,1);
  line(c,edge,.8,outer[2]+1,outer[3],...outer.slice(4).map((v,i)=>v+(i%2===0?2.5:0)));
  line(c,edge,1.85,...outer.slice(-2),...inner.slice(0,2));
  spark(c,inner[2]-6,inner[3]-5,3.2,edge);
}
function face(c,echo,mask,bow,t) {
  const dark=echo?'#215571':'#120d15';
  c.save();
  c.rotate(-.045+sin(t*2)*.018+bow*.24);
  oval(c,-7,-8,5.2,5.1,dark,echo?'#9fe6ff':'#e5996199',.75);
  art(c,'M-8 1 Q-13 -6 -6 -11 C1 -16 9 -12 10 -7 L8 -1 L5 5 L-3 5 Z',dark,echo?'#c4f6ff':'#ffcf82',.95);
  art(c,'M-9 -4 Q-7 -8 0 -9 M-9 -2 Q-4 -5 -1 -8 M-10 -9 C-14 -7 -14 -4 -12 -2',null,echo?'#9addfc':'#63423b',.65);
  art(c,'M1 -7 C4 -10 7 -10 9 -8 L12 -4 L11 -1 L12 1 L6 8 L2 7 L0 4 L2 1 L-1 -4 Z',
    mask?'#ffc14b':echo?'#c8f6ff':'#fff0d3',echo?'#ffffff':'#ffdeb1',1);
  art(c,'M4 -3 L10 -5 L8 -2 L5 -1 Z',dark);
  art(c,'M11 0 L7 2 L5 7 L9 4 Z',mask?'#c85736':echo?'#6fcdeb':'#ce977c');
  if(mask){
    art(c,'M3 -7 Q-1 -19 7 -23 Q11 -17 6 -9 L14 -17 L12 -9 L9 -8Z','#f8ae40','#ffe9b7',.9);
    dot(c,4,-7,2,'#b02e28');
  }
  c.restore();
}
export function thief(c,x,y,pose={}) {
  const {t=0,phase=0,face:dir=1,speed=0,echo=false,bow=0,duck=0,dash=0,act=0,
    stair=0,hiding=0,mask=0,alpha=1,scale=1,still=false,brocade=false}=pose;
  const run=clamp(abs(speed)/174+stair),slow=!!duck;
  const drift=still?0:sin(t*3.15)*1.05;
  const beat=run*(.5+.5*cos(phase*TAU*2));
  c.save();c.translate(x,y);c.scale(dir*scale,scale);
  c.globalAlpha*=alpha*(hiding?.54:1);
  c.lineCap='round';c.lineJoin='round';
  const coat=echo?'#376f90':'#16131c',night=echo?'#174466':'#0d0c14';
  const edge=echo?'#bff6ff':'#f0b975',shadow=echo?'#78d0ed':'#6d5650';
  const scarlet=echo?'#7bcfee':brocade?'#ffdb60':mask?'#f6aa37':'#b21330';
  const garnet=echo?'#368fbd':brocade?'#df862d':mask?'#ae5627':'#660e28';
  const hipY=-42+beat*3.8+run*4+duck*9+bow*3+dash*9+hiding*6;
  const hipX=-2+dash*3-bow*6;
  const lean=.065+.26*run+duck*.27+bow*1.09+dash*.32+.11*act;
  const shX=hipX+sin(lean)*24,shY=hipY-cos(lean)*24+drift;
  const reach=sin(phase*TAU+.35)*run;
  const stride=slow?12:19;
  const [fx,fy,fa]=step(phase,run,stride,stair,slow);
  const [bx,by,ba]=step(phase+.5,run,stride,stair,slow);
  if(mask){
    c.save();c.translate(shX-1,shY-2);mantle(c,t,run,lean,echo);c.restore();
  }
  leg(c,hipX-1,hipY,bx-7*(1-run)-dash*13,by-dash*8,ba,night,shadow,true);
  arm(c,shX-1,shY,shX+9-11*run+reach*16+act*15-bow*24,shY+20-run*10,night,night,shadow);
  leg(c,hipX+1,hipY,fx+7*(1-run)+dash*9,fy,fa,coat,edge,false);
  c.save();c.translate(hipX,hipY);c.rotate(lean);
  art(c,'M-7 4 L-10 7 L-7 -6 L-9 -24 Q-5 -29 3 -28 L8 -24 L9 -16 L5 -5 L8 3 L3 6 Z',
    coat,echo?'#96e0ff':'#856554',.8);
  art(c,'M-5 -20 L0 -8 L-8 -14 L-7 -21Z M-4 0 L-5 4 L4 4 L5 -5Z',night);
  art(c,'M-9 -1 L8 -4 L8 -1 L-8 2Z',echo?'#6ca9bf':'#5c392c');
  line(c,edge,1.1,4,-1,6,-2,6,-4,3,-3,3,-1);
  line(c,shadow,1.2,-6,-25,6,-9);
  if(mask){
    art(c,'M-9 -22 L-4 -27 L8 -23 L5 -7 L1 -18 L-3 -19 L-6 -10Z',echo?'#3386a2':'#b94423',edge,1);
    line(c,edge,1,7,-19,2,-14,-5,-19);dot(c,1,-13,1.3,edge);
  }
  c.restore();
  c.save();c.translate(shX,shY-3);
  pennant(c,t,run,4*bow,dash,scarlet,garnet,brocade&&!echo);
  c.rotate(lean*.42);
  poly(c,[-5,-8,3,-10,5,1,-4,2],night);
  c.save();c.translate(3+bow*5,-9+bow*3);face(c,echo,mask,bow,t);c.restore();
  art(c,'M-8 -2 Q-2 2 7 -2 L8 3 L0 7 L-8 4 Z',scarlet);
  line(c,echo?'#e2faff':'#ff6c51',1,-7,-2,-1,0,7,-2);
  c.restore();
  arm(c,shX-2,shY+1,shX-2-reach*19-dash*18+act*21-bow*18,
    shY+24-run*11-act*16-bow*12,coat,night,edge);
  c.save();c.translate(hipX+6,hipY-2);c.rotate(.28*reach+drift*.08+run*.42);
  arc(c,-5,1,7,0,2.3,edge,.85);
  dot(c,2,3,2.05,null,edge,1.2);line(c,edge,1.4,2,5,2,12,5,12);
  c.restore();
  c.restore();
}

export function watchman(c,x,y,dir,time,walk,alert,drawLight=true) {
  const phase=time*.92, sway=sin(phase*TAU)*walk, bob=cos(phase*TAU*2)*walk*1.2;
  const trim=alert===2?'#ff6d4f':'#dbb172';
  c.save();c.translate(x,y);c.scale(dir,1);c.lineJoin='round';
  const [px,py,pa]=step(phase,walk,13,0,true);
  const [qx,qy,qa]=step(phase+.5,walk,13,0,true);
  leg(c,-1,-41+bob,px-4,py,pa,'#100e18','#483744',true,true);
  leg(c,3,-41+bob,qx+5,qy,qa,'#201a24','#897060',false,true);
  c.translate(0,bob);
  arm(c,-6,-65,-8+sway*11,-37,'#140f19','#14121c','#73605a',true);
  art(c,'M-8 -70 Q-11 -68 -12 -60 L-9 -50 L-16 -28 Q-3 -25 12 -31 L8 -53 L9 -64 L6 -70Z','#171622','#8e725c',1.1);
  art(c,'M-9 -66 L5 -52 L4 -45 L-4 -38 L-2 -58 L-10 -55 Z','#282533');
  line(c,trim,1,-9,-45,8,-47);
  for(let i=0;i<4;i++)dot(c,5,-62+i*4,1.1,trim);
  art(c,'M-5 -66 L-6 -77 L7 -80 L11 -71 L8 -70 L8 -66 L3 -65Z','#12101b',trim,.8);
  art(c,'M-9 -76 L-12 -84 L3 -87 L11 -84 L7 -79 L16 -78 L14 -76 L1 -77Z','#181423',trim,1);
  line(c,trim,1.2,-8,-79,8,-80);
  dot(c,5,-82,1.5,trim);
  line(c,'#ffedb9',1.3,6,-74,9,-74);
  arm(c,-4,-64,20,-53,'#211c28','#12101c',trim,true);
  poly(c,[16,-58,34,-58,35,-50,16,-52],'#261c20',trim,1);
  if(drawLight){oval(c,34,-54,2.8,5,'#ffefb8');bloom(c,34,-54,23,'#ffac4b88')}
  if(alert===2) {dot(c,1,-95,2,'#ff7155');line(c,'#ff7155',3,1,-100,1,-110)}
  c.restore();
}
