export interface RepoNodeSpec {
  id: string
  name: string
  chapterId: string
  layer: 'hardware' | 'foundation' | 'service' | 'cockpit'
  portOrInterface: string
  accent: string
  gapSolved: string
  coreMath: string[]
  keyFiles: string[]
  papers: string[]
  githubUrl: string
  zenodoDoi: string
}

export const ECOSYSTEM_REPOS: RepoNodeSpec[] = [
  {
    id: 'hw',
    name: 'mariphony-hw',
    chapterId: 'ch-07',
    layer: 'hardware',
    portOrInterface: 'KiCad 8 · C11 · OpenSCAD',
    accent: '#10B981',
    gapSolved: 'Prohibitive ($5k–$25k) recorders that omit 3-axis particle-motion vector sensing and metrological uncertainty.',
    coreMath: [
      'Lamé thick-walled cylinder yield & elastic buckling',
      'JCGM 100:2008 (GUM) k=2 expanded calibration uncertainty',
      'C11 active-intensity 3D bearing + 50-byte CRC-16 telemetry',
    ],
    keyFiles: [
      'electronics/kicad/mariphony_node.kicad_sch',
      'firmware/src/edge_runner.c',
      'tools/src/mariphony_hw_tools/calibration_bench.py',
    ],
    papers: ['JCGM 100:2008', 'ISO 18405:2017', 'Nedelec et al. (2016)', 'Nehorai & Paldi (1994)'],
    githubUrl: 'https://github.com/Mariphony/mariphony-hw',
    zenodoDoi: '10.5281/zenodo.25317161',
  },
  {
    id: 'spec',
    name: 'mariphony-spec',
    chapterId: 'ch-01',
    layer: 'foundation',
    portOrInterface: 'Python · Pydantic v2 · CLI',
    accent: '#38BDF8',
    gapSolved: 'Silent 120–180 dB reference errors, incompatible FFT grids, and mammal-only taxonomies.',
    coreMath: [
      'ISO 18405:2017 canonical quantities & exact dB offsets',
      'Hybrid Millidecade Spectra (1 Hz ≤ 435 Hz, millidecade above)',
      'Hierarchical BIO / GEO / ANT + BIO.MYSTERY.* ontology',
    ],
    keyFiles: [
      'src/mariphony_spec/standards/iso18405.py',
      'src/mariphony_spec/schemas/hmd.py',
      'src/mariphony_spec/ontology/loader.py',
    ],
    papers: ['ISO 18405:2017', 'Martin et al. (2021)', 'Tyack et al. (2023)'],
    githubUrl: 'https://github.com/Mariphony/mariphony-spec',
    zenodoDoi: '10.5281/zenodo.25317141',
  },
  {
    id: 'physics',
    name: 'mariphony-physics',
    chapterId: 'ch-02',
    layer: 'service',
    portOrInterface: 'FastAPI :8000',
    accent: '#38BDF8',
    gapSolved: 'Plane-wave & lossless approximations that miss ocean acidification, near-field kr < 1, tank artifacts, SOFAR refraction, and 3D localization.',
    coreMath: [
      'Mackenzie (1981) sound speed & Francois–Garrison (1982) pH absorption',
      '2D Gaussian beam ray tracing & Pekeris waveguide normal modes',
      'Vector-sensor 3D DOA (Nehorai & Paldi), GCC-PHAT & 3D TDOA (GDOP)',
    ],
    keyFiles: [
      'src/mariphony_physics/ray_tracer.py',
      'src/mariphony_physics/pekeris.py',
      'src/mariphony_physics/localization.py',
    ],
    papers: ['Francois & Garrison (1982)', 'Jensen et al. (2011)', 'Nehorai & Paldi (1994)', 'Spiesberger & Fristrup (1990)'],
    githubUrl: 'https://github.com/Mariphony/mariphony-physics',
    zenodoDoi: '10.5281/zenodo.25317145',
  },
  {
    id: 'vault',
    name: 'mariphony-vault',
    chapterId: 'ch-03',
    layer: 'service',
    portOrInterface: 'FastAPI :8001 · CLI',
    accent: '#F59E0B',
    gapSolved: 'Offline monolithic WAV silos and classified naval hydrophone datasets withheld due to narrowband machinery tonals.',
    coreMath: [
      'Chunked Zarr v3 + STAC multi-resolution PSD pyramids',
      'Zero-phase IIR notch cascade (>25 dB) + spatial coarsening (DEFENSE_SANITIZED)',
      'Resumable HTTPS Range-206 + SHA-256 open archive connectors',
    ],
    keyFiles: [
      'src/mariphony_vault/hmd/converter.py',
      'src/mariphony_vault/sanitizer/acoustic_scrubber.py',
      'src/mariphony_vault/datasets/connectors.py',
    ],
    papers: ['Parsons et al. (2022)', 'NOAA NCEI (2017)', 'Williams et al. (2025)'],
    githubUrl: 'https://github.com/Mariphony/mariphony-vault',
    zenodoDoi: '10.5281/zenodo.25317149',
  },
  {
    id: 'ai',
    name: 'mariphony-ai',
    chapterId: 'ch-04',
    layer: 'service',
    portOrInterface: 'FastAPI :8002 · CLI',
    accent: '#A78BFA',
    gapSolved: 'Domain-shifted terrestrial audio models, shrimp-biased indices, and overconfident raw logits on mystery sounds.',
    coreMath: [
      'PCEN front-end + mariphony-physics pH/propagation augmentation',
      '3-stem separation benchmarked via Scale-Invariant SDR (SI-SDR)',
      'Temperature Scaling (ECE) + MC-Dropout is_ood_mystery + Gamma–Poisson density',
    ],
    keyFiles: [
      'src/mariphony_ai/models/calibration.py',
      'src/mariphony_ai/benchmarks/runner.py',
      'src/mariphony_ai/benchmarks/checkpoint.py',
    ],
    papers: ['Lostanlen et al. (2019)', 'Le Roux et al. (2019)', 'Guo et al. (2017)', 'Marques et al. (2013)'],
    githubUrl: 'https://github.com/Mariphony/mariphony-ai',
    zenodoDoi: '10.5281/zenodo.25317151',
  },
  {
    id: 'twin',
    name: 'mariphony-twin',
    chapterId: 'ch-05',
    layer: 'service',
    portOrInterface: 'FastAPI :8003',
    accent: '#F59E0B',
    gapSolved: 'AIS-only maps missing coastal dark fleets and unquantified population sensitivity to emerging ocean industries.',
    coreMath: [
      'Wales–Heitmeyer / Ross AIS source levels fused with passive acoustics',
      'Analytical & 2D Gaussian-beam ray-traced industrial footprints',
      'Stochastic 20-yr PCoD + Saltelli Sobol S_i / S_Ti + 4-tier food-web cascade',
    ],
    keyFiles: [
      'src/mariphony_twin/vessels/ais_ingest.py',
      'src/mariphony_twin/sources/emerging_noise.py',
      'src/mariphony_twin/ecology/sensitivity.py',
    ],
    papers: ['Williams et al. (2022)', 'Pirotta et al. (2018)', 'Saltelli et al. (2010)'],
    githubUrl: 'https://github.com/Mariphony/mariphony-twin',
    zenodoDoi: '10.5281/zenodo.25317157',
  },
  {
    id: 'policy',
    name: 'mariphony-policy',
    chapterId: 'ch-06',
    layer: 'service',
    portOrInterface: 'FastAPI :8004',
    accent: '#F43F5E',
    gapSolved: 'Pressure-only marine-mammal PTS rules that omit NMFS 2024 v3.0 weighting, particle motion, masking, and localized slowdown corridors.',
    coreMath: [
      'Exact NMFS (2024) v3.0 & Southall (2019) W_aud(f) (LF/HF/VHF/PCW/OCW)',
      '2σ uncertainty-padded slowdown corridors from localized acoustic fixes',
      'Ross 60 log10(v0/v) slowdowns + near-field-safe BACI reef enrichment',
    ],
    keyFiles: [
      'src/mariphony_policy/thresholds/weighting.py',
      'src/mariphony_policy/maritime/routing.py',
      'examples/case_studies/01_shipping_slowdown_corridor.py',
    ],
    papers: ['NMFS (2024)', 'Southall et al. (2019)', 'MacGillivray et al. (2019)', 'Gordon et al. (2019)'],
    githubUrl: 'https://github.com/Mariphony/mariphony-policy',
    zenodoDoi: '10.5281/zenodo.25317159',
  },
  {
    id: 'studio',
    name: 'mariphony-studio',
    chapterId: 'ch-08',
    layer: 'cockpit',
    portOrInterface: 'React :5173 · Docker',
    accent: '#FAFAFA',
    gapSolved: 'Disconnected notebooks and sluggish Python dashboard wrappers unable to render 60 fps 3D tanks, spectrograms, and GPU maps.',
    coreMath: [
      'Decoupled 5-API health-probed topology (:8000–:8004)',
      '3D Tank, 2D Ray Trace, DOA/TDOA Localization & MapLibre Ocean Twin',
      'Zero-animation #09090B oscilloscope instrument visual system',
    ],
    keyFiles: [
      'web/src/components/physics/Localization.tsx',
      'web/src/components/physics/RayTrace.tsx',
      'docker-compose.yml',
    ],
    papers: ['Tyack et al. (2023)', 'Duarte et al. (2021)'],
    githubUrl: 'https://github.com/Mariphony/mariphony-studio',
    zenodoDoi: '10.5281/zenodo.25317163',
  },
]
