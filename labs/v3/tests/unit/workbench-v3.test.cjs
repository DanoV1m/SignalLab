const test=require('node:test'),assert=require('node:assert/strict'),W=require('../../src/ui/workbench-v3.js');
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
const r=W.analyze();
test('coherent synthetic input quality',()=>{near(r.fundamentalHz,256);near(r.quality.thd,.1);near(r.quality.snrDb,20*Math.log10(50));near(r.quality.sinadDb,-10*Math.log10(.1**2+.02**2));});
test('bypass is exact independent array',()=>{assert.deepEqual(r.input,r.output);assert.notEqual(r.input,r.output);});
for(const filter of ['fir','butterworth','notch'])test(`filter chain ${filter}`,()=>{const v=W.analyze({filter});assert.equal(v.output.length,v.input.length);assert.ok(v.output.every(Number.isFinite));assert.notDeepEqual(v.output,v.input);assert.equal(v.bode.length,256);if(filter!=='fir')assert.equal(v.stability.stable,true);});
test('Welch and STFT frame count',()=>{assert.equal(r.welch.frames,15);assert.equal(r.stft.frames.length,15);near(r.raw.binSpacingHz,4);});
test('JSON report identifies input quality and limitations',()=>{const v=JSON.parse(JSON.stringify(W.report(r)));assert.equal(v.schema,'signallab-v3-preview/1');near(v.inputQuality.thd,.1);assert.ok(v.limitations.some(x=>x.includes('unfiltered')));});
test('JSON handles infinite ratios explicitly',()=>{const v=W.report(W.analyze({harmonic:0,interference:0}));assert.equal(v.inputQuality.snrDb,'Infinity');assert.ok(v.inputQuality.thdDb==='-Infinity'||v.inputQuality.thdDb < -250);});
test('CSV sample counts and units',()=>{const rows=W.csv(r).trim().split('\n');assert.equal(rows.length,2049);assert.equal(rows[0],'time_s,input,output');near(Number(rows[2].split(',')[0]),1/8192);});
for(const opts of [{fs:0},{n:100},{k:205},{k:1},{harmonic:-1},{interference:NaN},{filter:'bad'},{window:'bad'},{cutoff:4096}])test(`reject ${JSON.stringify(opts)}`,()=>assert.throws(()=>W.analyze(opts),RangeError));

test('invalid dormant band/stop cutoffs omit only FIR without changing other metrics',()=>{
 for(const firMode of ['band','stop'])for(const cutoff2 of [600,1200,4096,Infinity]){
  const result=W.analyze({filter:'none',firMode,cutoff:1200,cutoff2});
  const {rows,omissions}=W.compareDetailed(result);
  const expected=W.compare(W.analyze({filter:'none',firMode,cutoff:1200,cutoff2:1800})).filter(x=>x.name!=='FIR');
  assert.deepEqual(rows,expected);
  assert.deepEqual(W.compare(result),rows);
  assert.deepEqual(omissions.map(({name,code})=>[name,code]),[['FIR','INVALID_SECOND_CUTOFF']]);
  assert.deepEqual(result.input,result.output);
 }
});
test('an active FIR still rejects invalid cutoffs and compares when corrected',()=>{
 for(const firMode of ['band','stop']){
  assert.throws(()=>W.analyze({filter:'fir',firMode,cutoff:1200,cutoff2:600}),/Invalid second cutoff/);
  const {rows,omissions}=W.compareDetailed(W.analyze({filter:'fir',firMode,cutoff:1200,cutoff2:1800}));
  assert.equal(rows.length,5);
  assert.equal(rows[1].name,'FIR');
  assert.deepEqual(omissions,[]);
 }
});
test('single-cutoff FIR modes do not depend on the dormant second cutoff',()=>{
 for(const firMode of ['low','high']){
  const {rows,omissions}=W.compareDetailed(W.analyze({firMode,cutoff:1200,cutoff2:600}));
  assert.equal(rows.length,5);
  assert.equal(rows[1].name,'FIR');
  assert.deepEqual(omissions,[]);
 }
});
test('unavailable IIR designs do not hide valid Bypass and FIR results',()=>{
 const result=W.analyze({filter:'none',fs:32768,cutoff:1});
 const {rows,omissions}=W.compareDetailed(result);
 assert.deepEqual(rows.map(x=>x.name),['Bypass','FIR']);
 assert.deepEqual(omissions.map(x=>x.name),['Butterworth low-pass','Butterworth high-pass','Notch']);
 assert.ok(omissions.every(x=>x.code==='FILTER_DESIGN_UNAVAILABLE'));
});
test('numerically degenerate FIR does not hide valid IIR designs',()=>{
 const result=W.analyze({filter:'none',firMode:'band',cutoff:600,cutoff2:600+1e-9});
 const {rows,omissions}=W.compareDetailed(result);
 assert.deepEqual(rows.map(x=>x.name),['Bypass','Butterworth low-pass','Butterworth high-pass','Notch']);
 assert.equal(omissions[0]?.name,'FIR');
 assert.equal(omissions[0]?.code,'FILTER_DESIGN_UNAVAILABLE');
});
