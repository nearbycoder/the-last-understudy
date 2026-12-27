// Rehearsals use the exact controls exposed to players. Travel to a horizontal
// coordinate, tap Use, Dash, or Record, and wait for active scene transitions.
import * as L from '../docs/play/layout.js';
export const routes = [
  [325,'record',826,'use',861,'use',1080,'use'],
  [244,'use',957,'use',1110,'use',548,'dash',140,'use'],
  [250,'record',450,'use',1100,'use',722,'use',615,'dash',120,'use'],
  [872,'use',641,'use',230,'use',356,'use',1088,'use',476,'use',118,'use'],
  [260,'use',668,'record',514,'use',1094,'use',542,'use',142,'use'],
  [151,'record',748,'use',1080,'record',748,'use',822,'use',126,'use',496,'use',565,'dash',1089,'use'],
  [877,'record',551,'use',102,'use',780,'record',551,'use',102,'use',1093,'use',943,'use',345,'use',100,'use'],
  [233,'use',673,'record',652,'use',1100,'use',1094,'use',812,'use',238,'use',91,'use'],
  [125,'record',376,'use',504,'record',681,'use',1081,'record',376,'use',865,'use',1099,'use',968,'dash',474,'use',141,'use'],
  [271,'use',1048,'record',271,'use','w146',478,'use',136,'record',271,'use','w146',478,'use','w90',736,'dash',1104,'use',775,'record',271,'use','w146',478,'use','w90',736,'dash',1104,'use',355,'use',106,'use'],
  [959,'use',829,'use',104,'record','w264',1103,'use',931,'use',176,'record','w264',1103,'use',931,'use',496,'use',798,'use',506,'dash',303,'use',100,'use'],
  [141,'use','record',340,'use',225,'use','record',718,'use',1070,'use','record',340,'use','w60',696,'dash',1096,'use',628,'use',128,'use']
];

export function guestRoute(garnet=false) {
  const hold=garnet?['w210']:[];
  const sideTrip=garnet?[148,'use']:[];
  return [...hold,120,'use','record',...hold,1080,'use','record',428,'use',...sideTrip,
    904,'use',1096,'use',302,'use',102,'use'];
}

export function perform(g, route=routes[g.id], options={}) {
  const s=g.state;
  const flip=s[L.MODE]===1;
  const inputs=[];
  function report(why) {
    throw Error([why,'scene '+(g.id+1),'step '+step+' ('+String(route[step])+')',
      'time '+g.time,'x '+g.x.toFixed(1),'floor '+s[L.FLOOR],'mask '+s[L.MASK],
      'power '+s[L.POWER],'loot '+s[L.LOOT],'status '+s[L.STATUS],'heat '+s[L.HEAT],
      'gate '+s[L.BLOCK],'at '+s[L.NEAR]].join(' | '));
  }
  let step=0;
  function tick(d=0,i=0) {
    const event=g.tick(d,i);
    inputs.push([d,i]);
    if (options.after) options.after(g, d,i,event,step);
    if (s[L.STATUS]===L.CAUGHT || s[L.STATUS]===L.TIMEOUT) report('Interrupted');
  }
  for (;step<route.length;step++) {
    const cmd=route[step];
    if (typeof cmd==='number') {
      const x=flip?1200-cmd:cmd;
      const d=Math.sign(x-g.x);
      let n=0;
      while ((x-g.x)*d>4) {
        tick(d);
        if (++n>380 || g.status===L.CLEAR) report('Impassable');
      }
      tick(0);tick(0);tick(0);tick(0);tick(0);
    } else if (cmd==='use') {
      tick(0,L.ACTION);
      while (s[L.TRAVEL]) tick();
    } else if (cmd==='record') {
      inputs.push(['record']);
      if (!g.call('cast',g.count,g.time)) report('No space');
      if (options.record) options.record(g);
    } else if (cmd==='dash') {
      const next=route[step+1];
      tick(Math.sign((flip?1200-next:next)-g.x),L.BURST);
    } else if (cmd.startsWith('w')) {
      for(let n=+cmd.slice(1);n>0;n--) tick(0,L.WAIT);
    } else throw Error('Unknown instruction '+cmd);
  }
  if (!options.partial && g.status!==L.CLEAR) report('Incomplete');
  return inputs;
}
