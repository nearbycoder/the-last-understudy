// Dawn on the service bridge. The tram is the first thing in the story
// that can come and go without resetting when it leaves the frame.
import {PI,TAU,sin,cos,clamp,rng,grad,bloom,rect,art,poly,line,oval,dot,arc,spark,surface} from './ink.js';

const night='#1a1421',iron='#352032',sun='#fff0af';
const w=960,h=254;
function city(c) {
  const random=rng(1927);
  rect(c,0,0,w,h,grad(c,0,0,0,h,'#5f3653','#d26a59','#ffb56f','#ffe8a7','#dfa868'));
  const sx=613,sy=148;
  for(let i=0;i<34;i++){
    const a=PI+i*PI/34,r=720;
    poly(c,[sx,sy,sx+cos(a)*r,sy+sin(a)*r,sx+cos(a+.042)*r,sy+sin(a+.042)*r],'#fff4b01c');
  }
  bloom(c,sx,sy,270,'#ffe091aa');dot(c,sx,sy,94,sun);
  for(let j=0;j<27;j++){
    const x=random()*1080-100,y=random()*122;
    poly(c,[x,y,x+random()*136,y-5,x+random()*214+105,y+1,x+59,y+2],'#ffe7a620');
  }
  for(let layer=0;layer<3;layer++) {
    const tint=['#ae5d53','#7d4045','#472436'][layer];
    for(let x=-10;x<w;){
      const width=26+random()*50;
      const y=158+layer*17-random()*54-Math.abs(x-sx)*.081;
      rect(c,x,y,width+2,200,tint);
      if(random()>.55){
        rect(c,x+3,y-11,width-6,14,tint);
        rect(c,x+width*.2,y-22,width*.6,16,tint);
        rect(c,x+width*.5,y-40,2,28,tint);
      }else{
        poly(c,[x-2,y,x+12,y-13,x+width-16,y-13,x+width+3,y],tint);
        rect(c,x+14,y-20,6,16,tint);
      }
      for(let a=6;a<width-6;a+=9)for(let b=y+7;b<194;b+=13){
        if(random()>.5)rect(c,x+a,b,3.6,8,'#ffcb7770');
      }
      x+=width;
    }
  }
  // A last sight of the opera cupola behind the rows of chimneys.
  c.save();c.translate(202,122);
  rect(c,-79,0,158,77,iron);
  art(c,'M-68 1L-48 -12Q-45 -53 -9 -64L-4 -82 0 -102 6 -82 9 -64Q45 -54 48 -12L68 1Z',iron);
  for(let i=-4;i<=4;i++){
    art(c,'M'+(i*10)+' -11Q'+(i*8)+' -45 '+(i*1.5)+' -63',null,'#c07856',1);
    rect(c,i*14-4,10,6,26,'#c37c57');
  }
  line(c,'#df9a64',2,-50,-10,52,-10);
  c.restore();
  rect(c,0,181,w,26,night);rect(c,0,179,w,3,'#bd7550');
  for(let i=0;i<10;i++)arc(c,i*120,243,58,PI,TAU,'#af6453',2.5);
  line(c,iron,2,0,67,240,73,480,68,720,72,960,67);
  line(c,night,2,0,41,w,41);
}

