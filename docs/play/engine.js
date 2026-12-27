import * as L from './layout.js';

export const SAVE = 'nearbycoder.the-last-understudy.production.v1';
export const PREFS = SAVE + '.settings';
export const GUEST_SAVE = SAVE + '.ghostlight';

// Storage is optional. Each entry contains just the portion of each reel in
// use. Previous attempts and capacity beyond the playhead never leave memory.
const checksum = words => {
  let sum = 0x43415354;
  for (const value of words) sum = (Math.imul(sum, 31) + value) | 0;
  return sum;
};
function pack(data) {
  const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  if (bytes.toBase64) return bytes.toBase64();
  let binary = '';
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}
function unpack(str) {
  if (typeof str !== 'string' || str.length > 1_100_000) throw Error('Invalid save');
  const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(str)
    : Uint8Array.from(atob(str), c => c.charCodeAt(0));
  return new Int32Array(bytes.buffer);
}

export class Theatre {
  constructor(module) {
    this.module = module;
    const e = this.exports = new WebAssembly.Instance(module).exports;
    e.__wasm_call_ctors?.();
    const n = this.n = e.heist_size();
    this.p = e.blood_alloc(n * 4, 16);
    if (!this.p || n !== L.WORDS) throw Error('Incompatible theatre');
    this.state = new Int32Array(e.memory.buffer, this.p, n);
    this.state.fill(0);
    this.objects = [];
  }
  call(name, ...args) {
    const result = this.exports['heist_' + name](this.p, this.n, ...args);
    if (this.state.buffer !== this.exports.memory.buffer)
      this.state = new Int32Array(this.exports.memory.buffer, this.p, this.n);
    return result;
  }
  readSet() {
    this.objects = Array.from({length: this.state[L.NOBJ]}, (_,i) => {
      const k = L.MAP + i * L.SIZE;
      const [kind,x,f,a,b,c,id] = this.state.subarray(k,k + L.SIZE);
      return {k,kind,x,f,a,b,c,id};
    });
    this.levels = Math.max(...this.objects.map(o=>o.f)) + 1;
  }
  begin(id, mode=0, assist=0) {
    if (!this.call('begin', id, mode, assist)) return false;
    this.readSet();
    return true;
  }
  tick(axis=0,input=0) {
    return this.exports.heist_tick(this.p, this.n, axis, input);
  }
  get time() { return this.state[L.T]; }
  get status() { return this.state[L.STATUS]; }
  get x() { return this.state[L.X] / L.HZ; }
  get count() { return this.state[L.COUNT]; }
  get id() { return this.state[L.SCENE]; }
  object(k) { return this.objects[(k - L.MAP) / L.SIZE]; }
  moment(t) {
    const k = L.HISTORY + Math.min(this.time, Math.max(0, t|0)) * L.FRAME;
    return this.state.subarray(k, k + L.FRAME);
  }
  ghost(i,t=this.time) {
    const k = L.GHOST + i * L.REEL + Math.min(this.state[L.LENGTHS+i],t) * L.STRIDE;
    return this.state.subarray(k,k + L.STRIDE);
  }
  spot(o,t) { return this.exports.heist_spot(o.x,o.a,o.b,t); }
  price(i) { return this.exports.heist_price(i); }
  // Replay the cast on a separate arena when the editor looks beyond the
  // live playhead. A preview can never spend or grant a year.
  projection() {
    const copy = new Theatre(this.module);
    copy.state.set(this.state);
    copy.readSet();
    copy.call('retry');
    const last=Math.max(0,...this.state.slice(L.LENGTHS,L.LENGTHS+this.count));
    while(copy.time<last && copy.status===L.LIVE) copy.tick(0,L.WAIT);
    return copy;
  }
  unlock(i) { return this.exports.heist_unlock(i); }
  snapshot() {
    const s = this.state;
    const parts = [s.subarray(0,L.HISTORY+(this.time+1)*L.FRAME)];
    for (let i=0;i<this.count;i++) {
      const start = L.GHOST+i*L.REEL;
      parts.push(s.subarray(start,start+(s[L.LENGTHS+i]+1)*L.STRIDE));
    }
    return JSON.stringify({version:1, data:parts.map(pack), check:parts.map(checksum)});
  }
  restore(raw) {
    if (!raw || raw.length > 1_150_000) return false;
    try {
      const {version,data,check} = JSON.parse(raw);
      if (version !== 1 || !Array.isArray(data) || data.length > 4) return false;
      const [s,...reels] = data.map(unpack);
      if (checksum(s)!==check[0] || s.length<L.HISTORY || s.length>L.GHOST ||
          s[L.COUNT]!==reels.length || s[L.T]<0 || s[L.T]>L.MAX_TICKS ||
          s.length!==L.HISTORY+(s[L.T]+1)*L.FRAME ||
          s[L.TOTAL]<0 || s[L.TOTAL]>L.SCENES || s[L.SCENE]<0 || s[L.SCENE]>L.SCENES ||
          (s[L.SCENE]===L.SCENES)!==(s[L.MODE]===L.GUEST) ||
          s[L.MODE]<0 || s[L.MODE]>L.GUEST || s[L.NOBJ]<1 || s[L.NOBJ]>(L.NIGHT_BEST-L.MAP)/L.SIZE ||
          s[L.CAPACITY]<reels.length || s[L.CAPACITY]>3 ||
          s[L.STATUS]<0 || s[L.STATUS]>3 || s[L.LIMIT]>L.MAX_TICKS || s[L.LIMIT]<=0) return false;
      if (!reels.every((r,i)=>r.length===(s[L.LENGTHS+i]+1)*L.STRIDE &&
          r.length<=L.REEL && r.length>0 && checksum(r)===check[i+1])) return false;
      this.state.fill(0);
      this.state.set(s);
      reels.forEach((r,i)=>this.state.set(r,L.GHOST+i*L.REEL));
      this.readSet();
      return true;
    } catch { return false; }
  }
}

export async function loadGame() {
  const response = await fetch(new URL('./game.wasm',import.meta.url));
  if (!response.ok) throw new Error('Game download failed');
  return new Theatre(await WebAssembly.compile(await response.arrayBuffer()));
}
