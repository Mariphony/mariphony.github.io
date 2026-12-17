# ADR-010: Honest `v0.2.0` Scientific Limitations & Roadmap to Field-Trained `v1.0`

- **Status:** Accepted
- **Date:** 2026-12-16

## Context
Research software loses credibility when synthetic benchmarks, host-simulated firmware, or screening-level ecological presets are presented as field-validated operational deployments.

## Decision
Document every `v0.2.0` boundary transparently across code, API responses, and this whitepaper, and define concrete milestones to `v1.0`:

| Domain | Honest `v0.2.0` Boundary | Milestone to Field-Validated `v1.0` |
| :--- | :--- | :--- |
| **AI Weights (`mariphony-ai`)** | Architecture, PCEN/HMD pipeline, Temperature Scaling, MC-Dropout OOD, and `safetensors` checkpointing are verified on offline fixtures; no pretrained multi-basin field weights are bundled (`503` when `MARIPHONY_AI_CHECKPOINT` is unset). | Train and publish open `safetensors` weights on ReefSet, ShipsEar, Watkins, and NOAA SoundCoop with published cross-basin F1/AUROC/ECE/SI-SDR tables. |
| **Propagation (`mariphony-physics`)** | 2D cylindrically symmetric Gaussian beams & fluid-bottom Pekeris modes. | Add 3D horizontal refraction, elastic shear-wave seabed reflection, and parabolic-equation (PE) cross-benchmarks. |
| **Hardware (`mariphony-hw`)** | KiCad 8 schematic/PCB, SPICE AFE, OpenSCAD housings, GUM uncertainty, and host-verified C11 DMA HAL stubs. | Fabricate Rev 1 PCB, bind STM32U5/ESP32-S3 SPI/DMA peripherals, execute wet-tank traceable calibration + pressure-chamber proof test. |
| **Ecology & Policy (`twin`, `policy`)** | Screening-level taxon presets and Rulebook `2026.1` screening thresholds. | Ingest live regional AIS feeds, stock-specific demographic priors, and jurisdiction-specific statutory templates. |

## Consequences
- Reviewers, oceanographers, and regulators can immediately distinguish verified mathematical/engineering components from upcoming field-validation milestones.
