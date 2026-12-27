import * as L from './layout.js';

export const cues = [
  'Stay out of the light.',
  'Leave your shadow on the switch.',
  'There’s your understudy.',
  'Get that contract out of here.',
  'Watch the guard.',
  'That’s your way up.',
  'Take the mask.',
  'Now, move.',
  'Once more, from the top.',
  'You’re clear.',
  'All together. Take a bow.',
  'Listen. It’s morning.'
];

const effects = {
  [L.EV_PLATE]:['plate',.86],
  [L.EV_STEP]:['step-c',.46],
  [L.EV_PAPER]:['paper',.88],
  [L.EV_WIN]:['door',.55],
  [L.EV_HIDE]:['silk',.65],
  [L.EV_MASK]:['silk',1,.8],
  [L.EV_BELL]:['bell',1],
  [L.EV_TURN]:['vault',.84],
  [L.EV_WARN]:['tick',1.15,.64],
  [L.EV_CAUGHT]:['alarm',.45],
  [L.EV_GEM]:['bell',1.12,1.62],
  [L.EV_KEY]:['snap',1.1,1.36],
  [L.EV_BOW]:['silk',.64,.88],
  [L.EV_LIFT]:['lift',1],
  [L.EV_DASH]:['silk',.98,1.45],
  [L.EV_BLOCK]:['plate',.44,.69],
  [L.EV_SAVE]:['bell',1,.68],
  [L.EV_END]:['reel',.96,1.22],
  [L.EV_CLEAR]:['silk',.65],
  [L.EV_RELEASE]:['vault',.8,.9]
};
effects[L.EV_FETCH]=effects[L.EV_KEY];
effects[L.EV_SEAL]=effects[L.EV_PAPER];
effects[L.EV_STONE]=effects[L.EV_GEM];
const voiceName=id=>'cue-'+String(id).padStart(2,'0');
export class Score {
  constructor(prefs,caption) {
    this.prefs=prefs;this.caption=caption;
    this.cache=new Map();this.said=new Set();
    this.generation=0;this.duckUntil=0;this.step=-1;
    this.lines=[];this.voiceEpoch=0;
  }
  async load(key) {
    if(!this.ctx)return;
    if(!this.cache.has(key))this.cache.set(key,(async()=>{
      const r=await fetch(new URL('../audio/'+key+'.mp3',import.meta.url));
      if(!r.ok)throw new Error(key);
      return this.ctx.decodeAudioData(await r.arrayBuffer());
    })().catch(()=>{this.cache.delete(key);return null}));
    return this.cache.get(key);
  }
  unlock() {
    try {
      if(!this.ctx){
        const AC=window.AudioContext||window.webkitAudioContext;
        if(!AC)return;
        const ctx=this.ctx=new AC();
        this.master=ctx.createGain();
        const limiter=ctx.createDynamicsCompressor();
        limiter.threshold.value=-8;limiter.knee.value=8;
        limiter.ratio.value=10;limiter.attack.value=.004;limiter.release.value=.16;
        this.music=ctx.createGain();this.music.connect(this.master);
        this.master.connect(limiter);limiter.connect(ctx.destination);
        this.refresh(true);
        if(!this.prefs.mute)for(const n of ['tick','silk','step-a','step-b','step-c','plate','reel','bell','paper','cue-02'])this.load(n);
      }
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
    } catch { /* The game and its captions also work on devices without audio. */ }
  }
  refresh(initial=false) {
    if(!this.ctx)return;
    const p=this.prefs,when=this.ctx.currentTime;
    if((p.mute||!p.voice)&&(this.voicing||this.lines.length))this.clearLines();
    this.master.gain.setTargetAtTime(p.mute?0:p.volume/100,when,initial?.001:.035);
    this.music.gain.setTargetAtTime(p.music/100*(this.duckUntil>when?.24:.62),when,.09);
  }
  async play(name,gain=1,rate=1,pan=0) {
    const ctx=this.ctx;
    if(!ctx||this.prefs.mute||this.suspended)return;
    const start=ctx.currentTime;
    const buffer=await this.load(name);
    if(!buffer||this.suspended||this.prefs.mute||ctx.currentTime-start>.5)return;
    const src=ctx.createBufferSource(),level=ctx.createGain();
    src.buffer=buffer;src.playbackRate.value=rate;
    level.gain.value=gain*this.prefs.effects/100;
    src.connect(level);
    if(pan!==0&&ctx.createStereoPanner){
      const p=ctx.createStereoPanner();p.pan.value=pan;level.connect(p);p.connect(this.master);
    }else level.connect(this.master);
    src.start();
  }
  async track(name) {
    if(name===this.name&&this.song)return;
    this.name=name;
    const id=++this.generation,ctx=this.ctx;
    if(this.song){
      this.song.gain.gain.setTargetAtTime(0,ctx.currentTime,.2);
      this.song.source.stop(ctx.currentTime+1.4);
      this.song=null;
    }
    if(!name||!ctx||this.prefs.mute)return;
    const buffer=await this.load(name);
    if(id!==this.generation||!buffer)return;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffer;source.loop=name!=='curtaincall';
    source.connect(gain);gain.connect(this.music);
    gain.gain.value=0;gain.gain.setTargetAtTime(1,ctx.currentTime,.3);
    this.song={source,gain};source.start();
  }
  cue(n,once=true) {
    if(!n||(once&&this.said.has(n)))return;
    this.said.add(n);
    if(!this.ctx||!this.prefs.voice||this.prefs.mute||
       (this.ctx.state==='suspended'&&!this.suspended&&this.voicing)){
      this.caption('Rook',cues[n-1],n>=11?3800:2900);
      return;
    }
    // A fast first recording can arrive before Rook finishes her opening
    // line. Queue it with its caption, and discard stale cues at scene cuts.
    this.lines.push(n);this.speak();
  }
  clearLines() {
    this.voiceEpoch++;
    this.lines.length=0;
    this.voicing=false;this.duckUntil=0;
    if(this.voice){
      this.voice.onended=null;
      this.voice.stop();this.voice=null;
    }
  }
  async speak() {
    if(this.voicing||this.suspended||!this.lines.length)return;
    const n=this.lines.shift(),epoch=this.voiceEpoch,ctx=this.ctx;
    this.voicing=true;
    const buffer=await this.load(voiceName(n));
    if(epoch!==this.voiceEpoch)return;
    if(this.suspended){
      this.lines.unshift(n);this.voicing=false;return;
    }
    this.caption('Rook',cues[n-1],Math.max(2550,(buffer?.duration||2.6)*1000+260));
    if(!buffer){this.voicing=false;this.speak();return}
    const src=this.voice=ctx.createBufferSource(),level=ctx.createGain();
    src.buffer=buffer;src.connect(level);level.gain.value=1.08;
    level.connect(this.master);
    this.duckUntil=ctx.currentTime+buffer.duration;
    this.refresh();
    src.onended=()=>{
      if(this.voice!==src)return;
      this.voice=null;this.duckUntil=0;this.voicing=false;
      this.speak();this.refresh();
    };
    src.start();
  }
  scene(id,reset=true) {
    if(reset){this.said.clear();this.clearLines();this.refresh()}
    this.track(id>=6?'midnight':'gilt');
    this.cue([2,1,7,5,6,2,7,8,4,6,5,11,4][id]);
  }
  sound(event,g) {
    const s=g.state;
    if(effects[event])this.play(...effects[event]);
    if(event===L.EV_BELL&&g.id===1)this.cue(8);
    if(event===L.EV_PAPER&&g.id===0)this.cue(4);
    if(event===L.EV_RELEASE)this.play('bell',1.03,.75);
    if((event===L.EV_CAUGHT||event===L.EV_END)&&this.said.size<5)this.cue(9);
    const foot=Math.floor(g.time/12);
    if(s[L.TRAVEL]?s[L.TRAVEL]%11===0:Math.abs(s[L.VX])>68&&!s[L.DASH]&&foot!==this.step){
      this.step=foot;
      this.play(['step-a','step-b','step-c'][foot%3],s[L.QUIET]?.085:.25,1,(g.x-600)/1500);
    }
    if(g.time>0 && (s[L.LIMIT]-g.time)<=4*60 && g.time%60===0)this.play('tick',1.14);
  }
  pause(value) {
    this.suspended=value;
    if(this.ctx){
      if(value)this.ctx.suspend().catch(()=>{});
      else {this.unlock();this.speak();if(this.name&&!this.song)this.track(this.name)}
    }
  }
}
