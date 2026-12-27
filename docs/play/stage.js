import * as L from './layout.js';
import {PI,TAU,sin,cos,abs,clamp,mix,smooth,ink,gold,leaf,paper,ice,red,green,rng,grad,bloom,rect,art,poly,line,oval,dot,arc,spark,label,diamond,fan,foot,surface} from './ink.js';
import {backdrop,curtainSurface,venues} from './scenery.js';
import {drawFixture,cage,available,links,unlit} from './fixtures.js';
import {thief,watchman} from './actors.js';

function rideProgress(o,remain) {
  if(!o) return 0;
  const t=clamp(1-remain/(o.kind===L.STAIRS?42:42+13*abs(o.a-o.f)));
  return o.kind===L.STAIRS?t:smooth(t);
}
function position(game,frame,ghost) {
  let x=frame[ghost?0:L.X]/60,y=foot(frame[ghost?1:L.FLOOR],game.levels),stair=0;
  const ride=game.object(frame[ghost?5:L.RIDE]);
  if(ride){
    const d=rideProgress(ride,frame[ghost?4:L.TRAVEL]);
    x=mix(ride.x,ride.c,d);
    y=mix(y,foot(ride.a,game.levels),d);
    if(ride.kind===L.STAIRS){stair=1;y-=4*abs(sin(d*15*PI))}
  }
  return {x,y,stair};
}
function dust(c,source,x,y,time,count,shade) {
  c.save();
  c.translate(x,y);
  for(let i=0;i<count;i++){
    const {x:u,y:v,o,a}=source[i];
    const b=(a+time*.073)%1;
    const alpha=sin(PI*b);
    c.globalAlpha=alpha*(.31+a*.63);
    const n=u+sin(time*1.17+a*36)*6+sin(time*.72+i)*3,m=v-b*32;
    if(i%17===0)spark(c,n,m,o*2.5,shade);else rect(c,n,m,o,o,shade);
  }
  c.restore();
}
function beam(c,g,x,y,r,dx,dy,span,points,time,alert,quality) {
  c.save();
  const edge=alert?'#ff4337':'#ffc25e';
  let shade=grad(c,x,y,x+dx,y+dy,
    alert?'#ff4138e0':'#fff3c9eb',alert?'#ff4e3586':'#ffce706a',edge+'19');
  const [a,b,d,e]=points;
  c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineTo(d,e);c.closePath();
  c.fillStyle=shade;c.fill();
  c.strokeStyle=alert?'#ff443b96':'#fffbcb50';c.lineWidth=1;c.stroke();
  c.clip();
  if(quality)dust(c,g.motes,x,y,time,g.motes.length,alert?'#ffd4b7':'#fff4c3');
  c.restore();
}
function spotlight(c,stage,game,s,o,t,quality) {
  const x=o.x,y=foot(o.f,game.levels),gy=y-152;
  const to=game.spot(o,s[L.T]),angle=-Math.atan2(to-x,146),off=unlit(o,s,game);
  const danger=s[L.DANGER]===o.k,hot=danger?red:leaf;
  if(!off) {
    beam(c,stage,x,gy,80,to-x,150,85,[to-84,y,to+84,y],t,danger,quality);
    oval(c,to,y-4,84,6,danger?'#ff413498':'#ffd48488',hot,.85);
    line(c,hot,1.2,to-83,y-10,to-83,y+1,to+83,y+1,to+83,y-10);
    bloom(c,to,y-20,82,danger?'#f5483644':'#ffc0452c');
  }
  rect(c,x-3,gy-22,6,24,ink);
  c.save();c.translate(x,gy);c.rotate(angle);
  poly(c,[-10,-9,10,-9,14,9,-14,9],ink,'#c58546',1.3);
  dot(c,0,-2,4,'#b27644');
  rect(c,-12,8,24,3,off?'#654636':hot);c.restore();
  if(!off)bloom(c,x,gy+6,21,'#ffce694e');
}
function guard(c,stage,game,s,o,t,quality) {
  const g=L.GUARDS+o.id*L.GSIZE,dir=s[g+1],x=s[g]/60, y=foot(o.f,game.levels),state=s[g+4];
  const clock=(s[L.T]+o.x)/60;
  if(state!==1) {
    let end=x+dir*(s[L.QUIET]?146:239);
    for(const gate of game.objects){
      if(gate.f!==o.f||![L.GATE,L.GRILLE,L.SCREEN].includes(gate.kind)||available(gate,s,game.id))continue;
      if((gate.x-x)*dir>0&&(gate.x-end)*dir<0)end=gate.x;
    }
    end=clamp(end,22,1178);
    const start=x+dir*34;
    if((end-start)*dir>2) {
      const up=Math.min(57,abs(end-start)*.27);
      beam(c,stage,start,y-54,40,end-start,14,47,[end,y-54-up*.63,end,y-54+up],t,state===2,quality);
      if(s[L.FLOOR]===o.f)line(c,state===2?'#ff6750':'#f9ba7980',1.5,end,y-9,end,y-1,x,y-1);
    }
  }
  oval(c,x,y-2,28,4,'#140c19aa');
  watchman(c,x,y,dir,clock,s[g+5]===0?0:1,state,state!==1);
  if(state===1) {
    label(c,'?',x,y-101,23,leaf);
    for(const j of [0,1])arc(c,x+dir*6,y-80,14+j*7,-1.9,-.65,'#ffefbebb',1.4);
  }
}
function actor(c,game,s,ghost,t,staticTime,alpha=1,trail=false,brocade=false) {
  const shade=ghost>=0;
  const m=shade?game.ghost(ghost,s[L.T]):s;
  const {x,y,stair}=position(game,m,shade);
  const frozen=shade&&s[L.T]>=game.state[L.LENGTHS+ghost];
  const face=m[shade?2:L.FACE]||1,speed=frozen?0:m[shade?3:L.VX];
  const dash=abs(speed)>380;
  const bow=m[shade?6:L.BOW]?1:0, hide=m[shade?8:L.HIDE]>0;
  const mask=m[shade?9:L.MASK]>0;
  const safe=!shade && s[L.GRACE]>12;
  let act=shade?0:sin(PI*s[L.ACT]/22);
  if(shade&&!trail) {
    const end=game.state[L.LENGTHS+ghost];
    for(let i=Math.max(0,s[L.T]-end);i<=Math.min(20,s[L.T]);i++){
      if(game.ghost(ghost,s[L.T]-i)[7]){act=sin(PI*(21-i)/22);break}
    }
  }
  const stance=shade?0:s[L.QUIET];
  const phase=stair?(s[L.T]%20)/20:(x*face/(stance?50:83));
  if(!trail){
    oval(c,x,y-2,24,3.8,shade?'#78ddfb94':'#070410ac');
    bloom(c,x,y-39,58,shade?'#76e1fe60':safe?'#c7eafa6b':'#ffe39d38');
  }
  thief(c,x,y-2,{t:staticTime?0:t,phase,face,speed,echo:shade,duck:stance,stair,mask,
    hiding:hide,dash:dash?1:0,bow,act,still:staticTime,alpha:alpha*(shade?.85:1),scale:1.07,brocade});
  if(trail)return;
  if(shade){
    c.save();c.globalAlpha=.9;
    oval(c,x,y-4,20,3,null,'#b9eeff',.8);c.restore();
    for(let i=0;i<6;i++){
      const u=(t*.64+i/6)%1;
      dot(c,x+sin(i*6.7+t)*14,y-u*85,1.6*sin(PI*u),'#b9edff');
    }
    if(!bow) {
      const badge=y-(mask?126:111);
      dot(c,x,badge,8.5,'#16243a',ice,1.1);
      label(c,String(ghost+1),x,badge+.5,12,ice);
    }
  } else {
    // The red tab marks the live body even when several shadows overlap.
    const yy=y-(mask?123:108);
    if(!bow)poly(c,[x-7,yy-5,x,yy,x+7,yy-5,x,yy+5],'#ff5663','#fff6d0',.95);
    if(!bow&&(s[L.HEAT]>0||mask)){
      const amount=mask?s[L.MASK]/(game.state[L.DUTY]&4?540:345):s[L.HEAT]/1000;
      rect(c,x-23,yy-11,46,5,ink);rect(c,x-22,yy-10,44*amount,3,mask?leaf:red);
    }
    if(hide){
      oval(c,x,y-48,15,8,'#161520',paper,1.5);
      line(c,paper,2.7,x-12,y-37,x+13,y-60);
    }
  }
}

