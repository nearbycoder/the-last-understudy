// Small, shared drawing vocabulary. All distances are in stage coordinates.
export const PI = Math.PI, TAU = PI * 2;
export const {sin,cos,abs,max,min,pow} = Math;
export const clamp = (x,a=0,b=1) => min(b,max(a,x));
export const mix = (a,b,t) => a+(b-a)*t;
export const smooth = v => v*v*(3-2*v);
export const ink='#110f17', gold='#ebbb70', leaf='#ffdf95', paper='#fff0c8';
export const ice='#a4e8fa', red='#fd644b', green='#84efb5';
export const foot = (f,levels=3) => 539 - f * (levels===2?196:180);
export function rng(seed) {
  let s=seed;
  return () => ((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
}
export function grad(c,x,y,u,v,...colors) {
  const g=c.createLinearGradient(x,y,u,v);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
export function bloom(c,x,y,r,center,edge='#00000000') {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,center); g.addColorStop(1,edge);
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
export function rect(c,x,y,w,h,color) {
  c.fillStyle=color; c.fillRect(x,y,w,h);
}
const paths=new Map();
export function art(c,shape,fill,stroke,line=1) {
  let p=paths.get(shape);
  if (!p) {
    p=new Path2D(shape);
    if(paths.size<500)paths.set(shape,p);
  }
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke(p)}
}
export function poly(c,pts,fill,stroke,w=1,closed=true) {
  c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  if(closed)c.closePath();
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
export function line(c,color,width,...pts) { poly(c,pts,null,color,width,false) }
export function oval(c,x,y,rx,ry,color,stroke,w=1) {
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
  if(color){c.fillStyle=color;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
export function dot(c,x,y,r,col,stroke,w=1) { oval(c,x,y,r,r,col,stroke,w) }
export function arc(c,x,y,r,a,b,col,w=1) {
  c.beginPath();c.arc(x,y,r,a,b);
  c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
export function spark(c,x,y,r,color=paper) {
  poly(c,[x,y-r,x+r*.16,y-r*.17,x+r*.72,y,x+r*.16,y+r*.17,x,y+r,x-r*.16,y+r*.17,x-r*.72,y,x-r*.16,y-r*.17],color);
}
export function label(c,txt,x,y,size=16,color=paper,align='center',font='Barlow') {
  c.fillStyle=color;
  c.font=(font==='Bodoni'?'600 ':'')+size+'px '+font+', sans-serif';
  c.textAlign=align;c.textBaseline='middle';c.fillText(txt,x,y);
}
export function diamond(c,x,y,r,fill,stroke,w=1) {
  poly(c,[x-r,y,x,y-r,x+r,y,x,y+r],fill,stroke,w);
}
export function fan(c,x,y,r,color,edge,count=7) {
  c.save();c.translate(x,y);
  for(let i=-count;i<=count;i++){
    c.save();c.rotate(i*1.28/count);
    const a=1.1*r/count*.46;
    poly(c,[0,0,-a,-r*.74,0,-r,a,-r*.74],color,edge,.65);
    c.restore();
  }
  dot(c,0,0,r*.12,color,edge,1.3);c.restore();
}
export function surface(w,h,scale=1) {
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale);
  const ctx=canvas.getContext('2d');
  ctx.scale(scale,scale);
  return ctx;
}
