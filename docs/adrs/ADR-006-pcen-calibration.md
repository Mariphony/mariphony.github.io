# ADR-006: PCEN + Physics Augmentation + Temperature Scaling for Domain Shift

- **Status:** Accepted
- **Date:** 2026-12-16

## Context
Ocean hydrophone recordings exhibit strong domain shift across basins, depths, sensor sensitivities, and seawater pH. Standard log-mel classifiers overfit to stationary background noise and produce overconfident false positives on novel "mystery sounds."

## Decision
Standardize `mariphony-ai` on (1) **Per-Channel Energy Normalization (`PCEN`)** (Lostanlen et al., 2019), (2) `PhysicsDomainAugment` coupling `mariphony-physics` propagation/pH shifts, and (3) post-hoc **Temperature Scaling** (Guo et al., 2017) + **MC-Dropout epistemic uncertainty** emitting `is_ood_mystery` flags and `safetensors` + SHA-256 model cards.

## Alternatives Considered
1. **Unnormalized log-mel spectrograms + raw softmax logits:** Fragile across hydrophones and silently overconfident on out-of-distribution sounds.
2. **Full deep ensembles (5–10 models):** Too heavy for edge-aligned development and fast FastAPI inference.

## Consequences
- Calibrated probabilities (lower ECE/NLL) with zero accuracy degradation and explicit `BIO.MYSTERY.*` triage flags.
- `mc_samples=8` adds modest CPU latency during inference while remaining deterministic when seeded.
