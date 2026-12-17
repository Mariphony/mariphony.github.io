# Chapter 5: Ocean Acoustic Digital Twin (`mariphony-twin`)

## 1. The Gap

Spatial ocean noise maps built exclusively from commercial AIS transponders systematically undercount coastal small fishing craft and recreational boats (the "dark fleet"). Furthermore, emerging ocean industries—deep-sea polymetallic nodule mining (Williams et al., 2022), floating offshore wind turbines with impulsive mooring-line snaps, aquaculture acoustic deterrent devices (ADDs), and AUV/USV swarms—are rarely coupled to range-dependent propagation, bioenergetic population dynamics, or multi-stressor food-web cascades.

## 2. The Scientific & Mathematical Why

### AIS Source-Level Scaling & Non-AIS Dark-Fleet Noise Gap
`vessels/ais_ingest.py` parses standardized AIS CSV and GeoJSON tracks (`MMSI`, position, speed over ground $v$, length $L$, draught $D$, ship type) and estimates monopole spectral source levels via the **Wales & Heitmeyer (2002)** merchant ensemble baseline plus **Ross (1976)** cavitation speed and displacement scaling:

$$
\text{SL}(f, v, L, D) = 230 - 10\log_{10}(f^{3.594}) + 10\log_{10}\!\left[\left(1 + (f/340)^2\right)^{0.917}\right] + 50\log_{10}\!\left(\frac{v_{\text{eff}}}{12}\right) + 20\log_{10}\!\left(\frac{L}{150}\right) + 5\log_{10}\!\left(\frac{D}{8}\right) + \Delta_{\text{type}}
$$

`vessels/non_ais_mapper.py` fuses AIS-predicted PSD grids $L_{\text{AIS}}(x, y)$ with coastal passive-acoustic detections $L_{\text{total}}(x, y)$ to quantify the spatial dark-fleet noise gap $\Delta L(x, y) = \max(0,\, L_{\text{total}} - L_{\text{AIS}})$ in $\text{dB re } 1\,\mu\text{Pa}^2/\text{Hz}$.

### Emerging Industrial Footprints (Analytical & 2D Ray-Traced)
`sources/emerging_noise.py` models four under-regulated industrial source classes (`DeepSeaMiningSource` combining seafloor collector + vertical riser + midwater dewatering plume per Williams et al., 2022; `FloatingOffshoreWindSource`; `AquacultureDeterrentSource`; `AutonomousMarineDroneSource`). Each source supports two propagation modes:

- `propagation_mode="analytical"`: Fast geometric spreading + pH-aware Francois–Garrison absorption + spherical-wave particle motion from `mariphony-physics`.
- `propagation_mode="ray_trace"`: Delegates radial Transmission Loss $TL(r, z_{\text{rx}})$ directly to `mariphony-physics`'s 2D Gaussian Beam Ray Tracer (`trace_gaussian_beams`) with Munk, Thermocline, or Isovelocity profiles and range-dependent bathymetry (Jensen et al., 2011).

### Stochastic PCoD & Saltelli Sobol Global Sensitivity ($S_i$, $S_{Ti}$)
Following the **Population Consequences of Disturbance (PCoD)** bioenergetic framework (Pirotta et al., 2018), `ecology/pcod.py` links repeated annual days of acoustic foraging disruption and communication masking to individual energy reserve depletion, exponential juvenile/calf survival and fertility penalties, and 20-year Monte Carlo population trajectories (`mean`, `p05`, `p50`, `p95`, quasi-extinction probability) across four taxon presets (`Ziphiidae`, `baleen_whale`, `vocal_teleost`, `benthic_crustacean`).

![20-year stochastic PCoD population trajectory for Ziphiidae and Baleen Whales](../assets/pcod_population_trajectory.png)

Because bioenergetic parameters carry substantial ecological uncertainty, `ecology/sensitivity.py` implements **Variance-Based Global Sensitivity Analysis** using the **Saltelli et al. (2010)** / Jansen (1999) quasi-Monte Carlo Sobol estimators over design matrices $A, B, AB_i$:

$$
S_i = \frac{\frac{1}{N}\sum_{j=1}^{N} f(B)_j \left(f(AB_i)_j - f(A)_j\right)}{\text{Var}(Y)}, \qquad S_{Ti} = \frac{\frac{1}{2N}\sum_{j=1}^{N} \left(f(A)_j - f(AB_i)_j\right)^2}{\text{Var}(Y)}
$$

where $S_i$ measures the direct first-order variance contribution of parameter $i$ and $S_{Ti} - S_i$ quantifies higher-order nonlinear interactions.

![Sobol first-order S_i and total-effect S_Ti sensitivity indices for PCoD](../assets/pcod_sobol_sensitivity.png)

### Synergistic Multi-Stressor Risk & 4-Tier Food-Web Cascade
`ecology/multi_stressor.py` combines acoustic pressure/particle-motion masking with ocean warming ($+\Delta T$), acidification ($\Delta\text{pH}$), hypoxia (DO decline), and fishing mortality via selectable additive or synergistic interaction matrices, driving a 4-tier coupled Lotka–Volterra / bioenergetic trophic solver (`plankton_larvae -> forage_fish -> benthic_invertebrates -> apex_marine_mammals`).

![4-tier marine food-web biomass cascade under additive vs synergistic stressors](../assets/food_web_cascade.png)

## 3. The Engineering Mechanism

- `vessels/ais_ingest.py` & `vessels/non_ais_mapper.py`: End-to-end AIS CSV/GeoJSON ingestion, Wales–Heitmeyer/Ross source scaling, and GeoJSON / regular grid noise-gap output.
- `sources/emerging_noise.py`: Polymorphic Pydantic v2 discriminated union (`EmergingSource`) with analytical and 2D ray-traced propagation modes.
- `ecology/pcod.py`, `ecology/sensitivity.py`, `ecology/multi_stressor.py`: Vectorized NumPy/SciPy (`scipy.stats.qmc.Sobol`) ecological solvers.
- FastAPI service (`:8003`) exposes `/v1/vessels/non-ais-gap`, `/v1/sources/footprint`, `/v1/ecology/pcod`, `/v1/ecology/pcod-sensitivity`, and `/v1/ecology/multi-stressor-cascade`.

## 4. Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| One-at-a-time (OAT) local parameter sweeps | Misses nonlinear interactions between disturbance duration and metabolic reserve depletion; Saltelli Sobol indices quantify both $S_i$ and $S_{Ti}$. |
| AIS-only static noise maps | Structurally blind to coastal artisanal and recreational fleets where marine coastal biodiversity is highest. |

## 5. Code Traceability

- `mariphony-twin/src/mariphony_twin/vessels/ais_ingest.py`, `non_ais_mapper.py`
- `mariphony-twin/src/mariphony_twin/sources/emerging_noise.py`
- `mariphony-twin/src/mariphony_twin/ecology/pcod.py`, `sensitivity.py`, `multi_stressor.py`
- `mariphony-twin/tests/test_v02_ais_raytrace_sobol.py` (94% branch coverage across 19 tests).

## 6. Assumptions & Limits

- PCoD life-history presets represent canonical taxon-level parameterizations for scenario screening; stock-specific management requires calibrating baseline survival and fecundity against regional mark–recapture or strandings data.
- The 4-tier food-web cascade models spatially aggregated biomass pools rather than 3D individual-based movement.
