# ADR-004: Pure-Python/SciPy Ray Tracer & Pekeris Solver vs. External Fortran Binaries

- **Status:** Accepted
- **Date:** 2026-12-16

## Context
Classical ocean propagation codes (`BELLHOP`, `KRAKEN`, `RAM`) are written in Fortran and rely on legacy fixed-format `.env`/`.shd` text files, complicating Windows/Linux/macOS wheel installation, Docker builds, and programmatic FastAPI integration.

## Decision
Implement pure-Python/NumPy/SciPy solvers for **2D Gaussian Beam Ray Tracing** (`ray_tracer.py`) and **Pekeris Waveguide Normal Modes** (`pekeris.py`) in `mariphony-physics`, verified directly against analytical & Jensen et al. (2011) benchmarks (`tests/test_benchmarks_jensen.py`).

## Alternatives Considered
1. **Wrapping `arlpy` + external `bellhop.exe` binary:** Breaks clean `uv sync` installs on CI runners without Fortran compilers or manual binary downloads.
2. **Geometric spreading ($20\log_{10}r$) only:** Physically inadequate for deep-water SOFAR channels, thermoclines, and shallow-water waveguides.

## Consequences
- Zero external compiler dependencies; `mariphony-physics` runs identically in CI, Docker, and `mariphony-twin`.
- Trade-off: Large-scale 3D elastic or parabolic-equation (PE) runs remain faster in compiled C++/Fortran; our modular API allows plugging in compiled backends later without breaking schemas.
