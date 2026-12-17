export interface AdrItem {
  id: string
  title: string
  scope: string
  category: 'Architecture' | 'Physics & Data' | 'AI & Policy' | 'Hardware & UI'
  context: string
  decision: string
  alternatives: string[]
  consequences: string
}

export const ADRS: AdrItem[] = [
  {
    id: 'ADR-001',
    title: '8-Repository Ecosystem vs. Monorepo',
    scope: 'Ecosystem',
    category: 'Architecture',
    context:
      'Mariphony spans four engineering disciplines with incompatible toolchains and licenses: pure-Python schemas/physics, PyTorch/ONNX ML, C11/KiCad/OpenSCAD open hardware (CERN-OHL-S v2), and a React/Three.js/MapLibre cockpit.',
    decision:
      'Partition the stack into 8 focused repositories under github.com/Mariphony with a strict topological dependency DAG from mariphony-spec to mariphony-studio.',
    alternatives: [
      'Single monorepo: forces hardware/policy users to pull PyTorch/Node and conflates CERN-OHL-S v2 with Apache-2.0.',
      '20+ micro-packages: excessive dependency and release coordination overhead.',
    ],
    consequences:
      'Lightweight consumers install spec or physics cleanly; each repo runs fast independent CI (20–70s) and clean v0.2.0 tags.',
  },
  {
    id: 'ADR-002',
    title: 'uv, Git Sources & Strict Static Typing (mypy + ruff)',
    scope: 'Python Repos',
    category: 'Architecture',
    context:
      'Scientific Python stacks frequently suffer from unreproducible environments, silent type mismatches in dB calculations, and slow CI installs.',
    decision:
      'Standardize all Python repos on uv with committed uv.lock files referencing public GitHub URLs, ruff (format + NumPy docstrings), mypy --strict, and pytest across Python 3.11–3.13.',
    alternatives: [
      'Conda / Poetry: slower resolution in CI and heavier cross-platform lockfile overhead.',
      'Untyped Python: misses schema renames and None-propagation bugs until runtime.',
    ],
    consequences:
      'Zero hardcoded local ../ paths; reproducible multi-OS installs in seconds and strict compile-time schema verification.',
  },
  {
    id: 'ADR-003',
    title: 'ISO 18405 & Hybrid Millidecade Spectra as Canonical Format',
    scope: 'spec · vault',
    category: 'Physics & Data',
    context:
      'Ambiguous dB references introduce silent 120–180 dB errors, while inconsistent FFT grids block cross-observatory comparison with NOAA SoundCoop and MBARI.',
    decision:
      'Enforce ISO 18405:2017 quantities (standards/iso18405.py) and Hybrid Millidecade Spectra (1 Hz ≤ 435 Hz, millidecade above; schemas/hmd.py) as canonical exchange schemas.',
    alternatives: [
      'Unvalidated float arrays + free-text units: impossible to convert safely.',
      'Third-octave bands only: loses narrowband low-frequency resolution for baleen whales and shipping tonals.',
    ],
    consequences:
      'Automated dB reference conversion eliminates silent scaling errors and aligns vault exports directly with NOAA SoundCoop.',
  },
  {
    id: 'ADR-004',
    title: 'Pure-Python/SciPy Ray Tracer & Pekeris Solver vs. Fortran Binaries',
    scope: 'physics · twin',
    category: 'Physics & Data',
    context:
      'Legacy Fortran propagation codes (BELLHOP, KRAKEN) rely on fixed-format text files and external compilers that break cross-platform wheels and FastAPI services.',
    decision:
      'Implement pure-Python/NumPy/SciPy 2D Gaussian beam ray tracing (ray_tracer.py) and Pekeris normal-mode solvers (pekeris.py), verified against Jensen et al. (2011) benchmarks.',
    alternatives: [
      'Wrapping external bellhop.exe binaries: fragile on Windows/Linux/macOS CI without Fortran toolchains.',
      '20 log10(r) geometric spreading only: physically misses SOFAR convergence zones and modal cutoffs.',
    ],
    consequences:
      'Zero external compiler dependencies across CI, Docker, and twin; compiled 3D/PE backends can plug into the same Pydantic API later.',
  },
  {
    id: 'ADR-005',
    title: 'Chunked Zarr + STAC vs. Raw WAV / Relational BLOBs',
    scope: 'vault',
    category: 'Physics & Data',
    context:
      '60 fps browser spectrogram panning across multi-week hydrophone deployments requires bounded time-frequency reads without downloading multi-GB WAV files.',
    decision:
      'Store calibrated multi-resolution PSD pyramids in chunked Zarr v3 arrays indexed by STAC items and SQLAlchemy provenance tables.',
    alternatives: [
      'Raw WAV on S3: forces repeated full-file reads and FFT recomputation.',
      'Relational BLOBs: poor N-dimensional compression and non-standard for Pangeo/Xarray workflows.',
    ],
    consequences:
      'Sub-50 ms tile slices for mariphony-studio and direct Xarray/Dask interoperability.',
  },
  {
    id: 'ADR-006',
    title: 'PCEN + Physics Augmentation + Temperature Scaling for Domain Shift',
    scope: 'ai',
    category: 'AI & Policy',
    context:
      'Hydrophone sensitivity differences and seawater pH/propagation shifts break terrestrial audio models, while raw softmax logits overconfidently mislabel mystery sounds.',
    decision:
      'Combine PCEN (Lostanlen et al. 2019), mariphony-physics augmentation, post-hoc Temperature Scaling (Guo et al. 2017), MC-Dropout is_ood_mystery flagging, and zero-pickle safetensors + SHA-256 model cards.',
    alternatives: [
      'Log-mel + raw softmax: brittle across basins and overconfident on OOD signals.',
      'Full 10-model deep ensembles: too heavy for fast FastAPI and edge workflows.',
    ],
    consequences:
      'Lower ECE/NLL with invariant top-1 accuracy, automatic BIO.MYSTERY.* triage, and tamper-evident weight loading.',
  },
  {
    id: 'ADR-007',
    title: 'Dual Pressure + Particle Motion Regulatory Engine (NMFS 2024 + Popper/Hawkins)',
    scope: 'policy',
    category: 'AI & Policy',
    context:
      'Legacy PTS-only marine-mammal rules omit NOAA/NMFS (2024) v3.0 auditory weighting, fish/invertebrate particle acceleration, and chronic communication masking.',
    decision:
      'Implement exact W_aud(f) weighting for both NMFS 2024 v3.0 (b=5.0) and Southall 2019 (b=2.0) alongside Rulebook 2026.1 across 8 taxonomic groups.',
    alternatives: [
      'Southall 2019 only: misses 2024 NMFS v3.0 AUD INJ limits and steeper rolloff.',
      'Pressure-only fish screening: biologically invalid for species detecting particle acceleration.',
    ],
    consequences:
      'Single API call (/v1/thresholds/evaluate) returns side-by-side NMFS 2024 v3.0, Southall 2019, particle motion, and masking compliance.',
  },
  {
    id: 'ADR-008',
    title: 'Portable C11 Core + 50-Byte Binary Telemetry + KiCad S-Expression Hardware',
    scope: 'hw',
    category: 'Hardware & UI',
    context:
      'Open-hardware repos often ship unverified PDF schematics and verbose JSON telemetry that exhausts satellite power budgets.',
    decision:
      'Use a zero-heap C11 core + STM32U5/ESP32-S3 DMA HAL compiled with -Wall -Wextra -Werror -pedantic, a 50-byte CRC-16-CCITT binary packet verified against Python, and KiCad 8 S-expression files verified 1:1 against bom.csv.',
    alternatives: [
      'MicroPython / JSON packets: 4–6× larger satellite frames and higher standby power.',
      'Proprietary Altium schematics: unparseable in open CI pipelines.',
    ],
    consequences:
      'Every firmware and KiCad/BOM commit is verified in Ubuntu CI (4/4 CTest + 19 pytest).',
  },
  {
    id: 'ADR-009',
    title: 'Zero-Animation Dark Instrument UI vs. Python Dashboard Wrappers',
    scope: 'studio',
    category: 'Hardware & UI',
    context:
      'Real-time 3D standing-wave tank rendering, 2D ray-trace heatmaps, 60 fps spectrograms, WebAudio 3-stem mixing, and GPU MapLibre layers break under Python dashboard reruns.',
    decision:
      'Build mariphony-studio in React + TypeScript + Vite + Three.js + ECharts + MapLibre/Deck.gl with a #09090B oscilloscope aesthetic and decoupled 5-API Docker Compose orchestration.',
    alternatives: [
      'Streamlit / Gradio: full-script reruns break 60 fps WebGL and WebAudio.',
      'Electron binary: heavier distribution than browser-native Docker Compose.',
    ],
    consequences:
      'Sub-second Vite builds (~500 ms), strict TypeScript API parity, and explicit LIVE API vs LOCAL provenance badges.',
  },
  {
    id: 'ADR-010',
    title: 'Honest v0.2.0 Scientific Limitations & Roadmap to Field-Trained v1.0',
    scope: 'Ecosystem',
    category: 'Architecture',
    context:
      'Scientific software loses credibility when offline fixtures, host-simulated HALs, or screening presets are overstated as field-validated operational deployments.',
    decision:
      'Document every v0.2.0 boundary transparently: AI API returns HTTP 503 without trained weights; propagation is 2D cylindrically symmetric; hardware HAL awaits Rev 1 PCB wet-tank bring-up; Rulebook 2026.1 is screening-level.',
    alternatives: [
      'Bundling random/overfit demo weights: violates scientific integrity.',
    ],
    consequences:
      'Clear, verifiable roadmap to v1.0: train open safetensors weights on ReefSet/ShipsEar/Watkins/SoundCoop, add 3D/elastic propagation, fabricate Rev 1 PCB, and validate wet-tank GUM budgets.',
  },
]
