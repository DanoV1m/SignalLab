# Filter before reducing the sample rate

**Design question:** Can a low-pass filter recover the wanted tone after an interferer has already aliased to the same frequency?

## Reproduce the experiment

From the repository root with Node.js 22 or newer:

```sh
node scripts/anti-alias-evidence.cjs
node scripts/anti-alias-evidence.cjs --write-chart
```

The experiment starts with two phase-aligned cosines at 8,192 samples/s: a wanted 128 Hz tone with amplitude 1 and an 896 Hz interferer with amplitude 0.75. Taking every eighth sample gives 1,024 samples/s and a Nyquist frequency of 512 Hz. The 896 Hz tone folds to `1024 - 896 = 128 Hz`. Its decimated samples match a 128 Hz cosine of amplitude 0.75 to about `1.1e-12` in this floating-point calculation.

Three paths share the same input and measurement window. The two filtering paths use a fourth-order digital Butterworth low-pass with a 256 Hz cutoff, designed for the rate at which it runs. Each path discards the first second, then measures the coherent 128 Hz FFT bin over one second with a rectangular window.

## What SignalLab measured

![The folded interferer is −2.50 dBc with no prefilter or with filtering afterward, and −47.30 dBc when filtering before decimation.](../assets/diagrams/anti-alias-evidence.svg)

| Path | Wanted component | Folded interferer | Mixed signal at the bin | Interferer relative to wanted |
| --- | ---: | ---: | ---: | ---: |
| No prefilter | 1.0000 | 0.7500 | 1.7500 | −2.50 dBc |
| Filter after decimation | 0.9996 | 0.7497 | 1.7492 | −2.50 dBc |
| Filter before decimation | 0.9981 | 0.0043 | 1.0016 | −47.30 dBc |

Component amplitudes come from separate runs through the same linear path. The mixed-signal column is measured on the combined input; it is not a sum of magnitudes because filtering can change relative phase.

Once the tones share a bin, a post-filter attenuates them by the same factor, leaving the −2.50 dBc ratio unchanged. Filtering before decimation keeps the wanted component near 1 and lowers the folded component to about 0.0043, a 44.80 dB improvement in relative rejection for this example.

This is a digital simulation of software decimation on synthetic samples. It does not demonstrate an analog filter, ADC, microphone, or measured hardware response.
