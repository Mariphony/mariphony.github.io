# ADR-003: ISO 18405 & Hybrid Millidecade Spectra as Canonical Representation

- **Status:** Accepted
- **Date:** 2026-12-16

## Context
Marine acoustic repositories often store unlabeled dB values or arbitrary FFT bin widths, causing 120 dB (pressure) or 180 dB (particle velocity) reference mismatches and preventing cross-observatory comparison with NOAA SoundCoop and MBARI ADEON archives.

## Decision
Adopt **ISO 18405:2017** standardized acoustic quantities (`standards/iso18405.py`) and **Hybrid Millidecade Spectra (HMD)** (`1 Hz` bins $\le 435\,\text{Hz}$, logarithmic millidecade bands above; `schemas/hmd.py`) as canonical data exchange representations in `mariphony-spec` and `mariphony-vault`.

## Alternatives Considered
1. **Unvalidated float arrays with free-text unit strings:** Error-prone and impossible to convert automatically.
2. **One-third octave bands only:** Insufficient low-frequency resolution for baleen whale and narrowband tonal diagnostics.

## Consequences
- Automated unit validation and exact decibel offsets eliminate silent reference-value bugs.
- `mariphony-vault` HMD exports align directly with NOAA NCEI SoundCoop and MBARI workflows.
