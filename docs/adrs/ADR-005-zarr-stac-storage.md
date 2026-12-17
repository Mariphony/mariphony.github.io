# ADR-005: Chunked Zarr + STAC vs. Raw WAV / Relational BLOBs

- **Status:** Accepted
- **Date:** 2026-12-16

## Context
Interactive 60 fps spectrogram panning across multi-hour or multi-month ocean hydrophone deployments requires fast, bounded time–frequency slice reads without downloading multi-gigabyte raw WAV files.

## Decision
Store calibrated multi-resolution PSD pyramids in **chunked Zarr v3** arrays indexed by **STAC (SpatioTemporal Asset Catalog)** metadata in `mariphony-vault`, paired with a lightweight SQLAlchemy catalog for annotations and provenance.

## Alternatives Considered
1. **Raw WAV files on object storage:** Requires full-file reads and repeated FFT recomputation per browser pan/zoom.
2. **PostgreSQL / SQLite binary BLOBs:** Poor array compression and non-standard for cloud-native oceanography ecosystems (Pangeo / Xarray).

## Consequences
- Sub-50 ms tile queries for `mariphony-studio` and native interoperability with Xarray/Dask scientific pipelines.
- Requires careful Zarr v3 API compatibility across Python 3.11–3.13 (tested in CI).
