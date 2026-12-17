# Chapter 3: Cloud-Native Data Vault, HMD & Defense Sanitizer (`mariphony-vault`)

## 1. The Gap

Long-term passive acoustic observatories accumulate terabytes to petabytes of raw WAV files stored on local disks. Researchers cannot pan smoothly across multi-week spectrograms in a browser, cannot directly compare spectra against NOAA SoundCoop / MBARI Hybrid Millidecade products, and cannot access naval or coastal security hydrophone arrays because narrowband propulsion/machinery tonals and exact sensor coordinates are classified.

## 2. The Scientific & Mathematical Why

### Multi-Resolution Zarr Spectrogram Pyramids & HMD Conversion
Instead of decoding full WAV files on every query, `mariphony-vault` computes calibrated Welch power spectral densities (using `mariphony-spec` `CalibrationCurve` sensitivity interpolation) and stores chunked multi-resolution pyramids in **Zarr v3** alongside **STAC (SpatioTemporal Asset Catalog)** metadata. For long-term soundscape exchange, `hmd/converter.py` computes 1-second Hann-windowed Welch PSDs and integrates them onto the exact `mariphony-spec` HMD grid (`1 Hz` bins $\le 435\,\text{Hz}$, millidecade integration above) in ISO 18405 $\text{dB re } 1\,\mu\text{Pa}^2/\text{Hz}$.

![Calibrated Hybrid Millidecade Soundscape Spectrum computed by mariphony-vault](../assets/hmd_soundscape_spectrum.png)

### Defense & Privacy Acoustic Sanitization (`DEFENSE_SANITIZED`)
Naval and infrastructure hydrophone arrays often withhold data due to narrowband machinery harmonics (e.g., $60/180/360\,\text{Hz}$ shaft/generator lines) and exact bathymetric coordinates. `mariphony-vault` applies a cascade of **zero-phase second-order IIR notch filters** (`scipy.signal.iirnotch` + `filtfilt`) at sensitive narrowband tonal frequencies:

$$
H(z) = \frac{1 - 2\cos(\omega_0) z^{-1} + z^{-2}}{1 - 2r\cos(\omega_0) z^{-1} + r^2 z^{-2}}, \qquad r = 1 - \frac{\omega_0}{2Q}
$$

Applying forward-backward `filtfilt` yields zero phase distortion and $>25\,\text{dB}$ narrowband attenuation within $\Delta f = f_0 / Q$ while leaving adjacent broadband biological vocalizations and geophony untouched. Simultaneously, spatial coordinates and sensor depth are coarsened to a configurable grid cell, transitioning `PrivacySanitizationStatus` from `RAW` to `DEFENSE_SANITIZED`.

![Before vs after DEFENSE_SANITIZED PSD showing >25 dB narrowband notch attenuation](../assets/sanitizer_notch_comparison.png)

## 3. The Engineering Mechanism

- **Zarr/STAC Ingest (`ingest/pipeline.py`):** Streams multichannel audio, applies frequency-dependent `CalibrationCurve` corrections, writes chunked Zarr v3 arrays (`time`, `frequency`, `psd_db`), and registers SQLite/SQLAlchemy + STAC Item records.
- **HMD Converter (`hmd/converter.py`):** `compute_hmd_spectrum`, `compute_hmd_from_zarr`, `export_hmd_zarr`, and `export_hmd_csv` outputting CF-1.8 / SoundCoop-aligned artifacts, exposed via `GET /v1/recordings/{recording_id}/hmd`.
- **Anonymous Public Dataset Connectors (`datasets/connectors.py`, `cli.py`):** Resumable streaming HTTPS (`httpx` with HTTP `Range` 206 resume, `.part` atomic rename, local cache, and SHA-256 verification) for 5 flagship open ocean archives:
  - **NOAA NCEI SoundCoop / GCP** (`10.25921/PF0H-SQ72`)
  - **MBARI Pacific Sound AWS** (`16 kHz` & `256 kHz`)
  - **ReefSet** (Williams et al., 2025, `10.1098/rstb.2024.0280`)
  - **Watkins Marine Mammal Sound Database** (Sayigh et al., 2016, `10.1121/2.0000358`)
  - **ShipsEar** (Santos-Domínguez et al., 2016, `10.1016/j.apacoust.2016.06.008`)
- **Mystery-Sound Multi-Modal Atlas (`api/main.py`):** Links `BIO.MYSTERY.*` bounding-box annotations to camera frame URIs and eDNA voucher IDs with expert consensus tracking (Parsons et al., 2022).

## 4. Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| Monolithic WAV files on NFS/S3 | Requires downloading entire multi-gigabyte files to inspect a 5-second frequency slice; incompatible with 60 fps browser tiling. |
| Relational database BLOBs for spectrograms | Poor compression and slow range-slice reads compared to chunked N-dimensional Zarr arrays; see [ADR-005](../adrs/ADR-005-zarr-stac-storage.md). |
| Broadband low-pass filtering for sanitization | Destroys high-frequency odontocete echolocation and reef biophony; narrowband zero-phase notching preserves >98% of biological bandwidth. |

## 5. Code Traceability

- `mariphony-vault/src/mariphony_vault/ingest/pipeline.py` — Zarr v3 + STAC ingestion & tile reader
- `mariphony-vault/src/mariphony_vault/hmd/converter.py` — `compute_hmd_spectrum`, `compute_hmd_from_zarr`, `export_hmd_zarr`, `export_hmd_csv`
- `mariphony-vault/src/mariphony_vault/sanitize/scrubber.py` — zero-phase IIR notch + coordinate coarsening
- `mariphony-vault/src/mariphony_vault/datasets/connectors.py` & `cli.py` — `DATASET_CATALOG`, `download_dataset_asset`, `mariphony-vault` CLI
- `mariphony-vault/tests/test_hmd_and_datasets.py` — 100% offline/mocked (`httpx.MockTransport`) CI verification.

## 6. Assumptions & Limits

- Narrowband notch sanitization removes known stationary tonal frequencies; time-varying Doppler-shifted machinery lines require adaptive tracking beyond fixed-center IIR notches.
- Public dataset connectors default to dry-run URL resolution unless `--live` is explicitly passed, ensuring deterministic offline CI.
