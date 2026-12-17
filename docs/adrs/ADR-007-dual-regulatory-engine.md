# ADR-007: Dual Pressure + Particle Motion Regulatory Engine (NMFS 2024 + Popper/Hawkins)

- **Status:** Accepted
- **Date:** 2026-12-16

## Context
Traditional regulatory tools evaluate only marine-mammal pressure injury (PTS/TTS), omitting the updated NOAA/NMFS (2024) v3.0 auditory weighting curves (`NMFS-OPR-71`) as well as particle-motion impacts on fishes and invertebrates (Popper & Hawkins, 2018) and chronic communication-space masking.

## Decision
Implement a dual-layer regulatory engine in `mariphony-policy`: (1) exact mathematical `W_aud(f)` weighting and `SEL_24h` / `L_p,0-pk` evaluation for **both** NOAA/NMFS (2024) v3.0 and Southall et al. (2019) across `LF`, `HF`, `VHF`, `PCW`, and `OCW` (`thresholds/weighting.py`), and (2) Rulebook `2026.1` screening 8 taxonomic groups across pressure, particle acceleration ($\text{dB re } 1\,\mu\text{m/s}^2$), *Ziphiidae* behavioral ceilings, and communication-space loss.

## Alternatives Considered
1. **Southall (2019) only:** Misses the 2024 NMFS v3.0 steeper high-frequency rolloff ($b = 5.0$) and updated `AUD INJ` terminology.
2. **Pressure-only limits for fishes/invertebrates:** Scientifically invalid for species lacking swim bladders or pressure-transducing anatomy.

## Consequences
- Regulators and EIA authors get side-by-side NMFS 2024 v3.0 and Southall 2019 margins alongside particle-motion compliance in one API call (`POST :8004/v1/thresholds/evaluate`).
