'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),D=require('../../src/dsp/dsp.js');
const n=1024,fs=8192,signal=fn=>Float64Array.from({length:n},(_,i)=>fn(i)),tone=(i,k)=>Math.cos(2*Math.PI*k*i/n),near=(a,b,t=1e-10)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
for(const w of ['rect','hann']){
 test(`${w}: positive and negative DC are zero Hz`,()=>{for(const dc of [2,-3]){const p=D.dominant(signal(()=>dc),fs,w);assert.equal(p.kind,'dc');assert.equal(p.f,0);near(p.a,Math.abs(dc));}});
 test(`${w}: silence has no dominant component`,()=>assert.deepEqual(D.dominant(new Float64Array(n),fs,w),{kind:'none',f:0,a:0}));
 test(`${w}: coherent AC tone`,()=>{const p=D.dominant(signal(i=>1.5*tone(i,32)),fs,w);assert.equal(p.kind,'ac');near(p.f,256);near(p.a,1.5);});
 test(`${w}: DC dominates a weaker tone`,()=>{const p=D.dominant(signal(i=>2+.5*tone(i,32)),fs,w);assert.equal(p.kind,'dc');near(p.a,2);});
 test(`${w}: AC dominates a weaker DC offset`,()=>{const p=D.dominant(signal(i=>.25+1.5*tone(i,32)),fs,w);assert.equal(p.kind,'ac');near(p.f,256);near(p.a,1.5);});
 test(`${w}: DC wins equal-amplitude tie`,()=>assert.equal(D.dominant(signal(i=>1+tone(i,32)),fs,w).kind,'dc'));
 test(`${w}: stronger tone wins`,()=>{const p=D.dominant(signal(i=>.3*tone(i,16)+.8*tone(i,64)),fs,w);near(p.f,512);near(p.a,.8);});
 test(`${w}: Nyquist component is not folded into adjacent bin`,()=>{const p=D.dominant(signal(i=>i%2?-1:1),fs,w);assert.equal(p.kind,'ac');near(p.f,fs/2);near(p.a,1);});
 test(`${w}: finite weak tone is not hidden by fixed threshold`,()=>{const p=D.dominant(signal(i=>1e-200*tone(i,32)),fs,w);assert.equal(p.kind,'ac');near(p.f,256);near(p.a/1e-200,1);});
 test(`${w}: extreme finite constant is safe`,()=>{const p=D.dominant(signal(()=>Number.MAX_VALUE),fs,w);assert.equal(p.kind,'dc');assert.equal(p.a,Number.MAX_VALUE);});
 test(`${w}: extreme finite AC tone is safe`,()=>{const p=D.dominant(signal(i=>1e300*tone(i,32)),fs,w);assert.equal(p.kind,'ac');near(p.f,256);near(p.a/1e300,1);});
}
test('invalid signal values rejected',()=>{for(const v of [NaN,Infinity,-Infinity])assert.throws(()=>D.dominant([0,v],fs),/finite/);});
test('invalid sample count rejected',()=>{for(const x of [[],[1],[1,2,3],null])assert.throws(()=>D.dominant(x,fs),/Sample count/);});
test('invalid sample rate rejected',()=>{for(const f of [0,-1,NaN,Infinity,Number.MIN_VALUE])assert.throws(()=>D.dominant([1,2],f),/Sample rate/);});
test('invalid window rejected',()=>assert.throws(()=>D.dominant([1,2],fs,'other'),/Window/));
test('input buffer remains unchanged',()=>{const x=signal(i=>1+tone(i,32)),old=x.slice();D.dominant(x,fs);assert.deepEqual(x,old);});
test('legacy AC-only peak contract unchanged',()=>assert.deepEqual(D.peak([{f:0,a:5},{f:1,a:2}]),{f:1,a:2}));
test('indexed data cannot be concealed by a custom iterator',()=>assert.throws(()=>D.dominant({length:2,0:NaN,1:0,*[Symbol.iterator](){yield 0;yield 0;}},fs),/finite/));
// Run the actual controller render function with a minimal DOM/audio adapter. This does not replace browser integration tests.
const fsmod=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const renderSource=fsmod.readFileSync(path.join(__dirname,'../../src/ui/app.js'),'utf8').split('\n').find(s=>s.startsWith('function render(){'));
function renderAudio(samples,w='hann'){
 const values={n:String(n),type:'sine',filter:'none',window:w,cutoff:'400',cutoff2:'800',order:'2',audioOffset:'0'},nodes=new Map();
 const $=id=>{if(!nodes.has(id))nodes.set(id,{value:values[id]??'0',classList:{toggle(){}}});return nodes.get(id);};
 const ctx={DSP:D,AdvancedDSP:{design:()=>[],apply:x=>x.slice()},mic:null,audio:{fs,samples},num:id=>Number($(id).value),$,last:null,drawAnalysis(){}};
 vm.runInNewContext(renderSource+'\nrender();',ctx);return $('peak').textContent;
}
test('controller shows explicit DC frequency for constant audio',()=>assert.equal(renderAudio(signal(()=>.3)),'0 Hz (DC)'));
test('controller shows no frequency for silent audio',()=>assert.equal(renderAudio(signal(()=>0)),'—'));
test('controller displays weak but finite coherent tone',()=>assert.equal(renderAudio(signal(i=>1e-15*tone(i,32))),'256.0 Hz'));
test('controller shows exact Nyquist for alternating audio',()=>assert.equal(renderAudio(signal(i=>i%2?-1:1)),'4096.0 Hz'));
