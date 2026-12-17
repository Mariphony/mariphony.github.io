# Chapter 4: Physics-Informed Marine Bioacoustic AI (`mariphony-ai`)

## 1. The Gap

Applying off-the-shelf terrestrial audio models or classical ecoacoustic indices (ACI, ADI, NDSI) to ocean hydrophone recordings fails in three systematic ways: (1) impulsive snapping-shrimp choruses and broadband vessel cavitation inflate biodiversity indices, (2) hydrophone sensitivity differences and ocean-basin propagation / pH shifts cause severe out-of-domain accuracy collapse, and (3) standard neural classifiers output overconfident raw softmax logits on novel "mystery sounds," misleading ecological surveys.

## 2. The Scientific & Mathematical Why

### Per-Channel Energy Normalization (PCEN) & Physics Domain Augmentation
Log-mel spectrograms are sensitive to stationary background gain shifts across basins and hydrophones. Following **Lostanlen et al. (2019)**, `PCEN` applies causal automatic gain control + root compression per frequency channel:

$$
\text{PCEN}(t, f) = \left( \frac{E(t, f)}{(\varepsilon + M(t, f))^{\alpha}} + \delta \right)^{r} - \delta^{r}, \qquad M(t, f) = (1 - s)\,M(t - 1, f) + s\,E(t, f)
$$

Paired with `PhysicsDomainAugment` (which injects `mariphony-physics` spherical/cylindrical spreading, pH-shifted Francois–Garrison absorption, and Wenz wind coloration during training), the encoder learns propagation-invariant representations.

### Scale-Invariant SDR (SI-SDR) for 3-Stem Source Separation
To prevent impulsive snapping shrimp or shipping noise from contaminating biodiversity metrics, `AcousticStemSeparator` decomposes mixtures into three nonnegative soft-masked stems (`biophony`, `geophony`, `anthrophony`) summing strictly to the observed mixture. Separation quality is benchmarked using **Scale-Invariant Signal-to-Distortion Ratio (SI-SDR)** (Le Roux et al., 2019):

$$
\mathbf{s}_{\text{target}} = \frac{\langle \hat{\mathbf{s}}, \mathbf{s} \rangle}{\|\mathbf{s}\|^2}\mathbf{s}, \qquad \mathbf{e}_{\text{noise}} = \hat{\mathbf{s}} - \mathbf{s}_{\text{target}}, \qquad \text{SI-SDR} = 10 \log_{10} \frac{\|\mathbf{s}_{\text{target}}\|^2}{\|\mathbf{e}_{\text{noise}}\|^2}
$$

![3-Stem SI-SDR source separation benchmark and acoustic meteorology MAE](../assets/separation_sisdr_benchmark.png)

### Post-Hoc Temperature Scaling & MC-Dropout OOD Detection
Deep classifiers are systematically overconfident. Following **Guo et al. (2017)**, `TemperatureScaler` fits a single scalar $T > 0$ on held-out validation logits $\mathbf{z}$ by minimizing Negative Log-Likelihood (NLL) via bounded convex 1D optimization (`scipy.optimize.minimize_scalar`), preserving top-1 accuracy while minimizing Expected Calibration Error (ECE):

$$
\hat{\mathbf{p}} = \text{softmax}(\mathbf{z} / T), \qquad \text{ECE} = \sum_{b=1}^{B} \frac{|B_b|}{N} \left|\text{acc}(B_b) - \text{conf}(B_b)\right|
$$

At inference time, `mc_dropout_predict` runs $S$ stochastic MC-Dropout forward passes through `FoundationModel`'s transformer dropout layers, decomposing total predictive entropy into aleatoric and epistemic (mutual-information) uncertainty:

$$
I[y; \mathbf{w} \mid \mathbf{x}] = H\!\left[\frac{1}{S}\sum_{s=1}^{S}\mathbf{p}_s\right] - \frac{1}{S}\sum_{s=1}^{S} H[\mathbf{p}_s]
$$

