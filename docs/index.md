# Mariphony — Scientific Whitepaper, Mathematical Reference & Architecture

![Mariphony — Open-Source Full-Stack Marine Bioacoustics & Ocean Sound Research Platform](assets/hero-banner.svg)

> **Version `v0.2.0` — Research Gold Standard Technical Monograph**  
> Complete scientific rationale, mathematical derivations, code traceability, and Architecture Decision Records (ADRs) for the 8-repository [Mariphony](https://github.com/Mariphony) open-source marine bioacoustics ecosystem.

---

## Executive Thesis: Why Marine Bioacoustics Needs a Full-Stack Engineering Platform

Sound is the primary sensory modality in the ocean: while sunlight attenuates within tens to hundreds of meters, low-frequency acoustic waves propagate across entire ocean basins (Duarte et al., 2021; Tyack et al., 2023). Yet modern marine bioacoustics suffers from **eight tightly coupled structural gaps** that prevent observations from translating into reproducible ocean science and enforceable conservation policy:

1. **Marine-mammal & pressure-only bias:** Legacy instrumentation and regulations treat underwater sound exclusively as scalar acoustic pressure ($L_p$), ignoring the fact that all teleost fishes and marine invertebrates detect **acoustic particle motion** ($\mathbf{u}, \mathbf{a}$) rather than pressure alone (Nedelec et al., 2016; Popper & Hawkins, 2018).
2. **Unquantified laboratory tank artifacts:** Small-tank bioacoustic experiments routinely ignore pressure-release air–water boundaries, standing-wave eigenmodes, and the Schroeder cutoff frequency, creating severe pressure-to-particle-motion distortions that invalidate ecological extrapolation (Rogers et al., 2016).
3. **Fragmented metadata & silent dB-reference errors:** Datasets mix inconsistent decibel references ($\text{dB re } 1\,\mu\text{Pa}^2$ vs. $1\,\text{Pa}^2$, unweighted vs. auditory-weighted, linear FFTs vs. millidecade spectra) without machine-validated ISO 18405:2017 provenance.
4. **Offline WAV silos & civilian/defense data barriers:** Petabytes of hydrophone recordings sit trapped in monolithic WAV drives or behind naval classification walls due to narrowband machinery tonals and exact sensor coordinates.
5. **Domain-shifted, overconfident ML models:** Terrestrial audio models and classical ecoacoustic indices (ACI, ADI, NDSI) break underwater under snapping-shrimp impulses, vessel cavitation, and shifting seawater pH/propagation, while emitting uncalibrated raw logits on uncataloged biological "mystery sounds" (Parsons et al., 2022).
6. **Unmapped non-AIS "dark fleets" & emerging ocean industries:** AIS-only noise maps miss coastal small fishing and recreational craft, while emerging noise sources (deep-sea nodule mining plumes, floating offshore wind mooring snaps, aquaculture deterrents) lack range-dependent propagation footprints (Williams et al., 2022).
7. **Outdated PTS-only regulation disconnected from population dynamics:** Regulatory screenings stop at acute hearing injury while omitting chronic communication-space masking, *Ziphiidae* behavioral ceilings, multi-stressor food-web cascades, and bioenergetic Population Consequences of Disturbance (PCoD) sensitivity (Pirotta et al., 2018; Southall et al., 2019; NMFS, 2024).
8. **Prohibitive hardware cost ($5k–$20k+):** Commercial recorders exclude Global South and coastal community networks from synchronized 4-channel pressure + 3-axis vector sensing with metrological calibration uncertainty (JCGM 100:2008).

**Mariphony closes all eight gaps as one strictly typed, unit-tested, end-to-end stack.**

---

## Ecosystem Architecture

![Mariphony v0.2.0 8-Repository Ecosystem Architecture](assets/ecosystem-architecture.svg)

---

## Chapter Map

| Chapter | Repository | Core Scientific & Mathematical Scope |
| :--- | :--- | :--- |
| **[1. Standards & Ontology](chapters/01-standards-and-ontology.md)** | `mariphony-spec` | ISO 18405:2017 reference quantities, Hybrid Millidecade Spectra (HMD, 435 Hz crossover), Ocean Sound EOV schemas, `BIO/GEO/ANT` ontology |
| **[2. Underwater Physics](chapters/02-underwater-physics.md)** | `mariphony-physics` | Mackenzie (1981), Francois–Garrison (1982) pH absorption, $1/kr$ near-field particle motion, tank eigenmodes, 2D Gaussian beam ray tracer & Pekeris modes |
| **[3. Data Vault & Sanitizer](chapters/03-data-vault-and-sanitizer.md)** | `mariphony-vault` | Chunked Zarr/STAC spectrogram pyramids, HMD converter, `DEFENSE_SANITIZED` zero-phase notch scrubbing, 5 open archive connectors |
| **[4. Physics-Informed AI](chapters/04-physics-informed-ai.md)** | `mariphony-ai` | PCEN front-end, physics domain augmentation, Masked Spectrogram SSL, 3-stem SI-SDR separation, Temperature Scaling + MC-Dropout OOD, Wenz/Nystuen meteorology |
| **[5. Ocean Digital Twin](chapters/05-ocean-digital-twin.md)** | `mariphony-twin` | AIS CSV/GeoJSON ingest + Wales–Heitmeyer/Ross SL, non-AIS noise gap, ray-traced industrial footprints, PCoD + Saltelli Sobol $S_i/S_{Ti}$, 4-tier food-web cascade |
| **[6. Policy & Conservation](chapters/06-policy-and-conservation.md)** | `mariphony-policy` | NMFS (2024) v3.0 & Southall (2019) auditory weighting $W_{\text{aud}}(f)$, Rulebook `2026.1`, vessel slowdown corridors, automated EIA, BACI coral reef enrichment |
| **[7. Open Hardware & Metrology](chapters/07-open-hardware-and-metrology.md)** | `mariphony-hw` | `<$250` 4-channel KiCad 8 node, Lamé/von Mises/buckling pressure vessels, power endurance, C11 DMA HAL + 50-byte CRC-16 packet, JCGM 100:2008 GUM uncertainty |
| **[8. Instrumentation UI](chapters/08-instrumentation-ui.md)** | `mariphony-studio` | Decoupled 5-API FastAPI (`:8000`–`:8004`) + React/TypeScript/Three.js/ECharts/MapLibre `#09090B` zero-animation instrument cockpit |
| **[ADRs (`ADR-001`–`ADR-010`)](adrs/index.md)** | Ecosystem-wide | Architectural trade-offs, rejected alternatives, and honest `v0.2.0` limitations & roadmap to field-trained `v1.0` |
| **[References & BibTeX](references.md)** | Master bibliography | Verified peer-reviewed citations, clickable DOIs, downloadable `references.bib`, and `CITATION.cff` guide |
