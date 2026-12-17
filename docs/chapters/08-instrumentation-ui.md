# Chapter 8: Minimalist Scientific Instrument UI & Orchestration (`mariphony-studio`)

## 1. The Gap

Scientific prototypes built in Python dashboard wrappers (Streamlit, Gradio, Dash) struggle to deliver 60 fps WebGL 3D acoustic standing-wave rendering, interactive GPU map layers (MapLibre + Deck.gl), tiled canvas spectrograms, and concurrent multi-microservice orchestration without full-page re-execution lag.

## 2. The Scientific & Engineering Why

`mariphony-studio` adopts a **scientific oscilloscope / instrument cockpit** design philosophy:

- **Visual restraint:** Obsidian `#09090B` canvas, `#0F0F12` card panels, `1px` `rgba(255,255,255,0.08)` hairlines, `6px` maximum border radius, zero drop-shadows, zero neon glows, and zero decorative chart animations so quantitative data changes are immediately legible.
- **Semantic color encoding:** Ice-cyan `#38BDF8` for acoustic pressure / primary curves, amber `#F59E0B` for particle motion / caution margins, rose `#F43F5E` for regulatory exceedance / OOD alerts, and `JetBrains Mono` with `font-variant-numeric: tabular-nums` for jitter-free live readouts.
- **Decoupled 5-service port topology:** Each scientific domain runs as an independent, strictly typed FastAPI microservice (`physics :8000`, `vault :8001`, `ai :8002`, `twin :8003`, `policy :8004`) probed live by the top status bar in the React/Vite cockpit (`:5173`).

![Physics 2D Gaussian Beam Ray Tracer live inside mariphony-studio](../assets/physics-ray-trace.png)

![Sound Vault HMD Spectrum and 5 Public Dataset Connectors inside mariphony-studio](../assets/vault-hmd-connectors.png)

## 3. The Engineering Mechanism

```mermaid
flowchart LR
  UI["mariphony-studio :5173<br/>React + Three.js + ECharts + MapLibre"]
  P["mariphony-physics :8000<br/>Tank, Particle, pH, 2D Ray Trace"]
  V["mariphony-vault :8001<br/>Zarr Tiles, HMD, Sanitizer"]
  A["mariphony-ai :8002<br/>Calibrated OOD, 3-Stem Mixer"]
  T["mariphony-twin :8003<br/>Dark Fleet, Footprints, PCoD Sobol"]
  R["mariphony-policy :8004<br/>NMFS 2024 v3.0, Slowdowns, EIA"]
  UI --> P
  UI --> V
  UI --> A
  UI --> T
  UI --> R
```

- **Physics (`PhysicsWorkspace.tsx` + `RayTrace.tsx`):** 3D Three.js standing-wave tank calibrator, near-field particle motion, pH acidification sweep, and live 2D Gaussian-beam `TL(r, z)` heatmap + eigenray trajectories (`POST :8000/v1/propagation/ray-trace`).
- **Sound Vault (`SoundVault.tsx` + `HmdPanel.tsx`):** 60 fps canvas spectrogram tiler, `DEFENSE_SANITIZED` A/B scrubber, Hybrid Millidecade (`GET :8001/v1/recordings/{id}/hmd`) log-frequency plot, and 5 public ocean archive connector copy-CLI actions.
- **AI Workbench (`AiWorkbench.tsx`):** WebAudio 3-stem (`Bio/Geo/Anthro`) real-time mixer, Gamma–Poisson density posterior, Temperature-Scaled probabilities, epistemic uncertainty intervals, and `is_ood_mystery` badges.
- **Ocean Twin (`OceanTwin.tsx`):** MapLibre + Deck.gl dark ocean map, `analytical` vs `ray_trace` footprint toggle, and ranked PCoD Sobol sensitivity table (`POST :8003/v1/ecology/pcod-sensitivity`).
- **Policy & Routing (`PolicyRouting.tsx`):** Rulebook `2026.1` 8-taxa matrix + NMFS (2024) v3.0 weighted `SEL_24h` margins, whale-safe slowdown polygons, and live Markdown/HTML EIA drafts.
- **Orchestration (`docker-compose.yml`):** One-command startup (`docker compose up --build`) with zero hardcoded host paths and configurable `MARIPHONY_CORS_ORIGINS`.

## 4. Alternatives Rejected

| Alternative | Why Rejected |
| :--- | :--- |
| Streamlit / Gradio Python UI | Full-script reruns break 60 fps Three.js / canvas spectrograms and WebAudio playback; couples frontend deployment to Python runtime ([ADR-009](../adrs/ADR-009-instrument-ui.md)). |
| Monolithic single-backend server | Prevents independent deployment of lightweight `mariphony-physics` or `mariphony-policy` services without PyTorch/ONNX dependencies. |

## 5. Code Traceability

- `mariphony-studio/web/src/components/physics/RayTrace.tsx`, `TankCalibrator.tsx`, `ParticleMotion.tsx`, `Acidification.tsx`
- `mariphony-studio/web/src/components/vault/HmdPanel.tsx`, `SanitizerPanel.tsx`
- `mariphony-studio/web/src/components/workspaces/SoundVault.tsx`, `AiWorkbench.tsx`, `OceanTwin.tsx`, `PolicyRouting.tsx`
- `mariphony-studio/docker-compose.yml` — full 6-container local stack.

## 6. Assumptions & Limits

- When any backend microservice is offline, `mariphony-studio` explicitly displays a `ServiceBanner` and `ProvenanceBadge` (`LOCAL` / `REFERENCE` vs `LIVE API`) so users never mistake fallback preview data for live backend computation.