export class Stage {
  constructor(canvas) {
    this.canvas=canvas;
    this.c=canvas.getContext('2d',{alpha:false});
    this.cam=0;this.target=null;this.pendingJump=true;
    this.events=[];this.shutters=new Map();
    // Changing the backing buffer clears it. Repaint inside the observer so
    // rotation never presents one blank frame, even at low frame rates.
    this.observer=new ResizeObserver(()=>{if(this.resize())this.redraw?.()});
    this.observer.observe(canvas);
    const rand=rng(1918);
    this.motes=Array.from({length:400},()=>({x:rand()*520-260,y:rand()*265-72,o:.45+rand()*1.4,a:rand()}));
    this.embers=Array.from({length:167},()=>[rand()*1200,rand()*600,rand(),Math.floor(rand()*12)]);
    const noise=surface(240,180);
    const d=noise.createImageData(240,180);
    for(let i=0;i<d.data.length;i+=4){
      const v=rand()>.48?255:3;
      d.data[i]=v;d.data[i+1]=v;d.data[i+2]=v;d.data[i+3]=rand()*21;
    }
    noise.putImageData(d,0,0);
    this.grain=this.c.createPattern(noise.canvas,'repeat');
    this.resize();
  }
  resize() {
    const {clientWidth:w,clientHeight:h}=this.canvas;
    if(!w||!h)return;
    const density=Math.min(this.low?1:2,devicePixelRatio||1,2520/w);
    const rw=Math.round(w*density),rh=Math.round(h*density);
    const changed=this.canvas.width!==rw||this.canvas.height!==rh;
    if(changed){
      this.canvas.width=rw;
      this.canvas.height=rh;
    }
    this.ratio=w/h;
    this.width=clamp(this.ratio*600,420,1200);
    this.zoom=Math.min(this.canvas.width/this.width,this.canvas.height/600);
    this.border=[(this.canvas.width-this.width*this.zoom)/2,(this.canvas.height-600*this.zoom)/2];
    this.cam=clamp(this.cam,0,1200-this.width);
    this.pendingJump=true;
    return changed;
  }
  prepare(g,settings={}) {
    this.game=g;this.low=settings.low;this.reduce=settings.reduce;
    this.resize();
    this.back=backdrop(g,this.low?1:1.65);
    if(!this.curtains)this.curtains=curtainSurface(1.25);
    this.events=[];this.pendingJump=true;
    this.shutters.clear();
    this.venue=venues[g.id];
  }
  hit(clientX,clientY) {
    const r=this.canvas.getBoundingClientRect(),scale=this.canvas.width/r.width;
    return [(scale*(clientX-r.left)-this.border[0])/this.zoom+this.cam,
            (scale*(clientY-r.top)-this.border[1])/this.zoom];
  }
  event(event,s,when) {
    if(this.reduce||!event)return;
    const {x,y}=position(this.game,s,false);
    const transfer=[L.EV_FETCH,L.EV_SEAL,L.EV_STONE].includes(event);
    const k=event===L.EV_BELL||transfer?[s[L.FX_X],foot(s[L.FX_FLOOR],this.game.levels)]:[x,y];
    if(transfer||[L.EV_PAPER,L.EV_KEY,L.EV_GEM,L.EV_MASK,L.EV_PLATE,L.EV_RELEASE,L.EV_BELL,L.EV_SAVE,L.EV_CAUGHT,L.EV_TURN].includes(event)){
      this.events.push({event,x:k[0],y:k[1],when});
      if(transfer)this.events.push({event,x,y,when});
    }
  }
  draw(s,elapsed,{preview=false,iris=0,focus=0}={}) {
    if(!this.back||!this.zoom)return;
    const g=this.game,c=this.c;
    const frozen=preview||this.reduce;
    const now=preview?s[L.T]/60:elapsed;
    const t=this.reduce?0:now;
    const {x,y}=position(g,s,false);
    const target=clamp(x-this.width/2+s[L.FACE]*this.width*.085,0,1200-this.width);
    this.cam=preview||this.pendingJump||this.reduce?target:mix(this.cam,target,.142);
    this.pendingJump=false;
    const [dx,dy]=this.border;
    c.setTransform(1,0,0,1,0,0);
    rect(c,0,0,this.canvas.width,this.canvas.height,'#0d0b11');
    c.save();c.translate(dx,dy);c.scale(this.zoom,this.zoom);
    c.beginPath();c.rect(0,0,this.width,600);c.clip();
    c.translate(-this.cam,0);
    c.drawImage(this.back,0,0,1200,600);
    if(this.venue==='vault')this.dials(c,s);
    const crisp=!this.low&&!this.reduce;
    if(crisp)this.atmosphere(c,t);
    // Faint routes between matching signals run inside the deck, clear of feet.
    for(const o of g.objects){
      if(o.kind===L.LIFT&&o.a>o.f){
        let progress=s[L.FLOOR]>=o.a?1:0;
        for(let i=-1;i<g.count;i++){
          const m=i===-1?s:g.ghost(i,s[L.T]);
          const ride=g.object(m[i===-1?L.RIDE:5]);
          if(ride&&ride.x===o.x){
            const a=rideProgress(ride,m[i===-1?L.TRAVEL:4]);
            progress=ride.a>o.f?a:1-a;break;
          }
        }
        cage(c,o.x,foot(o.f,g.levels),foot(o.a,g.levels),progress,available(o,s,g.id));
      }
      if(o.kind===L.SPOT)spotlight(c,this,g,s,o,t,crisp);
      if(o.kind===L.PLATE||o.kind===L.MARK){
        const end=g.objects.find(b=>b.kind===L.GATE&&b.f===o.f&&(b.a&o.a));
        if(end) {
          c.save();c.globalAlpha=available(o,s,g.id)?.78:.32;
          c.setLineDash([3,6]);c.lineDashOffset=-t*19;
          line(c,links[o.a],1.7,o.x,foot(o.f,g.levels)+10,end.x,foot(o.f,g.levels)+10);c.restore();
        }
      }
    }
    for(const o of g.objects) {
      if(o.kind===L.WATCH||o.kind===L.SPOT)continue;
      let open=0;
      if([L.GATE,L.GRILLE,L.SCREEN].includes(o.kind)){
        const dst=available(o,s,g.id)?1:0;
        open=frozen?dst:mix(this.shutters.get(o.k)??dst,dst,.18);
        if(!preview)this.shutters.set(o.k,open);
      }
      drawFixture(c,o,g,s,g.levels,t,open);
    }
    for(const o of g.objects)if(o.kind===L.WATCH)guard(c,this,g,s,o,t,crisp);
    if(this.target!==null) {
      const tx=this.target,ty=foot(s[L.FLOOR],g.levels);
      oval(c,tx,ty-3,16+3*sin(t*4),4,null,leaf,2);
      spark(c,tx,ty-16,6);
    }
    if(preview)this.traces(c,s);
    for(let i=0;i<g.count;i++) {
      if(crisp&&s[L.T]>5&&s[L.T]<g.state[L.LENGTHS+i]&&Math.abs(g.ghost(i,s[L.T])[3])>120)
        actor(c,g,g.moment(s[L.T]-5),i,t,true,.23,true);
      actor(c,g,s,i,t,frozen);
    }
    if(s[L.DASH]>0&&!frozen)for(let i=3;i>0;i--)if(s[L.T]>i*2)actor(c,g,g.moment(s[L.T]-i*2),-1,t,true,.3/i,true,this.brocade);
    actor(c,g,s,-1,t,frozen,1,false,this.brocade);
    if(!preview)this.particles(c,now);
    if(focus&&!preview)this.point(c,g.object(focus),t);
    if(s[L.HEAT] && !preview){
      const amount=clamp(s[L.HEAT]/1000);
      c.globalAlpha=amount*.52;
      const tint=grad(c,0,0,0,600,'#ef2414','#ec322300','#ec322300','#ec322300','#ef2414');
      rect(c,0,0,1200,600,tint);c.globalAlpha=1;
    }
    if(!this.low)rect(c,0,0,1200,600,this.grain);
    if(iris>0&&!this.reduce){
      const d=smooth(iris);
      c.save();c.translate(this.cam,0);c.scale(this.width/1200,1);
      c.drawImage(this.curtains,-622+622*d,-10,622,620);
      c.translate(1200,0);c.scale(-1,1);
      c.drawImage(this.curtains,-622+622*d,-10,622,620);
      c.restore();
    }
    c.restore();
  }
  point(c,o,t) {
    if(!o)return;
    const y=foot(o.f,this.game.levels);
    const x=clamp(o.x,this.cam+20,this.cam+this.width-20);
    const edge=x!==o.x;
    c.save();c.translate(x,y-(edge?70:116)+sin(t*3)*3);
    if(edge)c.rotate(Math.sign(o.x-x)*-PI/2);
    bloom(c,0,0,20,'#ffe07a77');
    line(c,'#221121',5,-7,-3,0,4,7,-3);line(c,paper,2.6,-7,-3,0,4,7,-3);
    c.restore();
  }
  dials(c,s) {
    const ticks=this.game.state[L.LIMIT],a=s[L.T]/ticks*TAU;
    c.save();
    // Keep the clock hands behind the load-bearing decks. The large hand
    // sweeps once per take, including when the cutting room runs backwards.
    c.beginPath();c.rect(37,0,1126,173);c.rect(37,204,1126,149);c.rect(37,384,1126,149);c.clip();
    for(const [x,y,r,angle] of [[this.game.id===5?544:643,269,254,a],[87,280,103,-a*3],[1129,280,103,a*3]]){
      c.save();c.translate(x,y);c.scale(r/254,r/254);
      for(let k=0;k<2;k++) {
        c.save();c.rotate(k?angle:angle/6-1.98);
        if(!k)c.scale(1.5,.61);
        c.globalAlpha=k?.81:.69;
        art(c,'M0 61L-8 31 -4 -141 -13 -171 0 -216 13 -171 4 -141 8 31Z',ink,'#e5a95d',2.6);
        line(c,'#eac580',1.8,0,-11,0,-156);
        diamond(c,0,-176,6.5,'#cd8a43',leaf,1.4);
        c.restore();
      }
      dot(c,0,0,20,'#47303a',gold,3);dot(c,0,0,11,ink,gold,2);spark(c,0,0,9,leaf);
      c.restore();
    }
    c.restore();
  }
  traces(c,s) {
    const g=this.game;
    for(let i=-1;i<g.count;i++){
      c.save();c.globalAlpha=.75;c.lineWidth=2;c.strokeStyle=i<0?leaf:ice;
      c.setLineDash([3,5]);
      const end=i<0?g.time:g.state[L.LENGTHS+i];
      c.beginPath();
      for(let n=0;n<=end;n+=4) {
        const m=i<0?g.moment(n):g.ghost(i,n);
        const {x,y}=position(g,m,i>=0);c.lineTo(x,y-12-4*i);
      }
      c.stroke();c.restore();
    }
  }
  atmosphere(c,t) {
    const rain=this.venue==='roof',snow=this.venue==='winter';
    if(!rain&&!snow){
      c.save();c.globalCompositeOperation='screen';
      for(let dir of [1,-1]){
        const source=dir===1?210:990;
        const spot=source+dir*170+sin(t*.32+dir)*170;
        const end=this.game.levels===2?338:172;
        poly(c,[source-9,0,source+5,0,spot+76,end,spot-75,end],grad(c,0,0,0,end,'#ffbf8316','#ffe4b20a','#ffbd5807'));
      }
      c.restore();
    }
    for(const [a,b,u,i] of this.embers){
      const x=(a+(rain?-78*t:sin(t*.68+i)*11)+1200*2000)%1200;
      const y=(b+t*(rain?475:snow?32:-9)*(u+.48)+600*2000)%600;
      if(rain)line(c,'#bcdfff46',1,x,y,x-3,y+13);
      else {
        const r=.45+u*(snow?2:1);
        c.globalAlpha=.45+.27*sin(i+t*1.8);rect(c,x,y,r,r,snow?'#d7f3fe':'#ffde9c');
      }
    }
    c.globalAlpha=1;
  }
  particles(c,now) {
    this.events=this.events.filter(ev=>now-ev.when<1.45);
    for(const ev of this.events) {
      const t=clamp((now-ev.when)/1.18);
      const {event,x,y}=ev,n=event===L.EV_RELEASE?92:17;
      const color=[L.EV_CAUGHT,L.EV_GEM].includes(event)?red:event===L.EV_PLATE?ice:leaf;
      c.save();c.globalAlpha=1-t;
      if(event===L.EV_RELEASE){
        const marks=this.game.objects.filter(o=>o.kind===L.MARK);
        c.globalCompositeOperation='lighter';
        for(const o of marks){
          const px=o.x,py=foot(o.f,this.game.levels);
          bloom(c,px,py-56,130,links[o.a]+'4c');
          const strip=grad(c,px,py-180,px,py,leaf+'05',leaf+'80');
          poly(c,[px-14,py-170,px+14,py-170,px+47,py,px-47,py],strip);
          oval(c,px,py-2,40+108*t,5+15*t,null,links[o.a],2);
          for(let i=0;i<18;i++){
            const j=i*2.391;
            spark(c,px+sin(j)*97*t,py-44-(120+67*cos(j))*t+78*t*t,1+i%5,links[o.a]);
          }
        }
      }
      if(event===L.EV_PLATE||event===L.EV_BELL) {
        oval(c,x,y-5,26+t*120,4+t*10,null,color,1.7);
      } else for(let i=0;i<n;i++){
        const j=i*2.38,r=event===L.EV_RELEASE?3:1;
        const u=x+(sin(j)*70*(1+(i%4)/5)*t)*r;
        const v=y-40-t*(100+100*cos(j))*r+115*t*t;
        spark(c,u,v,(1-t)*(2+i%5),color);
      }
      c.restore();
    }
  }
}
