# Chapter 1: Standards, Units & Multi-Taxa Ontology (`mariphony-spec`)

![Mariphony Ocean Sound EOV Schema Architecture](../assets/eov_schema_architecture.png)

## 1. The Gap

Ocean acoustics datasets routinely fail interoperability audits for three reasons: (1) ambiguous decibel references (e.g., conflating $\text{dB re } 1\,\mu\text{Pa}^2$ with $\text{dB re } 1\,\text{Pa}^2$ introduces a silent **120 dB** error, and mixing particle velocity $\text{dB re } 1\,(\text{nm/s})^2$ with $(\text{m/s})^2$ introduces a **180 dB** error), (2) incompatible spectral bin grids across multi-year observatories, and (3) marine-mammal-centric taxonomies that cannot represent vocal teleost fishes, benthic crustaceans, larval stages, or uncataloged biological "mystery sounds" (Parsons et al., 2022; Tyack et al., 2023).

## 2. The Scientific & Mathematical Why

### ISO 18405:2017 Standardized Quantities
ISO 18405:2017 defines underwater acoustic level quantities strictly in terms of **mean-square field quantities** relative to fixed SI reference values:

$$
L_p = 10 \log_{10} \left( \frac{\overline{p^2}}{p_0^2} \right), \quad p_0^2 = 1\,\mu\text{Pa}^2 = 10^{-12}\,\text{Pa}^2
$$

$$
L_E = 10 \log_{10} \left( \frac{\int_{t_1}^{t_2} p^2(t)\,\mathrm{d}t}{E_0} \right), \quad E_0 = 1\,\mu\text{Pa}^2\cdot\text{s} = 10^{-12}\,\text{Pa}^2\cdot\text{s}
$$

$$
L_u = 10 \log_{10} \left( \frac{\overline{u^2}}{u_0^2} \right), \quad u_0^2 = 1\,(\text{nm/s})^2 = 10^{-18}\,(\text{m/s})^2
$$

$$
L_a = 10 \log_{10} \left( \frac{\overline{a^2}}{a_0^2} \right), \quad a_0^2 = 1\,(\mu\text{m/s}^2)^2 = 10^{-12}\,(\text{m/s}^2)^2
$$

Converting between any accepted unit $u_{\text{from}}$ and the canonical ISO 18405 unit is an exact additive decibel offset $\Delta_{\text{dB}} = 10 \log_{10}(x_{0,\text{from}} / x_{0,\text{canonical}})$, eliminating ad-hoc scaling bugs across downstream physics, AI, and regulatory modules.

### Hybrid Millidecade Spectra (HMD)
A linear 1 Hz FFT from $1\,\text{Hz}$ to $100\,\text{kHz}$ requires $100{,}000$ frequency bins per time slice—prohibitive for multi-year ocean observatories—while pure third-octave bands lose narrowband resolution needed for low-frequency baleen whale calls ($15\text{–}100\,\text{Hz}$) and shipping tonals ($63/125\,\text{Hz}$). Following the NOAA SoundCoop / MBARI ADEON convention (Martin et al., 2021), **Hybrid Millidecade Spectra (HMD)** use:

- **Linear 1 Hz bins** for $f \le f_{\text{cross}} = 435\,\text{Hz}$: center $f_k = k$, edges $[k - 0.5,\; k + 0.5]\,\text{Hz}$.
- **Logarithmic millidecade bands** for $f > 435\,\text{Hz}$: band index $m \in \mathbb{Z}$ with center and edges:

$$
f_c(m) = 10^{m/1000}, \qquad f_{\text{lo}}(m) = 10^{(m - 0.5)/1000}, \qquad f_{\text{hi}}(m) = 10^{(m + 0.5)/1000}
$$

At $f = 435\,\text{Hz}$, the millidecade bandwidth $f_{\text{hi}} - f_{\text{lo}} \approx f_c \frac{\ln 10}{1000} \approx 1.00\,\text{Hz}$, ensuring a continuous, gap-free resolution transition across 5 decades of ocean frequency with $\sim 2{,}800$ bins instead of $100{,}000$.

![Hybrid Millidecade Band Structure showing 1 Hz to millidecade transition at 435 Hz](../assets/hmd_band_structure.png)

## 3. The Engineering Mechanism

- **ISO 18405 Registry (`standards/iso18405.py`):** `ISO18405Quantity`, `ISO18405ReferenceSpec`, and `ISO18405_REGISTRY` encode canonical units, SI reference values, ISO clauses, and exact `unit_offsets_db` conversions, validated at runtime by `AcousticQuantityValue`.
- **HMD Schema & Generator (`schemas/hmd.py`):** `generate_hmd_bands(f_min_hz, f_max_hz, crossover_hz=435.0)` produces exact `HMDBand` intervals, and `HybridMillidecadeSpectrum` validates 2D `(time, frequency)` PSD matrices with NetCDF/Zarr-compatible metadata.
- **Ocean Sound EOV Schemas (`schemas/`):** Strictly typed Pydantic v2 models (`ConfigDict(extra="forbid")`) for `SensorHardwareMetadata`, `CalibrationCurve`, `DeploymentMetadata` (including `LabTankMetadata` and `MultiModalSync`), `RecordingAsset`, and `AcousticAnnotation`, exported to draft JSON Schema via `mariphony-spec` CLI.
- **Multi-Taxa Hierarchical Ontology (`ontology/`):** Structured YAML/JSON tree partitioned into `BIO.*` (explicitly modeling `Ziphiidae`, Mysticeti, Odontoceti, teleost fishes, benthic invertebrates, pelagic larvae, and provisional `BIO.MYSTERY.*` codes), `GEO.*`, and `ANT.*`, verified by `is_valid_code()`.

## 4. Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| Ad-hoc CSV / Pandas dictionaries | No compile-time or runtime unit enforcement; silent typos in column names or dB references propagate undetected into regulatory outputs. |
| Pure third-octave bands only | Too coarse below 200 Hz to separate baleen whale vocalizations from narrowband vessel propeller-blade tonals. |
| Pure 1 Hz linear FFT across full band | ~35× storage and memory overhead at 48–256 kHz sampling rates without acoustic benefit above 1 kHz. |

## 5. Code Traceability

- `mariphony-spec/src/mariphony_spec/standards/iso18405.py` — `ISO18405Quantity`, `ISO18405_REGISTRY`, `convert_level_db`, `db_to_linear_si`, `linear_si_to_db`
- `mariphony-spec/src/mariphony_spec/schemas/hmd.py` — `HMD_DEFAULT_CROSSOVER_HZ = 435.0`, `HMDBand`, `generate_hmd_bands`, `HybridMillidecadeSpectrum`
- `mariphony-spec/src/mariphony_spec/schemas/sensors.py`, `deployment.py`, `recording.py` — EOV metadata models
- `mariphony-spec/src/mariphony_spec/ontology/loader.py` — `is_valid_code`, hierarchical ontology loader
- Verified at **100% branch coverage** across 201 unit tests (`tests/`).

## 6. Assumptions & Limits

- ISO 18405 conversions assume stationary root-mean-square or time-integrated quantities; transient peak-to-peak vs. zero-to-peak conversions depend on waveform symmetry and are never silently approximated.
- HMD integration assumes constant spectral density across sub-band edges; narrowband tonals straddling a millidecade boundary above 435 Hz are energy-conserved across adjacent bins.
