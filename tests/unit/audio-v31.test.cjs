'use strict';
const test=require('node:test'),a=require('node:assert/strict'),D=require('../../src/dsp/dsp.js');
const audio=(channels,fs=48000)=>({length:channels[0].length,numberOfChannels:channels.length,sampleRate:fs,duration:channels[0].length/fs,getChannelData:i=>channels[i]});
const mix=buf=>Array.from(D.mixDecodedAudio(buf).samples);
test('mono samples preserved',()=>a.deepEqual(mix(audio([[0,.25,-.5,1]])),[0,.25,-.5,1]));
test('stereo arithmetic mean',()=>a.deepEqual(mix(audio([[1,.5,-1],[-1,.5,0]])),[0,.5,-.5]));
test('eight channels supported',()=>a.deepEqual(mix(audio(Array.from({length:8},()=>[.5,-.5]))),[.5,-.5]));
test('source samples unchanged',()=>{const x=new Float32Array([.5,-.5]);mix(audio([x]));a.deepEqual(Array.from(x),[.5,-.5]);});
for(const [name,props] of Object.entries({zero:{length:0},fractional:{length:1.5},negative:{length:-1},channels:{numberOfChannels:9},zeroChannels:{numberOfChannels:0},fractionalChannels:{numberOfChannels:1.5},rate:{sampleRate:0},highRate:{sampleRate:384001},duration:{duration:601},inconsistent:{duration:1},nonfinite:{duration:NaN},total:{length:4000000,numberOfChannels:8,sampleRate:48000,duration:4000000/48000}}))test('reject before reading channel: '+name,()=>{let calls=0;const buf={...audio([[0]]),...props,getChannelData(){calls++;throw Error('must not read');}};a.throws(()=>mix(buf),/Audio limits/);a.equal(calls,0);});
for(const v of [NaN,Infinity,-Infinity,1e7,'1'])test('invalid sample '+String(v),()=>a.throws(()=>mix(audio([[v]])),/Invalid decoded audio sample/));
test('wrong channel length rejected',()=>a.throws(()=>mix(audio([[0,1],[0]])),/channel length/));
test('minimum accepted rate',()=>a.equal(D.mixDecodedAudio(audio([[0]],3000)).fs,3000));
test('max accepted rate',()=>a.equal(D.mixDecodedAudio(audio([[0]],384000)).fs,384000));
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../src/ui/app.js'),'utf8').split('\n').find(s=>s.startsWith("$('importAudio').onclick"));
function controller(file,decode=async()=>audio([[.5,-.5]])){
 const nodes=new Map(),stats={opened:0,decoded:0,closed:0,renders:0};
 const $=id=>{if(!nodes.has(id))nodes.set(id,{classList:{remove(){}},files:id==='audioFile'?[file]:[]});return nodes.get(id);};
 class AudioContext{constructor(){stats.opened++;}async decodeAudioData(bytes){stats.decoded++;return decode(bytes);}async close(){stats.closed++;}}
 const ctx={DSP:D,AudioContext,$,audio:null,audioToken:0,stop(){ctx.audioToken++;ctx.audio=null;},render(){stats.renders++;}};
 vm.runInNewContext(source,ctx);return {ctx,stats,$,run:()=>$('audioFile').onchange()};
}
const file=()=>({size:100,name:'test.wav',arrayBuffer:async()=>new ArrayBuffer(100)});
test('successful import mixes data and closes audio context',async()=>{const c=controller(file());await c.run();a.deepEqual(Array.from(c.ctx.audio.samples),[.5,-.5]);a.equal(c.stats.closed,1);a.equal(c.$('fs').disabled,true);});
test('empty file refused before allocation',async()=>{const c=controller({...file(),size:0});await c.run();a.equal(c.stats.opened,0);a.match(c.$('status').textContent,/nonempty/);});
test('oversized compressed file refused before allocation',async()=>{const c=controller({...file(),size:25*1024*1024+1});await c.run();a.equal(c.stats.opened,0);});
test('cancel while reading file prevents decode',async()=>{let resolve;const c=controller({...file(),arrayBuffer:()=>new Promise(r=>resolve=r)});const running=c.run();c.ctx.stop();resolve(new ArrayBuffer(1));await running;a.equal(c.stats.opened,0);a.equal(c.ctx.audio,null);});
test('cancel during decode prevents stale import and closes context',async()=>{let resolve,started;const ready=new Promise(r=>started=r);const c=controller(file(),()=>new Promise(r=>{resolve=r;started();}));const running=c.run();await ready;a.equal(c.stats.decoded,1);c.ctx.stop();resolve(audio([[.5]]));await running;a.equal(c.ctx.audio,null);a.equal(c.stats.closed,1);});
test('invalid decoded sample leaves no audio and closes context',async()=>{const c=controller(file(),async()=>audio([[NaN]]));await c.run();a.equal(c.ctx.audio,null);a.equal(c.stats.closed,1);a.match(c.$('status').textContent,/Invalid decoded audio sample/);});
test('decode error leaves no audio and closes context',async()=>{const c=controller(file(),async()=>{throw Error('bad WAV');});await c.run();a.equal(c.ctx.audio,null);a.equal(c.stats.closed,1);a.match(c.$('status').textContent,/bad WAV/);});
test('invalid replacement cancels pending decode and preserves error',async()=>{let resolve,started;const ready=new Promise(r=>started=r);const c=controller(file(),()=>new Promise(r=>{resolve=r;started();}));const running=c.run();await ready;c.$('audioFile').files=[{...file(),size:0}];await c.run();resolve(audio([[.5]]));await running;a.equal(c.ctx.audio,null);a.equal(c.stats.closed,1);a.match(c.$('status').textContent,/nonempty/);});
test('invalid replacement preserves already imported audio',async()=>{const c=controller(file());await c.run();const previous=c.ctx.audio;c.$('audioFile').files=[{...file(),size:0}];await c.run();a.equal(c.ctx.audio,previous);a.equal(c.stats.opened,1);});
