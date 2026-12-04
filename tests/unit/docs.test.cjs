'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const ignored=new Set(['.git','node_modules','dist','__pycache__','.venv','venv']);
function markdown(dir){
 const out=[];
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  if(ignored.has(entry.name))continue;
  const p=path.join(dir,entry.name);
  if(entry.isDirectory())out.push(...markdown(p));
  else if(entry.isFile()&&/\.md$/i.test(entry.name))out.push(p);
 }
 return out;
}
test('root agent instructions are present and all supplementary Markdown lives under docs',()=>{
 const files=markdown(root).map(p=>path.relative(root,p).split(path.sep).join('/'));
 assert.ok(files.includes('README.md'));
 assert.ok(files.includes('AGENTS.md'));
 // Root AGENTS.md is an agent configuration file, not supplementary documentation.
 assert.deepEqual(files.filter(p=>p!=='README.md'&&p!=='AGENTS.md'&&!p.startsWith('docs/')),[]);
 for(const name of ['CHANGELOG.md','CONTRIBUTING.md','SECURITY.md','reference/WEB.md'])assert.ok(files.includes('docs/'+name),name);
});
test('relative documentation links and image paths resolve',()=>{
 const broken=[];
 for(const file of markdown(root)){
  const body=fs.readFileSync(file,'utf8').replace(/^\s*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\s*\1\s*$/gm,'');
  const targets=[...body.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)/g),...body.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(m=>m[1]);
  for(const target of targets){
   if(/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(target))continue;
   const relative=decodeURIComponent(target.split(/[?#]/)[0]);
   if(!relative)continue;
   const resolved=path.resolve(path.dirname(file),relative);
   if(!resolved.startsWith(root+path.sep)&&resolved!==root||!fs.existsSync(resolved))broken.push(path.relative(root,file)+' -> '+target);
  }
 }
 assert.deepEqual(broken,[]);
});

test('the portfolio filter example matches the measured preset and published chart', () => {
 const {measureFilterDemo, renderChart} = require('../../scripts/filter-demo-evidence.cjs');
 const rows = measureFilterDemo();
 const [low, high] = rows;
 assert.deepEqual(rows.map(row => row.hz), [125, 1000]);
 assert.ok(low.changeDb > -0.3 && low.changeDb < -0.2);
 assert.ok(high.changeDb > -28.2 && high.changeDb < -28);
 for (const row of rows) {
  const warpedRatio = Math.tan(Math.PI * row.hz / 4000) / Math.tan(Math.PI * 250 / 4000);
  const butterworthDb = -10 * Math.log10(1 + warpedRatio ** 4);
  assert.ok(Math.abs(row.expectedDb - butterworthDb) < 1e-10);
  assert.ok(Math.abs(row.changeDb - butterworthDb) < 0.02);
 }
 const chart = fs.readFileSync(path.join(root, 'docs/assets/diagrams/filter-demo-evidence.svg'), 'utf8');
 assert.equal(chart.replace(/\r\n/g, '\n'), renderChart(rows));
 const portfolio = fs.readFileSync(path.join(root, 'docs/PORTFOLIO.md'), 'utf8');
 for (const {hz, input, filtered, changeDb, expectedDb} of rows) {
  const db = value => value.toFixed(2).replace('-', '−') + ' dB';
  const row = `| ${hz.toLocaleString('en-US')} Hz | ${input.toFixed(3)} | ${filtered.toFixed(3)} | ${db(changeDb)} | ${db(expectedDb)} |`;
  assert.ok(portfolio.includes(row), 'Case study must contain: ' + row);
 }
});

test('anti-alias experiment measures folding and checks its committed evidence', () => {
 const {measureDecimation, renderChart} = require('../../scripts/anti-alias-evidence.cjs');
 const data = measureDecimation();
 const [raw, after, before] = data.rows;
 assert.ok(data.maxAliasDifference < 2e-12);
 const near = (x,y,tolerance=1e-9) => assert.ok(Math.abs(x-y)<tolerance, `${x} vs ${y}`);
 near(raw.wantedBin,1);
 near(raw.aliasBin,.75);
 near(raw.mixtureBin,1.75);
 near(raw.dbc,after.dbc);
 const gain = hz => 1/Math.sqrt(1+(Math.tan(Math.PI*hz/data.highRate)/
     Math.tan(Math.PI*data.cutoffHz/data.highRate))**(2*data.order));
 near(before.wantedBin,gain(data.wantedHz));
 near(before.aliasBin,.75*gain(data.interfererHz));
 assert.ok(before.dbc < -47 && before.wantedBin > .99);
 const svg = fs.readFileSync(path.join(root,'docs/assets/diagrams/anti-alias-evidence.svg'),'utf8');
 assert.equal(svg.replace(/\r\n/g,'\n'),renderChart(data));
 const report = fs.readFileSync(path.join(root,'docs/experiments/ANTI_ALIAS_DECIMATION.md'),'utf8');
 for (const row of data.rows) {
  const expected = `| ${row.name} | ${row.wantedBin.toFixed(4)} | ${row.aliasBin.toFixed(4)} | ${row.mixtureBin.toFixed(4)} | ${row.dbc.toFixed(2).replace('-','−')} dBc |`;
  assert.ok(report.includes(expected),expected);
 }
});
