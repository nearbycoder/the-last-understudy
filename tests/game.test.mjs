import {readFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import test from 'node:test';
import {Theatre} from '../docs/play/engine.js';
import * as L from '../docs/play/layout.js';
import {routes,perform,guestRoute} from './routes.mjs';
import {routeFor,cleanGarnet} from './trials.mjs';

const module=new WebAssembly.Module(readFileSync(new URL('../docs/play/game.wasm',import.meta.url)));
function fresh(){
  const g=new Theatre(module);
  assert.ok(g.begin(0));
  return g;
}

test('standalone Wasm, clock starts with first movement and no locked set can be skipped',()=>{
  assert.deepEqual(WebAssembly.Module.imports(module),[]);
  const g=fresh();
  assert.equal(g.begin(2),false);
  assert.equal(g.begin(0,1),false);
  for(let i=0;i<250;i++)g.tick();
  assert.equal(g.time,0);
  for(let i=0;i<230;i++)g.tick(1);
  assert.ok(g.x<565 && g.x>516);
  assert.equal(g.state[L.LOOT],0);
  assert.ok(g.state[L.BLOCK]);
});

test('precise trajectory, edit in place, freeze at end, retake and eject',()=>{
  const g=fresh(), s=g.state;
  perform(g,[325],{partial:true});
  assert.equal(s[L.POWER],1);
  const frames=Array.from({length:g.time+1},(_,t)=>g.moment(t)[L.X]);
  const cut=g.time-20;
  assert.ok(g.call('cut',cut));
  assert.equal(g.x,frames[cut]/60);
  g.tick();
  assert.equal(g.time,cut);
  for(let i=0;i<15;i++)g.tick(1);
  assert.ok(g.call('cast',0,g.time));
  for(let i=0;i<=cut;i++)assert.equal(g.ghost(0,i)[0],frames[i]);
  assert.equal(g.count,1);
  for(let i=0;i<120;i++)g.tick(-1);
  assert.equal(s[L.POWER],1);
  assert.equal(g.call('cast',1,g.time),0);
  assert.equal(g.call('cast',0,30),1);
  assert.equal(g.count,1);
  assert.equal(s[L.LENGTHS],30);
  assert.equal(g.call('remove',0),1);
  assert.equal(g.count,0);
  assert.equal(g.call('cut',-1),0);
});

test('loss does not erase the ghost. Retry and edited play are deterministic',()=>{
  const g=fresh();
  perform(g,[325,'record'],{partial:true});
  for(let i=0;i<55;i++)g.tick(1);
  const location=g.x;
  for(let i=0;i<1200;i++)g.tick(0,L.WAIT);
  assert.equal(g.status,L.TIMEOUT);
  assert.ok(g.call('retry'));
  for(let i=0;i<55;i++)g.tick(1);
  assert.equal(g.x,location);
  assert.equal(g.count,1);
  assert.equal(g.state[L.POWER],1);
});

test('unattended patrol catches a runner. An echo rings the bell once at the exact frame',()=>{
  const g=fresh();perform(g);assert.ok(g.begin(1));
  for(let i=0;i<200;i++)g.tick(1);
  assert.equal(g.status,L.CAUGHT);
  g.call('retry');
  perform(g,[244,'use','w10'],{partial:true});
  const eventTime=g.time-10;
  g.call('cast',0,g.time);
  const sounds=[];
  for(let t=1;t<=210;t++)if(g.tick(1)===L.EV_BELL)sounds.push(t);
  assert.deepEqual(sounds,[eventTime]);
  assert.equal(g.status,L.LIVE);
  assert.ok(g.state[L.LURE]);
});

test('recover complete history and company after reload and reject damaged saves',()=>{
  const g=fresh();
  perform(g);g.call('hire',0);g.begin(1);
  perform(g,[244,'use','record',435,'use','w30'],{partial:true});
  assert.ok(g.state[L.HIDE]);
  const raw=g.snapshot(), h=fresh();
  assert.equal(h.restore(raw),true);
  assert.equal(h.snapshot(),raw);
  assert.equal(h.restore('{broken'),false);
  const damaged=JSON.parse(raw);
  damaged.check[1]++;
  assert.equal(h.restore(JSON.stringify(damaged)),false);
  for(let i=0;i<180;i++){h.tick(1);g.tick(1)}
  assert.equal(h.snapshot(),g.snapshot());
  assert.ok(h.state[L.LOOT]&1);
  assert.equal(h.state[L.BANK],1);
  assert.equal(h.state[L.CREW],1);
});

test('all 36 routes from fresh memory, no state injection or hires, bow and street exit',()=>{
  const g=fresh();
  for(let mode=0;mode<3;mode++)for(let id=0;id<routes.length;id++){
    assert.ok(g.begin(id,mode));
    let bowed=false;
    const controls=perform(g,routeFor(id,mode),{after:(game,d,i,e)=>{
      if(e===L.EV_RELEASE){assert.equal(g.state[L.POWER],15);bowed=true}
    }});
    assert.ok(controls.length>0);
    if(id===11) assert.ok(bowed);
    assert.equal(g.status,L.CLEAR);
    assert.equal(g.call('retry'),0);
    assert.equal(g.call('cut',0),0);
    assert.ok(g.state[L.LOOT]&1);
    assert.ok(g.state[L.BADGES+id]&[1,8,16][mode]);
    assert.equal(g.state[[L.BEST,L.NIGHT_BEST,L.BARE_BEST][mode]+id],g.time+g.state[L.BEAT]);
    assert.equal(g.state[L.CREW],0);
  }
  assert.equal(g.state[L.BANK],36+24);
  assert.equal(g.state[L.TOTAL],12);
  for(let i=0;i<L.MEMBERS;i++)assert.equal(g.call('hire',i),1);
  assert.equal(g.state[L.BANK],6);
  assert.ok(g.begin(1,2));
  assert.equal(g.state[L.DUTY],0);
  perform(g,routeFor(1,2));
  assert.equal(g.state[L.AWARD],0);
  assert.equal(g.state[L.BANK],6);
  assert.ok(g.begin(0));
  assert.equal(g.state[L.DUTY],2047);
  assert.equal(g.state[L.CAPACITY],3);
  assert.ok(g.state[L.MASK]>0);
  assert.equal(g.state[L.LIMIT],21*60);
  perform(g);
  assert.equal(g.state[L.BANK],6);
});

test('hired shadows collect on the recorded tick, even when the player is elsewhere',()=>{
  const g=fresh(),s=g.state;
  for(let i=0;i<12;i++){g.begin(i);perform(g)}
  for(const id of [8,10])assert.ok(g.call('hire',id));
  assert.ok(g.begin(0));
  perform(g,[325,'record',1080,'use',826,'use',861,'use'],{partial:true});
  const pickup=g.time;
  assert.equal(s[L.LOOT],3);
  assert.ok(g.call('cast',1,g.time));
  for(let i=0;i<pickup-1;i++)g.tick(0,L.WAIT);
  assert.equal(s[L.LOOT],2);
  assert.equal(g.tick(),L.EV_SEAL);
  assert.equal(s[L.LOOT],3);
  assert.equal(s[L.FLOOR],0);
  assert.ok(g.begin(3));
  perform(g,[872,'use','record'],{partial:true});
  for(let i=0;i<s[L.LENGTHS];i++)g.tick(0,L.WAIT);
  assert.equal(s[L.LOOT],4);
  assert.equal(s[L.EVENT],L.EV_FETCH);
});

test('one save can earn every seal, all twelve clean garnets, and every hire',()=>{
  const g=fresh(),s=g.state;
  for(let mode=0;mode<3;mode++)for(let i=0;i<L.SCENES;i++){
    assert.ok(g.begin(i,mode));
    perform(g,routeFor(i,mode));
  }
  for(let i=0;i<L.MEMBERS;i++)assert.ok(g.call('hire',i));
  for(let id=0;id<L.SCENES;id++){
    assert.ok(g.begin(id));
    perform(g,cleanGarnet(id));
    assert.equal(s[L.WIN_TAKES],7);
    assert.equal(s[L.BADGES+id],31);
    assert.equal(s[L.AWARD],1);
  }
  assert.equal(s[L.EARNED],72);assert.equal(s[L.BANK],18);
  const copy=fresh();
  assert.ok(copy.restore(g.snapshot()));
  for(let id=0;id<L.SCENES;id++)for(const offset of [L.BEST,L.NIGHT_BEST,L.BARE_BEST]){
    assert.ok(s[offset+id]>0);
    assert.equal(copy.state[offset+id],s[offset+id]);
  }
});

test('a change to the call sheet takes effect on reset, the last bow still requires four actors',()=>{
  const g=fresh(),s=g.state;
  for(let i=0;i<12;i++){g.begin(i);perform(g)}
  g.begin(0);
  assert.ok(g.call('hire',9));assert.equal(s[L.DUTY],0);
  g.call('retry');assert.equal(s[L.DUTY],512);
  perform(g,[325,515],{partial:true});
  assert.equal(s[L.HOLD],0);assert.equal(s[L.POWER],1);
  assert.ok(s[L.LATCHES]);
  for(let i=0;i<121;i++)g.tick();
  assert.equal(s[L.POWER],0);
  g.begin(11);perform(g,[141,'use',336],{partial:true});
  assert.equal(s[L.POWER],0);assert.equal(s[L.LATCHES],0);
});

test('assistance gives time to plan and cannot be toggled to award a perfect run',()=>{
  const g=fresh();
  const initial=g.state[L.LIMIT];
  g.call('assist',2);
  assert.ok(g.state[L.LIMIT]>initial);
  g.call('assist',0);
  perform(g);
  assert.equal(g.state[L.BADGES],1);
  assert.equal(g.state[L.BEST],0);
  assert.ok(g.begin(1,0,2));
  for(let i=0;i<255;i++)g.tick(1);
  assert.equal(g.status,L.LIVE);
  assert.ok(g.x>950);
});

test('the guest performance needs two timed bells. A delayed duet permits the garnet detour',()=>{
  const g=fresh(),s=g.state;
  assert.ok(!g.begin(0,L.GUEST));
  assert.ok(!g.begin(L.SCENES));
  assert.ok(g.begin(L.SCENES,L.GUEST));
  assert.equal(s[L.CAPACITY],2);
  perform(g,[120,'use','record',428,'use',750,'w140'],{partial:true});
  assert.equal(s[L.POWER],0);
  assert.equal(s[L.LATCHES],0);
  const h=fresh();
  assert.ok(h.restore(g.snapshot()));
  assert.equal(h.id,L.SCENES);
  for(const garnet of [false,true]){
    assert.ok(g.begin(L.SCENES,L.GUEST));
    let duration=0;
    perform(g,guestRoute(garnet),{after:()=>{if(g.count===2&&s[L.POWER]===3)duration++}});
    assert.equal(duration,120);
    assert.equal(s[L.TOTAL],0);assert.equal(s[L.BANK],0);
    assert.equal(s[L.BADGES+L.SCENES],garnet?7:5);
    assert.equal(s[L.BADGES],0);
  }
});
