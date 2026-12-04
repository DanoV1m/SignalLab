'use strict';

// Digital anti-aliasing demonstration using the shipped DSP kernels.
// No microphone, external samples, packages or network calls are involved.
const fs = require('node:fs');
const path = require('node:path');
const d = require('../src/dsp/dsp.js');
const a = require('../src/dsp/advanced.js');

const highRate = 8192, factor = 8, lowRate = highRate / factor;
const wantedHz = 128, interfererHz = 896, cutoffHz = 256;
const order = 4, interfererAmplitude = 0.75;
const outputPath = path.join(__dirname, '../docs/assets/diagrams/anti-alias-evidence.svg');

function measureDecimation() {
  const tone = (hz, amplitude) => Float64Array.from({length:2 * highRate},
    (_, n) => amplitude * Math.cos(2 * Math.PI * hz * n / highRate));
  const wanted = tone(wantedHz, 1);
  const interferer = tone(interfererHz, interfererAmplitude);
  const mixture = wanted.map((v, i) => v + interferer[i]);
  const decimate = x => Float64Array.from({length:x.length/factor}, (_, i) => x[i * factor]);
  const afterCutoff = a.design(lowRate,'low',cutoffHz,0,order);
  const beforeCutoff = a.design(highRate,'low',cutoffHz,0,order);
  const paths = [
    {name:'No prefilter', apply:decimate},
    {name:'Filter after decimation', apply:x => a.apply(decimate(x),afterCutoff)},
    {name:'Filter before decimation', apply:x => decimate(a.apply(x,beforeCutoff))}
  ];
  // Discard one second in all paths; analyze one coherent second afterward.
  const tail = x => x.slice(lowRate);
  const bin = x => d.spectrum(tail(x),lowRate,'rect')[wantedHz].a;
  const referenceAlias = decimate(wanted).map(v => v * interfererAmplitude);
  const maxAliasDifference = decimate(interferer)
    .reduce((largest,value,i) => Math.max(largest,Math.abs(value-referenceAlias[i])),0);
  const rows = paths.map(({name,apply}) => {
    const wantedBin = bin(apply(wanted));
    const aliasBin = bin(apply(interferer));
    const mixtureBin = bin(apply(mixture));
    const dbc = 20*Math.log10(aliasBin/wantedBin);
    return {name,wantedBin,aliasBin,mixtureBin,dbc};
  });
  return {highRate,lowRate,wantedHz,interfererHz,cutoffHz,order,maxAliasDifference,rows};
}

function renderChart({rows}) {
  const x = dbc => 276 + ((dbc+60)/60)*452;
  const grid = [-60,-45,-30,-15,0].map(v => '<line x1="'+x(v)+'" x2="'+x(v)+'" y1="91" y2="278" stroke="#304968"/><text x="'+x(v)+'" y="300" text-anchor="middle" fill="#b7cbe1" font-size="13">'+v+'</text>').join('\n');
  const bars = rows.map(({name,dbc},i) => {
    const y=116+i*60, end=x(dbc), color=i===2?'#5ce4df':'#ffc48a';
    return '<text x="30" y="'+(y+18)+'" fill="#f8fbff" font-size="16">'+name+'</text><rect x="276" y="'+y+'" width="'+(end-276).toFixed(2)+'" height="24" rx="4" fill="'+color+'"/><text x="'+(i===2?end+12:end-12).toFixed(2)+'" y="'+(y+17)+'" text-anchor="'+(i===2?'start':'end')+'" fill="'+(i===2?'#5ce4df':'#142234')+'" font-weight="700" font-size="14">'+dbc.toFixed(2)+' dBc</text>';
  }).join('\n');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="760" height="340" viewBox="0 0 760 340" role="img" aria-labelledby="title desc"><title id="title">Filter before reducing the sample rate</title><desc id="desc">Folded interferer relative to the wanted tone. Filtering afterward does not separate the tones, but filtering beforehand markedly reduces the alias.</desc>\n<rect width="760" height="340" rx="18" fill="#101f34"/><g font-family="system-ui,sans-serif"><text x="30" y="43" fill="#f8fbff" font-size="25" font-weight="750">Filter before reducing the sample rate</text><text x="30" y="69" fill="#b7cbe1" font-size="14">8,192 to 1,024 samples/s · 896 Hz interferer folds to 128 Hz</text>\n'+grid+'\n'+bars+'\n<text x="502" y="322" text-anchor="middle" fill="#b7cbe1" font-size="13">Folded interferer relative to wanted tone (dBc); lower is better</text></g></svg>\n';
}

if (require.main === module) {
  const result = measureDecimation();
  if (process.argv.includes('--write-chart')) fs.writeFileSync(outputPath,renderChart(result));
  console.log(JSON.stringify(result,null,2));
}
module.exports = {measureDecimation,renderChart};