Samples exceeding normalized predictive entropy or epistemic uncertainty thresholds are automatically flagged `is_ood_mystery = True` for human review in `mariphony-vault`.

![Reliability diagram showing Temperature Scaling ECE reduction and MC-Dropout OOD entropy](../assets/benchmark_calibration_reliability.png)

### Passive Acoustic Density & Acoustic Meteorology
- **Density estimation (`analytics/density.py`):** Implements the conjugate Gamma–Poisson cue-counting posterior following **Marques et al. (2013)** ($\hat{D} = \frac{n(1 - \hat{c})}{\hat{P} \, \hat{r} \, T \, A_{\text{eff}}}$) with exact 95% credible intervals.
- **Acoustic meteorology (`analytics/met_cryo.py`):** Inverts the **Wenz (1962)** rule-of-fives wind spectrum ($0.5\text{–}5\,\text{kHz}$, $2.5\text{–}40\,\text{kn}$) and locally calibrated **Nystuen (1986)** rainfall power law ($\text{SPL} = a_0 + b\log_{10} R$).

![Wenz wind-noise curves and 3-stem separation energy breakdown](../assets/wenz_meteorology_inversion.png)

## 3. The Engineering Mechanism

- `models/foundation.py`: Patch-masked spectrogram autoencoder (`FoundationModel`) with dynamic sinusoidal positions, ONNX-safe self-attention, taxon classifier, normalized embedding, and biodiversity head.
- `models/calibration.py`: `TemperatureScaler`, `expected_calibration_error`, and `mc_dropout_predict` wired directly into `POST :8002/v1/inference/annotations`.
- `benchmarks/runner.py` & `cli.py`: `mariphony-ai benchmark` integrating `mariphony-vault` dataset connectors (`reefset`, `shipsear`, `watkins`) and HMD/PCEN inputs to report macro F1, AUROC, ECE, SI-SDR, and meteorology MAE.
- `benchmarks/checkpoint.py`: Versioned zero-pickle `.safetensors` (or `.pt`) checkpoints paired with `.card.json` model cards and SHA-256 tamper verification.
- `export/edge_onnx.py`: Dynamic INT8 quantized ONNX export verified against PyTorch inference for `mariphony-hw`.

## 4. Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| Standard raw-logit softmax output | Produces overconfident false positives on novel ocean sounds; Temperature Scaling + MC-Dropout provides calibrated probabilities and OOD flagging with minimal overhead ([ADR-006](../adrs/ADR-006-pcen-calibration.md)). |
| Pickle-only `.pt` checkpoints | Arbitrary code execution risk when sharing community weights; `.safetensors` + SHA-256 model cards guarantee safe, reproducible loading. |

## 5. Code Traceability

- `mariphony-ai/src/mariphony_ai/augment/physics_augment.py` — `PCEN`, `PhysicsDomainAugment`
- `mariphony-ai/src/mariphony_ai/models/foundation.py`, `separator.py`, `calibration.py`
- `mariphony-ai/src/mariphony_ai/benchmarks/runner.py`, `checkpoint.py`, `cli.py`
- `mariphony-ai/src/mariphony_ai/analytics/density.py`, `indices.py`, `met_cryo.py`
- `mariphony-ai/api/main.py` — `POST /v1/inference/annotations` returning calibrated probabilities, `epistemic_uncertainty`, and `is_ood_mystery`.

## 6. Assumptions & Limits

- `v0.2.0` ships the complete training, calibration, checkpointing, and benchmarking architecture verified on deterministic offline fixtures; **pretrained multi-basin field weights are not bundled in `v0.2.0`** (the API explicitly returns HTTP 503 when `MARIPHONY_AI_CHECKPOINT` is unset rather than emitting random predictions; see [ADR-010](../adrs/ADR-010-limitations-and-roadmap.md)).
- Wenz wind inversion is strictly restricted to $0.5\text{–}5\,\text{kHz}$ and $2.5\text{–}40\,\text{kn}$; rainfall inversion requires local gauge calibration.
