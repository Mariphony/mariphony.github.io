# Chapter 6: Multi-Taxa Policy, Auditory Weighting & Conservation (`mariphony-policy`)

## 1. The Gap

Legacy marine noise regulations focus almost exclusively on acute marine-mammal Permanent Threshold Shift (PTS) pressure thresholds. They neglect (1) the updated **NOAA / NMFS (2024) Technical Guidance Version 3.0 (NMFS-OPR-71)** frequency-weighting filters and Auditory Injury (`AUD INJ`) limits, (2) **particle acceleration** limits for fishes and benthic invertebrates (Popper & Hawkins, 2018), (3) **chronic communication-space masking**, (4) strict behavioral ceilings for deep-diving beaked whales (*Ziphiidae*), and (5) quantitative statistical validation for coral reef acoustic restoration (Gordon et al., 2019).

## 2. The Scientific & Mathematical Why

### Auditory Frequency-Weighting Functions $W_{\text{aud}}(f)$
Both **Southall et al. (2019)** and **NOAA / NMFS (2024) v3.0 (NMFS-OPR-71)** define the auditory frequency-weighting gain (in dB) for five marine mammal hearing groups (`LF`, `HF`, `VHF`, `PCW`, `OCW`) as:

$$
W_{\text{aud}}(f) = C + 10 \log_{10} \left\{ \frac{(f / f_1)^{2a}}{\left[1 + (f / f_1)^2\right]^{a} \left[1 + (f / f_2)^2\right]^{b}} \right\}
$$

where $f$ is frequency in kHz, $a$ and $b$ govern the low- and high-frequency rolloff slopes ($b = 2.0$ in Southall 2019; $b = 5.0$ in NMFS 2024 v3.0), $f_1, f_2$ are group cutoff frequencies, and $C$ normalizes the passband peak to $0\,\text{dB}$. Integrating weighted band levels $L_i + W_{\text{aud}}(f_i)$ over exposure duration $T \le 86{,}400\,\text{s}$ gives the 24-hour weighted Sound Exposure Level $L_{E,p,24\text{h}}$ (`SEL_24h`), screened alongside unweighted zero-to-peak pressure $L_{p,0\text{-pk}}$ for impulsive sources.

![NOAA/NMFS 2024 v3.0 and Southall 2019 auditory weighting curves for LF, HF, VHF, PCW, and OCW](../assets/auditory_weighting_curves.png)

### Rulebook `2026.1`: Multi-Taxa Pressure + Particle Motion + Masking
`thresholds/rulebook.py` screens every scenario across **8 taxonomic groups** (`low_frequency_cetacean`, `mid_frequency_cetacean`, `high_frequency_cetacean`, `ziphiidae`, `teleost_swim_bladder`, `teleost_no_swim_bladder`, `benthic_invertebrate`, `pelagic_larvae`), evaluating SPL rms, SPL peak, cumulative SEL, particle acceleration ($\text{dB re } 1\,\mu\text{m/s}^2$), *Ziphiidae* behavioral ceilings, and active communication-space loss:

$$
\text{Loss}_{\%} = 100 \left(1 - 10^{-d \, \Delta L / n}\right), \qquad d = 2,\; n = 15
$$

![Multi-taxa threshold matrix comparing pressure, particle motion, and communication masking](../assets/multitaxa_threshold_matrix.png)

### Whale-Safe Vessel Slowdowns & Coral Reef BACI Enrichment
- **Vessel slowdown corridors (`maritime/routing.py`):** Following **Ross (1976)** and **MacGillivray et al. (2019)**, slowing commercial vessels from $v_0$ to $v$ reduces broadband radiated source level by $\Delta \text{SL} \approx 60 \log_{10}(v_0 / v)$ (e.g., slowing from $18\,\text{kn}$ to $11\,\text{kn}$ saves $\sim 12.8\,\text{dB}$), scored against IMO MEPC guidance with GeoJSON slowdown polygons.
- **Coral reef acoustic enrichment (`restoration/enrichment.py`):** Uses `mariphony-physics` spherical-wave particle acceleration to place speakers strictly outside the near-field distortion radius ($10\log_{10}(1 + 1/(kr)^2) \le 3\,\text{dB}$) and validates multi-period fish recruitment recovery via Before–After–Control–Impact (BACI) difference-in-differences $t$-tests (Gordon et al., 2019).

![Vessel speed slowdown vs broadband source-level reduction curve](../assets/ross_speed_noise_curve.png)

## 3. The Engineering Mechanism

- `thresholds/weighting.py`: Exact `auditory_weighting_db`, `compute_weighted_sel_24h_db`, and `evaluate_weighted_spectrum` for both `NMFS_2024_V3` and `SOUTHALL_2019`.
- `thresholds/rulebook.py`: Immutable, versioned `AcousticRulebook` (`2026.1`) and `evaluate_exposure(..., spectrum=...)`.
- `maritime/routing.py`, `eia/generator.py`, `restoration/enrichment.py`: Dynamic routing, Jinja2 Markdown/HTML Environmental Impact Assessment rendering, and BACI statistical tracking.
- `examples/case_studies/`: Three reproducible scientific case studies (`01_shipping_slowdown_corridor.py`, `02_deep_sea_mining_eia.py`, `03_coral_reef_enrichment_baci.py`) with generated Markdown reports.
- FastAPI service (`:8004`) exposes `/v1/thresholds/evaluate`, `/v1/maritime/slowdown-corridor`, `/v1/eia/generate`, and `/v1/restoration/plan-and-track`.

## 4. Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| Unweighted broadband SPL screening only | Over-predicts low-frequency risk for VHF porpoises while under-protecting LF baleen whales; frequency weighting is mandatory under NMFS 2024 v3.0 and Southall 2019 ([ADR-007](../adrs/ADR-007-dual-regulatory-engine.md)). |
| Static PDF regulatory templates | Non-machine-readable and disconnected from live propagation and PCoD outputs. |

## 5. Code Traceability

- `mariphony-policy/src/mariphony_policy/thresholds/weighting.py`, `rulebook.py`
- `mariphony-policy/src/mariphony_policy/maritime/routing.py`
- `mariphony-policy/src/mariphony_policy/eia/generator.py`
- `mariphony-policy/src/mariphony_policy/restoration/enrichment.py`
- `mariphony-policy/examples/case_studies/` — 3 verified reproducible scripts; 57 passing unit & API tests.

## 6. Assumptions & Limits

- Rulebook `2026.1` particle-motion and communication-masking thresholds are research-grounded screening limits designed to surface multi-taxa risks; statutory permitting requires jurisdiction-specific regulator sign-off.
- The $60\log_{10}(v_0/v)$ cavitation speed-scaling law applies primarily above propeller cavitation inception speed ($\sim 8\text{–}10\,\text{kn}$); below cavitation inception, machinery noise dominates.