function tram(c,x) {
  c.save();c.translate(x,181);
  c.lineJoin='round';
  const wine='#7d1e2b';
  for(const u of [44,70,241,267]) {
    dot(c,u,-7,8,night);dot(c,u,-7,3,'#685162');
  }
  rect(c,16,-24,282,13,night);
  rect(c,4,-93,300,75,night);
  poly(c,[0,-87,4,-96,19,-100,289,-100,304,-96,310,-87],night);
  line(c,'#ce8656',2,1,-90,308,-90);
  line(c,iron,4,108,-100,151,-120,127,-140,110,-140);
  line(c,iron,3,156,-100,123,-120,145,-140,163,-140);
  rect(c,14,-81,281,38,grad(c,0,-81,0,-43,'#ed8046','#ffdc8e'));
  for(let i=0;i<10;i++){
    const u=20+28*i;
    if(i%3===0||i===7){
      dot(c,u+11,-60,6,iron);oval(c,u+10,-48,10,8,iron);
    }
    rect(c,u+21,-85,4,47,night);
    line(c,'#ffde976b',1.1,u+13,-79,u+1,-57);
  }
  rect(c,10,-45,292,23,wine);
  line(c,'#daa66b',1.5,10,-41,301,-41);
  line(c,'#daa66b',1,10,-25,301,-25);
  for(const a of [18,257]){
    rect(c,a,-85,26,68,night);
    rect(c,a+4,-81,18,29,'#ef9854');rect(c,a+12,-81,2,61,night);
    line(c,'#955749',1,a+4,-48,a+4,-22,a+22,-22,a+22,-48);
    rect(c,a-3,-17,32,4,'#bd7847');
  }
  oval(c,155,-33,25,8,night,'#e8bc75',1);spark(c,155,-33,5,'#e6bf7c');
  dot(c,303,-34,4,sun);bloom(c,303,-34,21,'#ffc658ad');
  rect(c,278,-92,21,9,'#d97346');line(c,night,2,283,-88,296,-88);
  c.restore();
}
function passenger(c,x,y,scale,i,t) {
  c.save();c.translate(x,y);c.scale(scale,scale);
  const body=i===11?'#160e1b':i%2?'#291829':'#352035';
  const q=t*2.15+i*.461, bob=1.2*cos(q*TAU*2);
  const skirt=i%4===0||i===2;
  c.lineCap='round';c.lineJoin='round';
  for(let j=0;j<2;j++){
    const u=(q+j*.5)%1;
    const step=u<.45?9-18*u/.45:-9*cos((u-.45)/.55*PI);
    const lift=u<.45?0:sin((u-.45)/.55*PI);
    line(c,body,4,0,-19+bob,step*.52+3+lift*4,-10-lift*3,step,-2-6*lift,step+3,-2-6*lift);
  }
  c.translate(0,bob);c.rotate(.13);
  poly(c,[0,-36,-4,-34,-6,-21,-11,skirt?-5:-17,4,skirt?-8:-16,4,-28,5,-34],body);
  const swing=9*sin(q*TAU);
  line(c,body,3.8,-1,-32,swing-2,-24,swing+4,-20);
  line(c,body,3,2,-32,-swing,-24,-swing+6,-27);
  dot(c,1,-39,5.1,body);
  if(i%4===1){
    rect(c,-4,-48,10,8,body);rect(c,-7,-43,17,2,body);
  }else if(i%2||i===0)dot(c,-3,-42,4,body);
  if(i===11){
    poly(c,[-4,-35,-12,-38,-25,-38+sin(t*17)*3,-17,-34,-22,-30,-8,-34,5,-33,6,-36],'#b70e2f');
    line(c,'#ffa66b',.65,-3,-36,-10,-37,-17,-38+sin(t*17)*2);
  }
  c.restore();
}

export class Morning {
  constructor(canvas,low) {
    this.c=canvas.getContext('2d',{alpha:false});
    this.rate=low?1:1.55;
    canvas.width=w*this.rate;canvas.height=h*this.rate;
    const back=surface(w,h,this.rate);city(back);
    this.back=back.canvas;
  }
  draw(time,still) {
    const c=this.c,t=still?4:time;
    c.setTransform(this.rate,0,0,this.rate,0,0);
    c.drawImage(this.back,0,0,w,h);
    for(let i=0;i<7;i++){
      const x=487+18*i+Math.min(650,t*20),y=76-5*i+sin(i*4)*9-2*t;
      const wing=2.6+sin(i*3+t*6)*2.9;
      line(c,'#60353f',1.5,x-5,y-wing,x,y,x+5,y-wing);
    }
    tram(c,86+108*t+1.3*t*t);
    for(const x of [39,347,902]){
      rect(c,x-3,18,6,183,night);line(c,night,3,x-16,41,x,19,x+25,41);
      dot(c,x,16,4,night);rect(c,x-6,154,12,45,night);
    }
    rect(c,0,178,w,27,grad(c,0,178,0,205,'#e6aa68','#d88256','#ac664b'));
    rect(c,0,202,w,52,night);rect(c,0,199,w,4,'#ffc67a');
    for(let i=0;i<12;i++){
      const x=58+i*32+t*83+(i%3)*7;
      passenger(c,x,202+i%2,.78+i%4*.09,i,t);
    }
    for(let i=0;i<46;i++){
      const x=(i*317+t*(i%7+1))%980;
      const y=(2520+i*29-5*t)%250;
      c.globalAlpha=.4+.4*sin(t*2+i);
      dot(c,x,y,.7+(i%4)*.27,sun);
    }
    c.globalAlpha=1;
    if(t>11) {
      // The company has left. The empty bridge stays in the morning light.
      bloom(c,613,135,226,'#fff4b116');
    }
  }
}
