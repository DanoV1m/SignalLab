# Engineering intelligence — mathematical method

The supplied desired frequency must coincide with an interior FFT bin, `k = f_target N / fs`, on supported power-of-two records of 1024–8192 samples. The analysis assumes a stationary coherent record and a nonzero target. It does not infer which signal the user wants to preserve.

The rectangular-window one-sided periodogram assigns power `P[j] = PSD[j] fs/N`. DC is reported separately. Peaks above the relative amplitude threshold (default −40 dBc) are detected as local maxima, with the target bin excluded from competing neighbors. A peak at an integer multiple of the target bin is labelled a harmonic; other peaks are labelled other tones. Nyquist is a single-sided endpoint. Up to 12 peaks are retained, and unassigned spectral power is reported separately.

Candidate filters: bypass, eighth-order Butterworth low/high pass between the target and nearest detected peak on either side, and notch candidates at up to four detected peaks (Q = 4, 20, 80). For each transfer function H the predicted residual-to-target power ratio is:

`R_out = sum(j != k, j > 0, P[j] |H(f_j)|²) / (P[k] |H(f_k)|²)`.

The predicted improvement is `10 log10(R_in / max(R_out, 10^-12))`. The absolute target gain must stay within the configured tolerance (default 1 dB). A recommendation requires at least 3 dB predicted improvement, significant residual power, and at least 80% of residual power assigned to resolved peaks. Otherwise bypass is retained. A numerical prediction floor is explicitly flagged in the JSON report. Neither the floor nor a perfect theoretical notch represents a measured noise floor.

The report includes the target frequency, bin spacing, peak list, candidate parameters, target gain, improvement, eligibility, recommendation and limitations. The UI does not apply the recommendation automatically. It can be reproduced by manually configuring the filter controls. A change in any input invalidates the previous export.

Limitations: spectral leakage, multiple unresolved tones, nonstationarity, unknown desired signals and real-world noise can invalidate these assumptions. Startup transient, phase distortion, DC removal, latency, coefficient quantization and hardware uncertainty are outside the ranking metric. The result is engineering decision support, not a universal optimum or machine-learning model.
