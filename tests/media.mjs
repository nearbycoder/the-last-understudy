// Local release inspection, no media upload and no model dependency.
import {strict as assert} from 'node:assert';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';
import {cues} from '../docs/play/sound.js';

const directory='docs/media/';
const movie=directory+'trailer-720.mp4';
const probe=file=>JSON.parse(execFileSync('ffprobe',[
  '-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}));

const info=probe(movie);
const [video,audio]=info.streams;
assert.deepEqual([video.codec_name,video.profile,video.level,video.width,video.height,video.pix_fmt,
  video.r_frame_rate,video.nb_frames],['h264','High',31,1280,720,'yuv420p','30/1','1332']);
assert.deepEqual([audio.codec_name,audio.profile,audio.channels,audio.sample_rate],['aac','LC',2,'48000']);
assert.ok([video,audio,info.format].every(obj=>Math.abs(+obj.duration-44.4)<.01));
const data=readFileSync(movie),boxes=[];
for(let pos=0;pos<data.length;){
  const len=data.readUInt32BE(pos);
  assert.ok(len>=8&&pos+len<=data.length);
  boxes.push(data.toString('ascii',pos+4,pos+8));pos+=len;
}
assert.ok(boxes.includes('moov')&&boxes.indexOf('moov')<boxes.indexOf('mdat'));
execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',movie,'-f','null','-']);
console.log(info.format.duration,'s',data.length,'bytes',boxes.join(' > '),'full video and audio decode passed.');

const vtt=readFileSync(directory+'trailer.vtt','utf8').trim().replaceAll('\r','');
const [header,...entries]=vtt.split(/\n\n+/);
const seconds=s=>s.split(':').reduce((sum,v)=>sum*60+Number(v),0);
assert.equal(header,'WEBVTT');assert.equal(entries.length,13);
let last=0;
for(const entry of entries){
  const [time,body]=entry.split('\n');
  const [start,,end]=time.split(' ');
  assert.ok(body&&seconds(start)>=last&&seconds(end)>seconds(start)&&seconds(end)<=+video.duration);
  last=seconds(end);
}
const clip=readFileSync(directory+'shadow.mp3');
assert.ok(clip.equals(readFileSync('docs/audio/cue-02.mp3')));
assert.equal(cues[1],'Leave your shadow on the switch.');
const names=readdirSync('docs/audio').filter(name=>name.endsWith('.mp3'));
assert.equal(names.length,29);
assert.equal(names.filter(n=>n.startsWith('cue-')).length,cues.length);
for(const name of names){
  const path='docs/audio/'+name;
  const sound=probe(path);
  const track=sound.streams[0];
  assert.equal(track.codec_name,'mp3');
  assert.ok(Number(track.duration)>.25);
  assert.equal(track.channels,['gilt.mp3','midnight.mp3','curtaincall.mp3'].includes(name)?2:1);
  execFileSync('ffmpeg',['-nostdin','-v','error','-xerror','-i',path,'-f','null','-']);
}
for(const name of readdirSync(directory).filter(n=>n.endsWith('.webp'))){
  const {width,height}=probe(directory+name).streams[0];
  assert.ok(width>=1280&&width>height);
  if(name==='cover.webp')assert.deepEqual([width,height],[1672,941]);
}
console.log('Landscape artwork, 13 caption intervals, 29 MP3s and matching arcade cue passed.');
