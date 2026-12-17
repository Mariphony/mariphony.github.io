# ADR-001: 8-Repository Ecosystem vs. Monorepo

- **Status:** Accepted
- **Date:** 2026-12-16

## Context
Mariphony spans four distinct engineering disciplines with incompatible toolchains and licensing requirements: pure-Python schemas/physics, PyTorch/ONNX deep learning, C11/KiCad/OpenSCAD open hardware (`CERN-OHL-S v2`), and a React/Three.js/MapLibre web cockpit.

## Decision
Partition the ecosystem into **8 focused repositories** under the `Mariphony` GitHub organization with a strict topological DAG: `mariphony-spec` → `mariphony-physics` → `mariphony-vault` → `{mariphony-ai, mariphony-twin, mariphony-policy, mariphony-hw}` → `mariphony-studio`.

## Alternatives Considered
1. **Single monorepo:** Simplifies cross-cutting refactors, but forces hardware engineers or policy analysts to install PyTorch/Node toolchains and mixes `CERN-OHL-S v2` hardware copyleft with permissive `Apache-2.0` software.
2. **Micro-packages per module (20+ repos):** Excessive dependency and release-management overhead.

## Consequences
- Lightweight consumers can install `mariphony-spec` or `mariphony-physics` without pulling PyTorch or Node.js.
- Each repository has fast, independent GitHub Actions CI (`20s–70s`) and clean semantic release tags (`v0.2.0`).
- Cross-repo changes require topological `uv lock --upgrade-package` updates.
