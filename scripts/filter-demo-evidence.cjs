'use strict';

const fs = require('node:fs');
const path = require('node:path');
const DSP = require('../src/dsp/dsp.js');
const {design, apply, response} = require('../src/dsp/advanced.js');

function measureFilterDemo() {
  // Match the Signal analyzer's Filter demo preset, including the seeded noise.
  const fs = 4000, n = 1024, cutoff = 250, order = 2;
  const input = DSP.generate({n, fs, f: 125, f2: 1000, amp2: 0.8, noise: 0.15});
  const sections = design(fs, 'low', cutoff, 1000, order);
  const before = DSP.spectrum(input, fs, 'hann');
  const after = DSP.spectrum(apply(input, sections), fs, 'hann');
  return [125, 1000].map(hz => {
    const bin = hz * n / fs;
    const input = before[bin].a, filtered = after[bin].a;
    return {hz, input, filtered, changeDb: 20 * Math.log10(filtered / input),
      expectedDb: 20 * Math.log10(response(sections, fs, hz).magnitude)};
  });
}

function renderChart(rows) {
  const width = 380, left = 145;
  const bars = rows.map(({hz, input, filtered, changeDb}, i) => {
    const y = 100 + i * 92;
    return [
      `<text x="24" y="${y + 27}" class="frequency">${hz.toLocaleString('en-US')} Hz</text>`,
      ...[[input, '#64748b', 0, 'Input'], [filtered, '#0369a1', 24, 'Filtered']].map(([value, color, dy, label]) => {
        const len = value * width, top = y + dy;
        return `<rect x="${left}" y="${top}" width="${len.toFixed(1)}" height="17" rx="3" fill="${color}"/><text x="${(left + len + 8).toFixed(1)}" y="${top + 14}">${label} ${value.toFixed(3)}</text>`;
      }),
      `<text x="145" y="${y + 64}" class="gain">Change: ${changeDb.toFixed(2)} dB</text>`
    ].join('\n');
  }).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 310" role="img" aria-labelledby="title" aria-describedby="description">
<title id="title">Measured Filter demo tone amplitudes</title>
<desc id="description">A second-order digital low-pass filter preserves most of the 125 Hz tone and strongly attenuates the 1,000 Hz tone. The accompanying table gives exact values.</desc>
<style>text{font:16px system-ui,sans-serif;fill:#0f172a}.title{font-weight:700;font-size:23px}.frequency{font-weight:700}.gain,.muted{fill:#334155}</style>
<rect x="0" y="0" width="720" height="310" rx="14" fill="#f1f5f9"/>
<text x="24" y="38" class="title">One filter, two tones</text>
<text x="24" y="64" class="muted">FFT peak amplitude · synthetic input · 250 Hz low-pass</text>
${bars}
<path d="M145 273H525m-380-4v8m190-8v8m190-8v8" stroke="#475569" fill="none"/>
<text x="145" y="296" text-anchor="middle">0</text><text x="335" y="296" text-anchor="middle">0.5</text><text x="525" y="296" text-anchor="middle">1.0</text>
</svg>\n`;
}

if (require.main === module) {
  const rows = measureFilterDemo();
  if (process.argv.includes('--write-chart')) {
    fs.writeFileSync(path.join(__dirname, '../docs/assets/diagrams/filter-demo-evidence.svg'), renderChart(rows));
  } else {
    console.table(rows);
  }
}

module.exports = {measureFilterDemo, renderChart};
