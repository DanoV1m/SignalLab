(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ExperimentV31=api;})(globalThis,()=>{
'use strict';
const schema='signallab-experiment/1',maxBytes=8192;
const choices={fs:[4096,8192,16384,32768],n:[1024,2048,4096,8192],filter:['none','fir','butterworth','butterworth-high','notch','allpass','band'],window:['hann','rect','hamming','blackman'],firMode:['low','high','band','stop'],fftFactor:[1,2,4],segmentSize:[128,256,512,1024],overlap:[0,25,50,75]};
const keys=Object.freeze(['fs','n','k','harmonic','interference','filter','cutoff','window','firMode','cutoff2','taps','order','q','fftFactor','segmentSize','overlap']);
const strings=new Set(['filter','window','firMode']);
function exact(o,ks){return o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.prototype.hasOwnProperty.call(o,k));}
function validate(s){if(!exact(s,keys))throw Error('Unexpected or missing experiment settings.');
 for(const k of keys){if(strings.has(k)?typeof s[k]!=='string':typeof s[k]!=='number'||!Number.isFinite(s[k]))throw Error('Invalid type: '+k);if(choices[k]&&!choices[k].includes(s[k]))throw Error('Unsupported value: '+k);}
 const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 if(!integer(s.k,2,819)||5*s.k>=s.n/2||![s.harmonic,s.interference].every(v=>v>=0&&v<=1&&Math.abs(v*100-Math.round(v*100))<1e-8)||!integer(s.cutoff,1,s.fs/2-1)||!Number.isSafeInteger(s.cutoff2)||s.cutoff2<1||!integer(s.taps,3,255)||s.taps%2===0||!integer(s.order,1,16)||s.q<.05||s.q>100||s.segmentSize>s.n)throw Error('Experiment settings outside supported form ranges.');
 if(s.filter==='fir'&&['band','stop'].includes(s.firMode)&&(s.cutoff2<=s.cutoff||s.cutoff2>=s.fs/2))throw Error('Invalid second cutoff.');
 return Object.fromEntries(keys.map(k=>[k,s[k]]));}
function encode(s){return JSON.stringify({schema,settings:validate(s)},null,2)+'\n';}
function decode(text){if(typeof text!=='string'||new TextEncoder().encode(text).length>maxBytes)throw Error('Experiment file exceeds 8 KiB.');let data;try{data=JSON.parse(text);}catch{throw Error('Invalid JSON.');}if(!exact(data,['schema','settings'])||data.schema!==schema)throw Error('Unsupported experiment schema.');return validate(data.settings);}
const sourceKeys=['fs','n','k','harmonic','interference'];
function compare(a,b){if(!a||!b)throw Error('Two completed analyses are required.');if(!sourceKeys.every(k=>a.settings[k]===b.settings[k]))return null;
 if(![a.outputRms,b.outputRms].every(v=>Number.isFinite(v)&&v>=0))throw Error('Invalid RMS result.');return {referenceRms:a.outputRms,currentRms:b.outputRms,deltaRms:b.outputRms-a.outputRms};}
return Object.freeze({keys,maxBytes,validate,encode,decode,compare});});
