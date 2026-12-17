export type LabId = 'acidification' | 'tank-particle' | 'policy-weighting' | 'telemetry-packet'

export interface ChapterEquation {
  label: string
  latex: string
  caption: string
}

export interface ChapterFigure {
  src: string
  alt: string
  caption: string
}

export interface AlternativeRow {
  alternative: string
  rejectionReason: string
}

export interface CodeTraceItem {
  path: string
  symbols: string
  role: string
}

export interface ChapterSpec {
  id: string
  number: string
  repo: string
  repoUrl: string
  title: string
  subtitle: string
  gap: string
  whySummary: string[]
  equations: ChapterEquation[]
  mechanism: string[]
  figures: ChapterFigure[]
  labs?: LabId[]
  alternatives: AlternativeRow[]
  codeTrace: CodeTraceItem[]
  limitations: string[]
  citations: string[]
}

export const CHAPTERS: ChapterSpec[] = [
  {
    id: 'ch-01',
    number: '01',
    repo: 'mariphony-spec',
    repoUrl: 'https://github.com/Mariphony/mariphony-spec',
    title: 'Standards, Quantities & Multi-Taxa Ontology',
    subtitle: 'ISO 18405:2017 metrology, Hybrid Millidecade Spectra, and non-mammal taxonomy',
    gap:
      'Underwater acoustic studies routinely conflate air and water decibel references, report pressure-only metrics for particle-motion-sensitive fishes and invertebrates, omit calibration provenance, and use incompatible ad-hoc CSV schemas across laboratories.',
    whySummary: [
      'A decibel is meaningless without its physical quantity and reference value. Confusing dB re 20 µPa (air) with dB re 1 µPa (water) creates a 26 dB error before accounting for the 3,600× acoustic impedance mismatch between air and seawater. ISO 18405:2017 defines exact underwater acoustic quantities—sound pressure level, sound exposure level, particle velocity level, particle acceleration level, source level, and propagation loss—so every number passing between services carries an explicit reference.',
      'Linear FFT frequency bins waste storage at high frequencies while starving low-frequency ship and baleen whale bands. Hybrid Millidecade Spectra (HMD), adopted by NOAA SoundCoop and MBARI ADEON, combine 1 Hz linear bins from 0 to 435 Hz with logarithmic 1/1000-decade bands up to Nyquist, compressing 24-hour broadband soundscapes by >100× without losing narrowband tonal resolution below 435 Hz.',
      'Marine bioacoustics has historically centered on marine mammals while leaving >30,000 vocal fish species, reef crustaceans, larval stages, and thousands of unidentified ("mystery") biological sounds outside structured ontologies.',
    ],
    equations: [
      {
        label: 'ISO 18405 Sound Pressure & Exposure Levels',
        latex: String.raw`L_p = 10\log_{10}\!\left(\frac{\overline{p^2}}{p_0^2}\right)\;\text{dB re }1\,\mu\text{Pa}^2, \qquad L_E = 10\log_{10}\!\left(\frac{\int p^2(t)\,dt}{E_0}\right)\;\text{dB re }1\,\mu\text{Pa}^2\cdot\text{s}`,
        caption:
          'Canonical underwater reference values enforced in iso18405.py: p_0 = 1 µPa, E_0 = 1 µPa²·s, v_0 = 1 nm/s (or 1 m/s), a_0 = 1 µm/s².',
      },
      {
        label: 'Hybrid Millidecade Band Boundaries (f > 435 Hz)',
        latex: String.raw`f_{c,k} = 10^{k/1000}, \qquad f_{\text{lo},k} = 10^{(k-0.5)/1000}, \qquad f_{\text{hi},k} = 10^{(k+0.5)/1000}`,
        caption:
          'Exact millidecade center and edge frequencies above 435 Hz (1 Hz linear bins at and below 435 Hz), matching NOAA SoundCoop and ADEON conventions.',
      },
    ],
    mechanism: [
      'Pydantic v2 models in schemas/ enforce strict SI units, ISO 18405 enums, and JSON Schema export at process boundaries. SensorHardwareMetadata requires calibration curves (with JCGM 100:2008 expanded uncertainty), preamplifier gain, and explicit particle-motion channel declarations.',
      'DeploymentMetadata embeds optional LabTankMetadata (tank dimensions, wall material, Schroeder cutoff) and MultiModalSync (1PPS UTC offset, camera/eDNA voucher links) so lab artifacts and multi-modal ground truth travel with the recording.',
      'The hierarchical ontology separates BIO.*, GEO.*, and ANT.* nodes with explicit subtrees for Ziphiidae (beaked whales), vocal teleost fishes, benthic invertebrates, planktonic larvae, and provisional BIO.MYSTERY.* identifiers awaiting visual or eDNA confirmation.',
    ],
    figures: [
      {
        src: '/assets/eov_schema_architecture.png',
        alt: 'Mariphony EOV schema architecture connecting all 8 repositories',
        caption:
          'Figure 1.1 — Ocean Sound EOV schema graph linking SensorHardwareMetadata, DeploymentMetadata, RecordingAsset, and the BIO/GEO/ANT ontology across the ecosystem.',
      },
      {
        src: '/assets/hmd_band_structure.png',
        alt: 'Hybrid Millidecade Spectra band width vs frequency',
        caption:
          'Figure 1.2 — Hybrid Millidecade Spectra (HMD) bin width progression: constant 1 Hz resolution below 435 Hz transitioning smoothly to constant-Q millidecade bands.',
      },
    ],
    alternatives: [
      {
        alternative: 'Ad-hoc CSV / Parquet column conventions',
        rejectionReason:
          'No runtime validation of dB reference values, units, or nested calibration curves; silent unit drift across Python, TypeScript, and C11 boundaries.',
      },
      {
        alternative: 'Protocol Buffers / gRPC only',
        rejectionReason:
          'Adds codegen friction for marine researchers using Python notebooks and JSON/STAC web APIs; Pydantic v2 exports standard JSON Schema natively.',
      },
      {
        alternative: 'Linear 1 Hz FFT spectra across full Nyquist',
        rejectionReason:
          'Produces >128,000 bins per frame at 256 kHz sampling; HMD captures full ocean soundscape dynamics in ~3,100 bins aligned with NOAA SoundCoop.',
      },
    ],
    codeTrace: [
      {
        path: 'mariphony-spec/src/mariphony_spec/standards/iso18405.py',
        symbols: 'ISO18405Quantity, ISO18405ReferenceSpec, linear_to_iso18405_db(), convert_reference_db()',
        role: 'Enforces ISO 18405:2017 quantity types, reference values, and unit conversions.',
      },
      {
        path: 'mariphony-spec/src/mariphony_spec/schemas/hmd.py',
        symbols: 'HMDBand, HybridMillidecadeSpectrum, generate_hmd_bands()',
        role: 'Generates exact 1 Hz / millidecade frequency edges and validates HMD PSD arrays.',
      },
      {
        path: 'mariphony-spec/src/mariphony_spec/schemas/sensors.py',
        symbols: 'SensorHardwareMetadata, CalibrationCurve, RecordingAsset (recording.py), DeploymentMetadata (deployment.py)',
        role: 'Ocean Sound EOV core Pydantic v2 models with 100% test coverage.',
      },
      {
        path: 'mariphony-spec/src/mariphony_spec/ontology/taxa.py',
        symbols: 'OntologyLoader (loader.py), BIO.MYSTERY.*',
        role: 'Multi-taxa BIO/GEO/ANT hierarchy including fishes, invertebrates, larvae, and mystery IDs.',
      },
    ],
    limitations: [
      'ISO 18405 defines standard reference quantities but does not standardize habitat-specific biological behavioral effect metrics; those remain in mariphony-policy.',
      'Provisional BIO.MYSTERY.* IDs require downstream curation in mariphony-vault before promotion to verified species codes.',
    ],
    citations: ['iso18405_2017', 'tyack2023', 'duarte2021', 'nedelec2016'],
  },
  {
    id: 'ch-02',
    number: '02',
    repo: 'mariphony-physics',
    repoUrl: 'https://github.com/Mariphony/mariphony-physics',
    title: 'Underwater Acoustic Physics & Propagation',
    subtitle: 'pH-aware absorption, near-field particle motion, lab tank eigenmodes, 2D Gaussian beams & Pekeris normal modes',
    gap:
      'Most bioacoustic pipelines treat the ocean as a static, lossless, plane-wave medium. That ignores ocean acidification reducing low-frequency absorption, underestimates near-field particle velocity by orders of magnitude for fishes and invertebrates, invalidates small aquarium playback experiments via standing-wave resonances, and lacks transparent, benchmark-verified 2D range-dependent propagation.',
    whySummary: [
      'Seawater sound absorption below ~1 kHz is governed by the boric acid B(OH)₃ ⇌ B(OH)₄⁻ chemical relaxation mechanism (Francois & Garrison, 1982). As atmospheric CO₂ lowers ocean pH from 8.1 toward 7.7, the borate ion concentration drops, reducing acoustic attenuation by up to ~40% at 100–500 Hz and allowing shipping and seismic noise to propagate significantly farther (Hester et al., 2008).',
      'Fishes and marine invertebrates detect acoustic particle motion (velocity and acceleration) via otoliths, statocysts, and mechanosensory hairs rather than pressure alone. In the near field of a point source (kr < 1) or near reflective boundaries, particle velocity exceeds the plane-wave estimate p/(ρc) by √(1 + 1/(kr)²). Estimating velocity from dual hydrophones via finite-difference pressure gradients introduces strict spatial aliasing and phase-mismatch error bounds (Nedelec et al., 2016; Popper & Hawkins, 2018).',
      'Inside laboratory aquaria, the water-air interface acts as a pressure-release boundary (p = 0) while rigid glass/acrylic walls reflect energy, creating discrete standing-wave eigenmodes below the Schroeder cutoff frequency. Uncalibrated tank experiments routinely produce distorted pressure-to-particle-motion ratios that never occur in open water (Rogers et al., 2016).',
    ],
    equations: [
      {
        label: 'Francois & Garrison (1982) Seawater Absorption (dB/km)',
        latex: String.raw`\alpha(f, T, S, D, \text{pH}) = \underbrace{\frac{A_1 P_1 f_1 f^2}{f_1^2 + f^2}}_{\text{Boric acid (pH-dependent)}} + \underbrace{\frac{A_2 P_2 f_2 f^2}{f_2^2 + f^2}}_{\text{MgSO}_4} + \underbrace{A_3 P_3 f^2}_{\text{Pure water}}, \qquad A_1 = \frac{8.86}{c}\,10^{0.78\,\text{pH} - 5}`,
        caption:
          'Implemented in seawater.py alongside Mackenzie (1981) nine-term sound speed c(T, S, D). Lowering pH directly reduces A_1.',
      },
      {
        label: 'Spherical-Wave Near-Field Particle Velocity Boost',
        latex: String.raw`\frac{|v(r)|}{|v_{\text{plane}}|} = \sqrt{1 + \frac{1}{(kr)^2}}, \qquad k = \frac{2\pi f}{c}`,
        caption:
          'For kr < 1, particle velocity diverges from p/(ρc); implemented in particle_motion.py with finite-difference hydrophone gradient error analysis.',
      },
      {
        label: 'Rectangular Tank Eigenfrequencies & Schroeder Cutoff',
        latex: String.raw`f_{n_x,n_y,n_z} = \frac{c}{2}\sqrt{\left(\frac{n_x}{L_x}\right)^2 + \left(\frac{n_y}{L_y}\right)^2 + \left(\frac{n_z + \tfrac{1}{2}}{H}\right)^2}, \qquad f_S \approx 2000\sqrt{\frac{T_{60}}{V}}`,
        caption:
          'Half-integer vertical index (n_z + 1/2) models the pressure-release top surface and rigid bottom (Rogers et al., 2016).',
      },
      {
        label: '2D Gaussian Beam Ray ODEs & Pekeris Dispersion Relation',
        latex: String.raw`\frac{dr}{ds} = c\,\xi, \quad \frac{dz}{ds} = c\,\zeta, \quad \frac{d\xi}{ds} = -\frac{1}{c^2}\frac{\partial c}{\partial r}, \quad \frac{d\zeta}{ds} = -\frac{1}{c^2}\frac{\partial c}{\partial z}; \qquad \tan(k_{z1} H) = -\frac{\rho_2 k_{z1}}{\rho_1 \gamma_2}`,
        caption:
          'Solved in ray_tracer.py (with dynamic beam curvature q, p for caustic-safe TL) and pekeris.py (modal eigenvalues k_rm, Jensen et al. 2011).',
      },
      {
        label: 'Vector-Sensor Active Intensity DOA (Nehorai & Paldi 1994) & 3D Hyperbolic TDOA / GDOP',
        latex: String.raw`\mathbf{I} = \tfrac{1}{2}\operatorname{Re}\!\left(P\,\mathbf{V}^*\right),\;\hat{\mathbf{u}} = -\frac{\mathbf{I}}{\|\mathbf{I}\|}; \qquad \|\mathbf{x}-\mathbf{s}_i\| - \|\mathbf{x}-\mathbf{s}_0\| = c\,\tau_{i0}, \quad \text{GDOP} = \sqrt{\operatorname{tr}\!\left((J^\top J)^{-1}\right)}`,
        caption:
          'Collocated 4-channel (P, Vx, Vy, Vz) active/reactive intensity DOA, GCC-PHAT sub-sample delay (Knapp & Carter 1976), and 3D hyperbolic TDOA with Jacobian GDOP (Spiesberger & Fristrup 1990) in localization.py.',
      },
    ],
    mechanism: [
      'ray_tracer.py integrates the 2D ray and dynamic-beam ODEs over canonical Munk deep-water profiles, shallow thermoclines, piecewise-linear bathymetry, and optional sea-ice surface reflection loss, accumulating pH-aware Francois–Garrison absorption along each ray arc.',
      'pekeris.py solves the exact transcendental Pekeris waveguide dispersion equation for fluid/elastic bottoms, yielding modal wavenumbers k_rm, orthonormal depth eigenfunctions ψ_m(z), cutoff frequencies, and coherent modal Transmission Loss TL(r, z).',
      'tests/test_benchmarks_jensen.py quantitatively verifies Pekeris modal cutoff counts, Lloyd’s mirror convergence as c_2 → c_1, Munk sound-channel convergence-zone focusing (~50–65 km), and acoustic reciprocity TL(z_s → z_r) = TL(z_r → z_s).',
    ],
    figures: [
      {
        src: '/assets/munk_ray_trace_tl.png',
        alt: 'Munk deep-water 2D Gaussian beam ray trace and transmission loss heatmap',
        caption:
          'Figure 2.1 — Munk sound-speed profile (left) and 2D Gaussian beam Transmission Loss TL(r, z) showing deep sound-channel convergence zones (~55–65 km).',
      },
      {
        src: '/assets/pekeris_modal_dispersion.png',
        alt: 'Pekeris waveguide normal mode shapes and phase/group speed dispersion',
        caption:
          'Figure 2.2 — Analytical Pekeris waveguide modal eigenfunctions ψ_m(z) and modal phase/group dispersion curves verified against Jensen et al. (2011).',
      },
      {
        src: '/assets/localization_doa_tdoa.png',
        alt: 'Vector-sensor 3D DOA and 5-hydrophone 3D TDOA localization benchmark',
        caption:
          'Figure 2.3 — Vector-sensor active-intensity DOA across all 4 quadrants (Nehorai & Paldi 1994) and 5-hydrophone 3D hyperbolic TDOA fix with 2σ GDOP uncertainty ellipse (Spiesberger & Fristrup 1990).',
      },
    ],
    labs: ['acidification', 'tank-particle'],
    alternatives: [
      {
        alternative: 'Wrapping legacy BELLHOP / KRAKEN Fortran binaries',
        rejectionReason:
          'Opaque binary build chains break cross-platform CI (Windows/macOS/Linux) and obscure exact derivatives; pure-Python/SciPy solvers are auditable, deterministic, and installable via uv.',
      },
      {
        alternative: 'Simple 15 log10(R) geometric spreading everywhere',
        rejectionReason:
          'Misses sound-channel convergence zones, thermocline shadow zones, seafloor Rayleigh reflection loss, and waveguide modal cutoffs.',
      },
    ],
    codeTrace: [
      {
        path: 'mariphony-physics/src/mariphony_physics/seawater.py',
        symbols: 'sound_speed_m_s(), francois_garrison_components(), sound_absorption_db_per_km()',
        role: 'Mackenzie (1981) sound speed and Francois–Garrison (1982) pH-aware absorption.',
      },
      {
        path: 'mariphony-physics/src/mariphony_physics/particle_motion.py',
        symbols: 'plane_wave_particle_velocity(), spherical_wave_particle_velocity(), pressure_gradient_acceleration()',
        role: 'Near-field 1/kr particle velocity boost and dual-hydrophone gradient aliasing bounds.',
      },
      {
        path: 'mariphony-physics/src/mariphony_physics/tank_calibrator.py',
        symbols: 'RectangularTank, rectangular_tank_modes(), schroeder_frequency_hz(), assess_experiment_frequency()',
        role: 'Rectangular tank eigenmodes, Schroeder cutoff, and artifact severity classifier.',
      },
      {
        path: 'mariphony-physics/src/mariphony_physics/ray_tracer.py',
        symbols: 'GaussianBeamConfig, trace_gaussian_beams(), rayleigh_reflection_coeff()',
        role: '2D Gaussian beam ray tracer with dynamic beam widths, bathymetry, and Rayleigh bottom loss.',
      },
      {
        path: 'mariphony-physics/src/mariphony_physics/pekeris.py',
        symbols: 'PekerisWaveguide, solve_pekeris_modes(), pekeris_cutoff_frequency_hz(), pekeris_transmission_loss_db()',
        role: 'Pekeris waveguide normal-mode eigenvalue solver and coherent modal TL.',
      },
      {
        path: 'mariphony-physics/src/mariphony_physics/localization.py',
        symbols: 'estimate_vector_doa(), triangulate_bearings_2d(), gcc_phat_delay(), localize_tdoa_3d()',
        role: 'Vector-sensor 3D DOA (Nehorai & Paldi 1994), GCC-PHAT (Knapp & Carter 1976), and 3D hyperbolic TDOA with GDOP (Spiesberger & Fristrup 1990).',
      },
    ],
    limitations: [
      'Gaussian beam tracing is a high-frequency asymptotic approximation; below ~50 Hz in shallow waveguides, pekeris.py normal modes should be preferred over rays.',
      'The current Pekeris solver models a range-independent fluid half-space; range-dependent elastic shear-wave coupling (e.g., parabolic equation / spectral elements) is planned for v1.0.',
    ],
    citations: ['mackenzie1981', 'francois1982a', 'francois1982b', 'hester2008', 'nedelec2016', 'popper2018', 'rogers2016', 'jensen2011'],
  },
  {
    id: 'ch-03',
    number: '03',
    repo: 'mariphony-vault',
    repoUrl: 'https://github.com/Mariphony/mariphony-vault',
    title: 'Cloud-Native Sound Archive, HMD & Sanitizer',
    subtitle: 'Chunked Zarr/STAC storage, selective defense tonal scrubbing, mystery-sound atlas, and public dataset connectors',
    gap:
      'Petabytes of ocean sound recordings are trapped in monolithic WAV folders or defense-restricted naval arrays. Browsers cannot stream multi-gigabyte audio without server-side pyramids, civilian scientists cannot access sanitized naval hydrophone streams, and unidentified biological calls lack structured multi-modal evidence linking.',
    whySummary: [
      'Raw WAV directories force full-file downloads for simple spectral queries. Storing calibrated waveforms and multi-resolution PSD pyramids in chunked Zarr v2/v3 arrays indexed by SpatioTemporal Asset Catalogs (STAC) allows range-sliced cloud reads and 60 fps tiled spectrogram inspection.',
      'Naval underwater domain awareness (UDA) arrays capture invaluable whale and geophony records but cannot be released raw because narrowband propulsion tonals and exact sensor coordinates are classified. A selective narrowband notch scrubber combined with spatiotemporal grid fuzzing (DEFENSE_SANITIZED) attenuates discrete machinery lines (>25 dB) while preserving broadband biological and geophysical bands.',
      'Reproducible marine AI requires direct, verifiable ingestion of open ocean soundscape archives—NOAA NCEI SoundCoop, MBARI Pacific Sound, ReefSet, Watkins, and ShipsEar—converted to ISO 18405 Hybrid Millidecade Spectra (HMD).',
    ],
    equations: [
      {
        label: 'Selective Narrowband Defense Tonal Notch Filter',
        latex: String.raw`H(z) = \frac{1 - 2\cos(\omega_0)z^{-1} + z^{-2}}{1 - 2r\cos(\omega_0)z^{-1} + r^2 z^{-2}}, \qquad r = 1 - \frac{\pi\,\Delta f}{f_s}`,
        caption:
          'High-Q zero-phase IIR notch bank applied in sanitizer.py to strip narrowband machinery harmonics without distorting adjacent biological bands.',
      },
    ],
    mechanism: [
      'hmd/converter.py computes calibrated Hybrid Millidecade Spectra directly from audio or Zarr arrays, enforcing mariphony-spec HybridMillidecadeSpectrum validation and exposing GET /v1/recordings/{id}/hmd.',
      'datasets/connectors.py implements anonymous HTTPS/S3 streaming connectors with local caching and SHA-256 checksums for NOAA NCEI GCP, MBARI Pacific Sound AWS, ReefSet, Watkins, and ShipsEar—fully mocked in offline CI with an opt-in --live flag for real downloads.',
      'atlas/mystery.py tracks provisional BIO.MYSTERY.* clusters with multi-modal evidence records (ROV video frames, eDNA metabarcoding vouchers, and weighted expert consensus votes) for promotion to confirmed taxa.',
    ],
    figures: [
      {
        src: '/assets/sanitizer_notch_comparison.png',
        alt: 'Before and after DEFENSE_SANITIZED narrowband tonal notch spectrum',
        caption:
          'Figure 3.1 — PSD comparison showing >25 dB attenuation of narrowband machinery tonals under DEFENSE_SANITIZED scrubbing while preserving biological bands.',
      },
      {
        src: '/assets/hmd_soundscape_spectrum.png',
        alt: 'Calibrated Hybrid Millidecade soundscape spectrum',
        caption:
          'Figure 3.2 — Calibrated HMD ocean soundscape spectrum generated by mariphony-vault/hmd/converter.py matching NOAA SoundCoop conventions.',
      },
    ],
    alternatives: [
      {
        alternative: 'PostgreSQL BLOBs or raw S3 WAV archives',
        rejectionReason:
          'Cannot slice arbitrary time-frequency windows without downloading whole files; Zarr + STAC enables cloud-native HTTP range reads and standard geospatial discovery.',
      },
      {
        alternative: 'Broadband low-pass filtering for defense sanitization',
        rejectionReason:
          'Destroys baleen whale calls (15–200 Hz) and fish choruses that overlap vessel fundamentals; narrowband tonal notches preserve biological energy.',
      },
    ],
    codeTrace: [
      {
        path: 'mariphony-vault/src/mariphony_vault/hmd/converter.py',
        symbols: 'compute_hmd_spectrum(), export_hmd_zarr()',
        role: 'Computes calibrated Hybrid Millidecade Spectra validated against mariphony-spec.',
      },
      {
        path: 'mariphony-vault/src/mariphony_vault/sanitizer/acoustic_scrubber.py',
        symbols: 'AcousticScrubConfig, scrub_audio(), apply_notch_filter(), sanitized_recording_asset()',
        role: 'DEFENSE_SANITIZED narrowband machinery notch scrubber and coordinate quantization.',
      },
      {
        path: 'mariphony-vault/src/mariphony_vault/datasets/connectors.py',
        symbols: 'DatasetConnector, NOAASoundCoopConnector, MBARIPacificSoundConnector, ReefSetConnector',
        role: 'Anonymous public archive connectors with SHA-256 verification and offline CI mocks.',
      },
      {
        path: 'mariphony-vault/api/main.py',
        symbols: 'GET /v1/recordings/{id}/hmd, POST /v1/sanitizer/scrub, /v1/atlas/mystery',
        role: 'FastAPI service on port 8001 powering Sound Vault in mariphony-studio.',
      },
    ],
    limitations: [
      'Zero-phase notch filtering suppresses stationary tonals effectively but cannot remove broadband cavitation noise that overlaps biological calls—source separation in mariphony-ai addresses that regime.',
      'Public S3/GCP bucket layouts can evolve upstream; connector unit tests validate schema contracts offline while --live mode verifies live endpoints on demand.',
    ],
    citations: ['parsons2022', 'tyack2023', 'williams2025', 'sayigh2016', 'santos2016'],
  },
  {
    id: 'ch-04',
    number: '04',
    repo: 'mariphony-ai',
    repoUrl: 'https://github.com/Mariphony/mariphony-ai',
    title: 'Physics-Informed Bioacoustic AI & Calibration',
    subtitle: 'PCEN normalization, Masked Spectrogram SSL, SI-SDR 3-stem separation, Temperature Scaling, and Wenz/Nystuen inversion',
    gap:
      'Terrestrial audio classifiers and classical ecoacoustic indices (ACI, ADI, H, NDSI) fail underwater due to snapping-shrimp impulsive transients, hydrophone sensitivity shifts, and ocean propagation domain shift. Raw neural logits are systematically overconfident and cannot flag novel ("mystery") biological sounds.',
    whySummary: [
      'Standard log-mel spectrograms amplify non-stationary background noise and hydrophone gain offsets. Per-Channel Energy Normalization (PCEN; Lostanlen et al., 2019) applies adaptive automatic gain control per frequency channel, stabilizing both transient biological calls and stationary vessel noise across disparate ocean basins.',
      'Separating overlapping biophony, geophony, and anthropophony is evaluated with Scale-Invariant Signal-to-Distortion Ratio (SI-SDR; Le Roux et al., 2019) rather than uncalibrated MSE so scale ambiguities never mask real interference.',
      'Deep classifiers routinely output 0.99 confidence on out-of-distribution sounds. Post-hoc Temperature Scaling (Guo et al., 2017) minimizes Expected Calibration Error (ECE), while MC-Dropout epistemic entropy flags novel detections as is_ood_mystery for human/eDNA review in mariphony-vault.',
    ],
    equations: [
      {
        label: 'Per-Channel Energy Normalization (PCEN, Lostanlen et al. 2019)',
        latex: String.raw`\text{PCEN}(t, f) = \left(\frac{E(t, f)}{(\varepsilon + M(t, f))^{\alpha}} + \delta\right)^{r} - \delta^{r}`,
        caption:
          'Adaptive per-band automatic gain control suppressing stationary ship/wind backgrounds and hydrophone gain drift.',
      },
      {
        label: 'Scale-Invariant SDR (Le Roux et al. 2019) & Temperature Scaling (Guo et al. 2017)',
        latex: String.raw`\text{SI-SDR} = 10\log_{10}\!\frac{\|\mathbf{s}_{\text{target}}\|^2}{\|\mathbf{e}_{\text{noise}}\|^2}, \qquad \hat{p}_i = \frac{\exp(z_i / T)}{\sum_j \exp(z_j / T)}`,
        caption:
          'SI-SDR evaluates 3-stem Bio/Geo/Anthro separation; optimal scalar temperature T > 0 calibrates softmax probabilities to minimize ECE.',
      },
      {
        label: 'Passive Acoustic Animal Density Estimation (Marques et al. 2013)',
        latex: String.raw`\hat{D} = \frac{n\,(1 - \hat{c})}{\pi w^2 \hat{P}\, T\, \hat{r}}`,
        caption:
          'Links acoustic detection count n, false-positive rate c, detection probability P within radius w, survey duration T, and cue production rate r.',
      },
    ],
    mechanism: [
      'Physics-informed data augmentation calls mariphony-physics directly to convolve training spectrograms with realistic Francois–Garrison pH/range attenuation and spherical spreading, reducing cross-basin domain shift.',
      'models/calibration.py fits scalar temperature T via NLL minimization and computes MC-Dropout predictive entropy, exposing calibrated_confidence, epistemic_uncertainty, and is_ood_mystery in FastAPI inference responses.',
      'weather/inversion.py inverts calibrated ambient PSD slopes across 1–20 kHz using Wenz (1962) wind-speed curves and Nystuen (1986) 5–15 kHz rainfall spectral signatures; edge/export.py exports INT8 quantized ONNX models targeting mariphony-hw.',
    ],
    figures: [
      {
        src: '/assets/benchmark_calibration_reliability.png',
        alt: 'Reliability diagram before and after temperature scaling',
        caption:
          'Figure 4.1 — Reliability diagram demonstrating Expected Calibration Error (ECE) reduction after post-hoc Temperature Scaling (Guo et al., 2017).',
      },
      {
        src: '/assets/separation_sisdr_benchmark.png',
        alt: '3-stem Bio/Geo/Anthro SI-SDR separation benchmark',
        caption:
          'Figure 4.2 — Scale-Invariant SDR (SI-SDR) benchmark across separated Biophony, Geophony, and Anthropophony stems.',
      },
    ],
    alternatives: [
      {
        alternative: 'Classical ecoacoustic indices (ACI, ADI, H, NDSI) alone',
        rejectionReason:
          'Snapping shrimp broadband impulses and vessel cavitation distort terrestrial-derived diversity indices; learned PCEN + SSL features decouple biological from anthropogenic energy.',
      },
      {
        alternative: 'Raw uncalibrated softmax argmax classification',
        rejectionReason:
          'Forces every unknown ocean sound into a known class with high confidence, corrupting biodiversity inventories and hiding novel mystery species.',
      },
    ],
    codeTrace: [
      {
        path: 'mariphony-ai/src/mariphony_ai/models/calibration.py',
        symbols: 'TemperatureScaler, mc_dropout_predict(), expected_calibration_error()',
        role: 'Post-hoc temperature scaling, ECE metric, epistemic uncertainty, and is_ood_mystery detection.',
      },
      {
        path: 'mariphony-ai/src/mariphony_ai/benchmarks/runner.py',
        symbols: 'run_benchmark(), scale_invariant_sdr()',
        role: 'Reproducible macro-F1, AUROC, ECE, SI-SDR, and Wenz/rain MAE benchmark runner.',
      },
      {
        path: 'mariphony-ai/src/mariphony_ai/benchmarks/checkpoint.py',
        symbols: 'save_checkpoint(), load_checkpoint(), verify_sha256()',
        role: 'Versioned safetensors/torch checkpoint persistence with SHA-256 integrity and model cards.',
      },
      {
        path: 'mariphony-ai/api/main.py',
        symbols: 'POST /v1/separate, POST /v1/density/estimate, POST /v1/weather/invert',
        role: 'FastAPI service on port 8002 powering the AI Workbench in mariphony-studio.',
      },
    ],
    limitations: [
      'v0.2.0 ships deterministic synthetic/reference benchmark weights and full training/evaluation pipelines; large-scale multi-basin SSL pretraining on full NOAA/MBARI petabyte archives is scheduled for v1.0.',
      'Marques et al. (2013) density estimates remain sensitive to species-specific cue production rate uncertainty, which should be propagated via Bayesian priors.',
    ],
    citations: ['lostanlen2019', 'leroux2019', 'guo2017', 'marques2013', 'wenz1962', 'nystuen1986'],
  },
  {
    id: 'ch-05',
    number: '05',
    repo: 'mariphony-twin',
    repoUrl: 'https://github.com/Mariphony/mariphony-twin',
    title: 'Ocean Digital Twin, PCoD & Sobol Sensitivity',
    subtitle: 'Non-AIS dark-fleet fusion, ray-traced emerging industrial footprints, stochastic PCoD, Sobol indices, and food-web cascades',
    gap:
      'Coastal noise maps built solely from AIS transponders miss small fishing craft and recreational boats ("dark fleet"). Emerging industries—deep-sea nodule mining, floating offshore wind mooring snaps, aquaculture deterrents, and AUV fleets—lack quantitative spatial models, and short-term decibel exceedances are rarely linked to 20-year population trajectories or trophic cascades.',
    whySummary: [
      'AIS transponders are legally mandated primarily for large commercial vessels (≥300 GT). In coastal waters, recreational and artisanal craft dominate local broadband soundscapes. Fusing AIS tracks (Wales–Heitmeyer / Ross source scaling) with passive acoustic boat detections maps the exact spatial dB noise gap.',
      'Deep-sea polymetallic nodule mining introduces three simultaneous acoustic sources—seafloor collectors, vertical riser pipes, and midwater sediment dewatering plumes—whose noise can propagate across hundreds of kilometers in the deep sound channel (Williams et al., 2022). Delegating propagation to mariphony-physics’s 2D Gaussian Beam Ray Tracer captures bathymetric shadowing and convergence zones.',
      'Translating daily acoustic disturbance into 20-year population trajectories via Population Consequences of Disturbance (PCoD; Pirotta et al., 2018) involves uncertain bioenergetic parameters. Variance-based Sobol global sensitivity analysis (Saltelli et al., 2010) quantifies exactly which parameters dominate population outcome variance.',
    ],
    equations: [
      {
        label: 'Sobol First-Order & Total-Effect Variance Indices (Saltelli et al. 2010)',
        latex: String.raw`S_i = \frac{\operatorname{Var}_{X_i}\!\left(\mathbb{E}_{\mathbf{X}_{\sim i}}[Y \mid X_i]\right)}{\operatorname{Var}(Y)}, \qquad S_{T_i} = 1 - \frac{\operatorname{Var}_{\mathbf{X}_{\sim i}}\!\left(\mathbb{E}_{X_i}[Y \mid \mathbf{X}_{\sim i}]\right)}{\operatorname{Var}(Y)}`,
        caption:
          'Computed in sensitivity.py via Saltelli quasi-random sampling across PCoD disturbance days, foraging loss, metabolic rate, and calf survival.',
      },
      {
        label: 'Multi-Stressor 4-Tier Trophic Cascade Coupling',
        latex: String.raw`\frac{dB_i}{dt} = r_i B_i\left(1 - \frac{B_i}{K_i}\right) - \sum_j a_{ij} B_i B_j + \sum_k e_{ki} a_{ki} B_k B_i - M_i(\mathbf{S}_{\text{acoust}}, \Delta T, \Delta\text{pH}, \text{O}_2, F)\,B_i`,
        caption:
          'Couples plankton_larvae → forage_fish → benthic_invertebrates → apex_marine_mammals with additive and synergistic stressor interaction matrices.',
      },
    ],
    mechanism: [
      'vessels/ais_ingest.py parses AIS CSV/GeoJSON tracks (MMSI, length, SOG, draught, ship type), estimates broadband source levels, and fuses them with passive acoustic detections in non_ais_mapper.py.',
      'sources/emerging_noise.py supports both fast "analytical" spreading and "ray_trace" mode delegating radial TL(r, z) to mariphony-physics/ray_tracer.py for DeepSeaMiningSource, FloatingOffshoreWindSource, AquacultureDeterrentSource, and AutonomousMarineDroneSource.',
      'ecology/pcod.py runs 20-year Monte Carlo bioenergetic simulations (mean, 5th/95th percentiles, quasi-extinction probability) for Ziphiidae, coastal baleen whales, vocal teleost fishes, and benthic crustaceans, coupled with ecology/sensitivity.py Sobol rankings.',
    ],
    figures: [
      {
        src: '/assets/pcod_population_trajectory.png',
        alt: '20-year stochastic PCoD population trajectory',
        caption:
          'Figure 5.1 — 20-year Monte Carlo PCoD population trajectory comparing undisturbed baseline against chronic foraging disturbance (mean + 5th–95th percentiles).',
      },
      {
        src: '/assets/pcod_sobol_sensitivity.png',
        alt: 'Sobol first-order and total-effect sensitivity indices for PCoD parameters',
        caption:
          'Figure 5.2 — Global variance-based Sobol sensitivity indices (S_i and S_Ti) ranking which bioenergetic parameters drive PCoD decline uncertainty.',
      },
    ],
    alternatives: [
      {
        alternative: 'AIS-only shipping noise heatmaps',
        rejectionReason:
          'Systematically underestimates coastal small-vessel noise in marine protected areas and coral/kelp habitats by 6–15 dB.',
      },
      {
        alternative: 'One-at-a-time (OAT) local parameter sensitivity',
        rejectionReason:
          'Misses nonlinear parameter interactions (e.g., disturbance days × foraging loss fraction); Sobol total-effect S_Ti captures full interaction variance.',
      },
    ],
    codeTrace: [
      {
        path: 'mariphony-twin/src/mariphony_twin/vessels/ais_ingest.py',
        symbols: 'parse_ais_tracks(), estimate_vessel_source_level()',
        role: 'AIS CSV/GeoJSON ingestion and Ross/Wales–Heitmeyer vessel source-level estimation.',
      },
      {
        path: 'mariphony-twin/src/mariphony_twin/sources/emerging_noise.py',
        symbols: 'DeepSeaMiningSource, FloatingOffshoreWindSource, simulate_source_footprint(propagation_mode="ray_trace")',
        role: 'Emerging industrial noise footprints with analytical and 2D ray-trace propagation modes.',
      },
      {
        path: 'mariphony-twin/src/mariphony_twin/ecology/pcod.py',
        symbols: 'simulate_pcod(), PcodRequest, TaxonPreset',
        role: '20-year stochastic bioenergetic PCoD simulator with 4 marine taxon presets.',
      },
      {
        path: 'mariphony-twin/src/mariphony_twin/ecology/sensitivity.py',
        symbols: 'compute_pcod_sobol_sensitivity(), PcodSensitivityRequest',
        role: 'Saltelli (2010) Sobol S_i and S_Ti global sensitivity analysis for PCoD.',
      },
      {
        path: 'mariphony-twin/src/mariphony_twin/ecology/multi_stressor.py',
        symbols: 'simulate_multi_stressor_cascade(), MultiStressorRequest, InteractionMode',
        role: 'Synergistic multi-stressor risk cube and 4-tier marine food-web cascade solver.',
      },
    ],
    limitations: [
      'Ecological parameters in PCoD and the 4-tier food-web solver are literature-informed presets; site-specific environmental impact assessments require local tagging and prey-field calibration.',
      'Emerging industrial source spectra (especially commercial-scale deep-sea nodule collectors) remain empirically sparse and carry significant source-level uncertainty.',
    ],
    citations: ['williams2022', 'pirotta2018', 'saltelli2010', 'jensen2011', 'duarte2021'],
  },
  {
    id: 'ch-06',
    number: '06',
    repo: 'mariphony-policy',
    repoUrl: 'https://github.com/Mariphony/mariphony-policy',
    title: 'Multi-Taxa Regulation, Weighting & Reef Restoration',
    subtitle: 'NMFS (2024) v3.0 & Southall (2019) auditory weighting, particle-motion limits, Ross slowdowns, and BACI reef enrichment',
    gap:
      'Legacy marine noise regulations focus almost exclusively on acute Permanent Threshold Shift (PTS) in marine mammals using unweighted or outdated pressure limits—ignoring beaked whale behavioral sensitivity, fish/invertebrate particle acceleration thresholds, chronic communication masking, and rigorous statistical validation of acoustic reef restoration.',
    whySummary: [
      'Marine mammal hearing spans five distinct functional groups—Low-Frequency (LF), High-Frequency (HF), Very High-Frequency (VHF), Phocid Pinnipeds in Water (PCW), and Otariids in Water (OCW). Evaluating 24-hour cumulative Sound Exposure Level (SEL_24h) requires exact frequency weighting functions W_aud(f) defined by Southall et al. (2019) and updated in NOAA/NMFS (2024) Technical Guidance v3.0 (NMFS-OPR-71).',
      'Commercial vessel radiated noise scales steeply with speed—approximated by Ross’s 60 log10(v1/v2) power law and empirically confirmed by MacGillivray et al. (2019) in the ECHO voluntary slowdown trials. Dynamic speed-reduction corridors cut broadband acoustic energy by 6–12 dB while preserving port transit schedules.',
      'Acoustic enrichment (playing healthy reef soundscapes on degraded coral reefs) can double juvenile fish settlement (Gordon et al., 2019), but only when playback reproduces realistic particle motion without tank/speaker distortion and is validated with Before-After Control-Impact (BACI) statistics.',
    ],
    equations: [
      {
        label: 'NMFS (2024) v3.0 & Southall (2019) Auditory Weighting Function',
        latex: String.raw`W_{\text{aud}}(f) = C + 10\log_{10}\!\left[\frac{(f/f_1)^{2a}}{\left(1 + (f/f_1)^2\right)^{a}\left(1 + (f/f_2)^2\right)^{b}}\right]\;\text{dB}`,
        caption:
          'Exact 5-parameter auditory weighting filter implemented in weighting.py for LF, HF, VHF, PCW, and OCW hearing groups.',
      },
      {
        label: 'Ross (1976) / MacGillivray (2019) Vessel Slowdown Source Reduction',
        latex: String.raw`\Delta L_S = 60\log_{10}\!\left(\frac{v_{\text{baseline}}}{v_{\text{target}}}\right)\;\text{dB}`,
        caption:
          'Slowing a vessel from 18 kn to 11 kn reduces broadband radiated source level by ~12.8 dB (~95% acoustic intensity reduction).',
      },
    ],
    mechanism: [
      'thresholds/weighting.py implements both NMFS 2024 v3.0 (NMFS-OPR-71) and Southall 2019 parameter tables, integrating 1/3-octave or broadband spectra into weighted L_E,p,24h (AUD INJ and TTS) margins.',
      'thresholds/rulebook.py evaluates weighted mammal SEL_24h alongside unweighted L_p,0-pk, Ziphiidae behavioral ceilings, Popper & Hawkins (2018) fish/invertebrate particle acceleration limits, and communication masking percentage.',
      'examples/case_studies/ ships three reproducible end-to-end policy scripts: (01) Shipping Slowdown Corridor, (02) Deep-Sea Mining Multi-Taxa EIA, and (03) Coral Reef Acoustic Enrichment BACI Trial.',
    ],
    figures: [
      {
        src: '/assets/auditory_weighting_curves.png',
        alt: 'NMFS 2024 v3.0 and Southall 2019 auditory frequency weighting curves',
        caption:
          'Figure 6.1 — Auditory frequency-weighting curves W_aud(f) across LF, HF, VHF, PCW, and OCW functional hearing groups (NMFS 2024 v3.0).',
      },
      {
        src: '/assets/multitaxa_threshold_matrix.png',
        alt: 'Multi-taxa pressure, particle motion, and masking threshold comparison',
        caption:
          'Figure 6.2 — Legacy pressure-only marine mammal thresholds vs Mariphony’s multi-taxa pressure + particle-motion + masking rulebook.',
      },
    ],
    labs: ['policy-weighting'],
    alternatives: [
      {
        alternative: 'Flat unweighted 160 dB / 180 dB step thresholds',
        rejectionReason:
          'Scientifically obsolete since Southall (2019) and NMFS (2024); ignores frequency-dependent hearing sensitivity, exposure duration, and particle motion.',
      },
      {
        alternative: 'Static seasonal vessel exclusion zones only',
        rejectionReason:
          'Dynamic acoustic-triggered slowdown corridors adapt to real-time whale detections while minimizing commercial shipping disruption.',
      },
    ],
    codeTrace: [
      {
        path: 'mariphony-policy/src/mariphony_policy/thresholds/weighting.py',
        symbols: 'auditory_weighting_db(), compute_weighted_sel_24h_db(), evaluate_weighted_spectrum(), GuidanceStandard',
        role: 'Exact NMFS (2024) v3.0 and Southall (2019) frequency-weighting filters and SEL_24h integration.',
      },
      {
        path: 'mariphony-policy/src/mariphony_policy/thresholds/rulebook.py',
        symbols: 'evaluate_multitaxa_compliance()',
        role: 'Unified compliance engine spanning cetaceans, Ziphiidae, fishes, invertebrates, and larvae.',
      },
      {
        path: 'mariphony-policy/src/mariphony_policy/maritime/routing.py',
        symbols: 'plan_slowdown_corridor(), plan_corridor_from_localization(), source_level_reduction_db()',
        role: 'Dynamic whale-safe vessel slowdown corridors with 2σ localization uncertainty padding emitting GeoJSON.',
      },
      {
        path: 'mariphony-policy/src/mariphony_policy/restoration/enrichment.py',
        symbols: 'plan_enrichment(), track_baci(), evaluate_baci_period()',
        role: 'Calibrated particle-motion reef playback planner and BACI statistical test.',
      },
    ],
    limitations: [
      'Ross’s 60 log10(v1/v2) scaling is an average fleet law; individual hull/propeller cavitation inception speeds vary by vessel class and draught.',
      'Particle-motion injury and behavioral thresholds for many marine invertebrates remain active research frontiers; rulebook values are explicitly tagged with confidence levels.',
    ],
    citations: ['nmfs2024', 'southall2019', 'macgillivray2019', 'gordon2019', 'popper2018', 'ross1976'],
  },
  {
    id: 'ch-07',
    number: '07',
    repo: 'mariphony-hw',
    repoUrl: 'https://github.com/Mariphony/mariphony-hw',
    title: 'Open Hardware, C11 Edge Firmware & Metrology',
    subtitle: '<$250 4-channel vector sensor node, KiCad PCB, Lamé pressure vessels, 50-byte CRC-16 telemetry, and JCGM 100:2008 GUM uncertainty',
    gap:
      'Commercial scientific hydrophones cost $5,000–$30,000+, rarely measure 3-axis particle motion, lack open schematics or calibration uncertainty budgets, and cannot stream raw audio over underwater acoustic modems or Iridium satellite links.',
    whySummary: [
      'A <$250 4-channel open-hardware node pairs a piezo hydrophone + ultra-low-noise JFET preamplifier (Channel 0) with a 3-axis MEMS accelerometer particle-motion vector sensor (Channels 1–3) and a seabed geophone header, digitized by a 24-bit simultaneous-sampling ADC and disciplined by a 1PPS multi-modal trigger pin.',
      'Deep-ocean housings fail either by material yielding (Lamé thick-walled cylinder hoop/radial stress + von Mises criterion) or elastic shell buckling. Parametric OpenSCAD designs paired with a Python structural validator compute exact safe operating depth and safety factor for Aluminum 6061-T6, Titanium Grade 5, and POM/Delrin.',
      'Because satellite (Iridium SBD) and LoRa links have severe byte and energy budgets, the C11 firmware runs INT8 quantized inference at the edge and transmits only a deterministic 50-byte big-endian alert packet protected by CRC-16-CCITT (byte-for-byte identical between C11 and Python).',
      'Low-cost open hardware achieves research metrology grade only when its calibration curve includes a formal JCGM 100:2008 (GUM) uncertainty budget combining hydrophone sensitivity, preamp resistor tolerance, ADC reference drift, and temperature drift into expanded uncertainty U (k = 2, 95% coverage).',
    ],
    equations: [
      {
        label: 'Lamé Thick-Walled Cylinder Stress & von Mises Yield',
        latex: String.raw`\sigma_\theta(r_i) = -\frac{2 P_o r_o^2}{r_o^2 - r_i^2}, \qquad \sigma_{\text{vM}} = \sqrt{\sigma_\theta^2 - \sigma_\theta \sigma_z + \sigma_z^2} \le \frac{\sigma_y}{\text{SF}}`,
        caption:
          'Evaluated alongside elastic buckling critical pressure P_cr in pressure_vessel.py for 6061-T6 Al, Ti-6Al-4V, and Delrin.',
      },
      {
        label: 'JCGM 100:2008 (GUM) Combined & Expanded Calibration Uncertainty',
        latex: String.raw`u_c(M) = \sqrt{\sum_{i=1}^{N}\left(\frac{\partial M}{\partial x_i}\,u(x_i)\right)^2}, \qquad U = k \cdot u_c(M) \quad (k = 2,\; \approx 95\%\text{ coverage})`,
        caption:
          'Propagates hydrophone sensitivity, AFE gain resistor tolerance, ADC V_ref drift, and temperature coefficient into mariphony-spec CalibrationCurve.',
      },
    ],
    mechanism: [
      'electronics/kicad/ ships valid KiCad S-expression schematic (mariphony_node.kicad_sch) and 2-layer PCB (mariphony_node.kicad_pcb) files verified 1:1 against electronics/bom.csv by test_kicad_consistency.py.',
      'firmware/src/ implements a lock-free 4-channel DMA ring buffer (ring_buffer.c), 50-byte binary telemetry codec with CRC-16-CCITT (telemetry_packet.c), INT8 quantized spectral/whale/vessel trigger (edge_runner.c), and STM32U5/ESP32-S3 HAL bridge (firmware/hal/), all compiled with -Wall -Wextra -Werror and tested via CMake/CTest.',
      'tools/src/mariphony_hw_tools/power_budget.py solves the exact sampling-rate vs battery endurance trade-off across continuous, duty-cycled, and Edge-AI wake modes.',
    ],
    figures: [
      {
        src: '/assets/gum_calibration_uncertainty.png',
        alt: 'Hydrophone sensitivity curve with JCGM 100:2008 k=2 expanded uncertainty band',
        caption:
          'Figure 7.1 — Bench calibration sensitivity curve with JCGM 100:2008 (GUM) k = 2 (95%) expanded uncertainty envelope.',
      },
      {
        src: '/assets/pressure_vessel_safety.png',
        alt: 'Pressure vessel safety factor vs operating depth for Al 6061-T6, Ti-6Al-4V, and Delrin',
        caption:
          'Figure 7.2 — Lamé yield and elastic buckling safety factors across coastal and abyssal depths for Aluminum 6061-T6, Titanium Grade 5, and Delrin.',
      },
    ],
    labs: ['telemetry-packet'],
    alternatives: [
      {
        alternative: 'JSON or Protobuf over LoRa / Iridium SBD',
        rejectionReason:
          'JSON payloads exceed 220 bytes (multiple LoRa/SBD fragments and 4× transmit energy); the fixed 50-byte big-endian binary struct fits cleanly in a single SF12 LoRa or Iridium SBD frame.',
      },
      {
        alternative: 'Single-channel hydrophone without MEMS vector sensor',
        rejectionReason:
          'Cannot measure 3-axis particle acceleration required for fish and benthic invertebrate studies or resolve directional bearing without a bulky multi-hydrophone array.',
      },
    ],
    codeTrace: [
      {
        path: 'mariphony-hw/firmware/src/telemetry_packet.c',
        symbols: 'mariphony_telemetry_encode(), mariphony_telemetry_decode(), mariphony_crc16_ccitt()',
        role: 'Exact 50-byte binary satellite/LoRa alert packet codec verified byte-for-byte against Python.',
      },
      {
        path: 'mariphony-hw/firmware/src/ring_buffer.c',
        symbols: 'mariphony_rb_push_frame(), mariphony_rb_pop_frame()',
        role: 'Lock-free 4-channel (P, Vx, Vy, Vz) DMA ring buffer with UTC/PPS timestamps.',
      },
      {
        path: 'mariphony-hw/tools/src/mariphony_hw_tools/calibration_bench.py',
        symbols: 'compute_gum_uncertainty(), run_bench_calibration(), export_calibration_json()',
        role: 'JCGM 100:2008 (GUM) k=2 uncertainty propagation exporting valid mariphony-spec JSON.',
      },
      {
        path: 'mariphony-hw/tools/src/mariphony_hw_tools/pressure_vessel.py',
        symbols: 'analyze_pressure_vessel(), VesselMaterial, lame_inner_wall_stresses()',
        role: 'Lamé thick-walled cylinder yield + von Mises + elastic buckling depth calculator.',
      },
      {
        path: 'mariphony-hw/electronics/kicad/mariphony_node.kicad_sch',
        symbols: '4-channel JFET AFE + MEMS + 24-bit ADC + MCU',
        role: 'KiCad S-expression schematic & 2-layer PCB verified 1:1 against bom.csv.',
      },
    ],
    limitations: [
      'The KiCad PCB and OpenSCAD housings are verified programmatically (S-expression/BOM parity and Lamé/buckling math) but require physical hydrostatic tank testing and EMC bench sign-off before abyssal deployment.',
      'Neutrally buoyant vector-sensor suspension requires careful syntactic-foam trim in field deployments to avoid tether-strumming self-noise below 20 Hz.',
    ],
    citations: ['jcgm2008', 'iso18405_2017', 'nedelec2016', 'urick1983'],
  },
  {
    id: 'ch-08',
    number: '08',
    repo: 'mariphony-studio',
    repoUrl: 'https://github.com/Mariphony/mariphony-studio',
    title: 'Zero-Animation Scientific Instrument Cockpit',
    subtitle: 'Decoupled 5-service FastAPI orchestration, Three.js 3D Tank, ECharts 2D Ray Trace, and MapLibre Ocean Twin',
    gap:
      'Scientific Python tools are frequently wrapped in brittle Streamlit or Gradio prototypes that cannot sustain 60 fps WebGL standing-wave visualization, dark-mode geospatial overlays, multi-service health telemetry, or deterministic keyboard-driven workflows.',
    whySummary: [
      'A decoupled Vite + React + TypeScript frontend talking to five independent FastAPI microservices (physics:8000, vault:8001, ai:8002, twin:8003, policy:8004) keeps heavy scientific Python dependencies isolated while delivering a responsive, precision instrument UI.',
      'The visual design follows an obsidian #09090B scientific instrument aesthetic (#0F0F12 panels, 1px rgba(255,255,255,0.08) hairlines, Inter + JetBrains Mono tabular-nums, zero neon glows, zero gradients, and zero chart animations) so every pixel conveys measured data rather than decorative motion.',
    ],
    equations: [],
    mechanism: [
      'Five live health indicators in the 48px top bar poll /health across ports 8000–8004, switching cleanly between live backend computation and explicit offline status without silent fallbacks.',
      'Each workspace exposes the full v0.2.0 scientific API surface: Three.js 3D Tank + ECharts 2D Ray Trace TL heatmap (Physics), tiled spectrogram + HMD spectrum + public dataset loader (Vault), calibrated uncertainty + OOD mystery badges + 3-stem mixer (AI), MapLibre dark ocean map + ray-trace toggle + Sobol sensitivity bars (Twin), and NMFS 2024 v3.0 compliance matrix + slowdown corridor generator (Policy).',
    ],
    figures: [
      {
        src: '/assets/physics-ray-trace.png',
        alt: 'Mariphony Studio 2D Ray Trace TL heatmap workspace',
        caption:
          'Figure 8.1 — Mariphony Studio Physics Workspace rendering live 2D Gaussian beam ray trajectories and TL(r, z) heatmap from port 8000.',
      },
      {
        src: '/assets/vault-hmd-connectors.png',
        alt: 'Mariphony Studio Sound Vault HMD spectrum and public dataset connector drawer',
        caption:
          'Figure 8.2 — Sound Vault Workspace displaying Hybrid Millidecade Spectra and public NOAA/MBARI/ReefSet/Watkins/ShipsEar connectors from port 8001.',
      },
    ],
    alternatives: [
      {
        alternative: 'Streamlit / Gradio / Dash Python wrappers',
        rejectionReason:
          'Full-script reruns break interactive 3D Three.js camera state, MapLibre layers, and multi-microservice fault isolation.',
      },
      {
        alternative: 'Single monolithic backend serving all 5 domains',
        rejectionReason:
          'Couples PyTorch/ONNX (ai) with Zarr/STAC (vault) and SciPy propagation (physics) into one fragile dependency graph; 5 independent services compose cleanly via Docker Compose.',
      },
    ],
    codeTrace: [
      {
        path: 'mariphony-studio/web/src/workspaces/PhysicsWorkspace.tsx',
        symbols: 'Tank3DView, RayTrace2DView, AcidificationView',
        role: '3D Three.js Tank Calibrator, 2D Gaussian Beam Ray Trace, and pH absorption explorer.',
      },
      {
        path: 'mariphony-studio/web/src/workspaces/VaultWorkspace.tsx',
        symbols: 'HmdSpectrumView, PublicDatasetDrawer, SanitizerView',
        role: 'Tiled spectrogram, HMD spectrum viewer, and public archive connectors.',
      },
      {
        path: 'mariphony-studio/web/src/workspaces/TwinWorkspace.tsx',
        symbols: 'OceanMap, PcodTrajectory, SobolSensitivityBars',
        role: 'MapLibre dark ocean twin, ray-traced industrial footprints, and Sobol sensitivity rankings.',
      },
      {
        path: 'mariphony-studio/docker-compose.yml',
        symbols: 'physics:8000, vault:8001, ai:8002, twin:8003, policy:8004, studio:5173',
        role: 'Zero-hardcoded-path multi-service orchestrator for the full ecosystem.',
      },
    ],
    limitations: [
      'Requires local or containerized FastAPI backends on ports 8000–8004 for live server-side compute; this publication embeds pure-TypeScript client-side labs so readers can explore core physics, policy, and telemetry math with zero backend setup.',
    ],
    citations: ['tyack2023', 'duarte2021'],
  },
]
