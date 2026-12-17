# ADR-002: `uv`, Git Sources & Strict Static Typing (`mypy` + `ruff`)

- **Status:** Accepted
- **Date:** 2026-12-16

## Context
Scientific Python codebases frequently suffer from unreproducible environments (`pip install -r requirements.txt` drift), silent type mismatches (e.g., passing `None` or unvalidated floats into dB formulas), and slow CI builds.

## Decision
Standardize every Python repository on **`uv`** with committed `uv.lock` files pointing `[tool.uv.sources]` to public GitHub URLs (`https://github.com/Mariphony/<dep>.git`), **`ruff`** (format + lint with NumPy docstring enforcement), **`mypy --strict`**, and **`pytest`** across Python 3.11–3.13 in CI.

## Alternatives Considered
1. **Conda / Poetry:** Slower resolution in CI and heavier cross-platform lockfile overhead compared to `uv`.
2. **Untyped Python / flake8:** Fails to catch schema field renames (e.g., `start_time_utc` vs `deployment_start`) at static analysis time.

## Consequences
- Every repository installs and resolves reproducibly in seconds on Windows, Linux, and macOS.
- Zero hardcoded relative `../` paths exist in any published `pyproject.toml`.
