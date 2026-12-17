# Architecture Decision Records (ADRs)

Every major structural, scientific, and engineering choice in the **Mariphony** ecosystem is recorded in standard *Context → Decision → Alternatives Considered → Consequences* format.

| ID | Decision Title | Status | Scope |
| :--- | :--- | :--- | :--- |
| **[ADR-001](ADR-001-ecosystem-vs-monorepo.md)** | 8-Repository Ecosystem vs. Monorepo | Accepted | Ecosystem |
| **[ADR-002](ADR-002-uv-and-strict-typing.md)** | `uv`, Git Sources & Strict Static Typing (`mypy` + `ruff`) | Accepted | Python Repos |
| **[ADR-003](ADR-003-iso18405-and-hmd.md)** | ISO 18405 & Hybrid Millidecade Spectra as Canonical Representation | Accepted | `spec`, `vault` |
| **[ADR-004](ADR-004-pure-python-solvers.md)** | Pure-Python/SciPy Ray Tracer & Pekeris Solver vs. External Fortran Binaries | Accepted | `physics`, `twin` |
| **[ADR-005](ADR-005-zarr-stac-storage.md)** | Chunked Zarr + STAC vs. Raw WAV / Relational BLOBs | Accepted | `vault` |
| **[ADR-006](ADR-006-pcen-calibration.md)** | PCEN + Physics Augmentation + Temperature Scaling for Domain Shift | Accepted | `ai` |
| **[ADR-007](ADR-007-dual-regulatory-engine.md)** | Dual Pressure + Particle Motion Regulatory Engine (NMFS 2024 + Popper/Hawkins) | Accepted | `policy` |
| **[ADR-008](ADR-008-c11-hardware-telemetry.md)** | Portable C11 Core + 50-Byte Binary Telemetry + KiCad S-Expression Hardware | Accepted | `hw` |
| **[ADR-009](ADR-009-instrument-ui.md)** | Zero-Animation Dark Instrument UI vs. Python Dashboard Wrappers | Accepted | `studio` |
| **[ADR-010](ADR-010-limitations-and-roadmap.md)** | Honest `v0.2.0` Scientific Limitations & Roadmap to Field-Trained `v1.0` | Accepted | Ecosystem |
