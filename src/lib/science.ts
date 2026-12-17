/**
 * Pure-TypeScript scientific calculations mirroring Mariphony Python & C11 modules:
 * - Mackenzie (1981) seawater sound speed
 * - Francois & Garrison (1982, Parts I & II) pH-aware seawater absorption
 * - Rectangular water tank eigenmodes & Schroeder cutoff (Rogers et al., 2016)
 * - Spherical-wave near-field 1/kr particle velocity boost (Nedelec et al., 2016)
 * - NMFS (2024) v3.0 (NMFS-OPR-71) & Southall (2019) auditory weighting W_aud(f)
 * - Ross (1976) / MacGillivray (2019) vessel speed slowdown delta SL
 * - Exact 50-byte binary telemetry packet & CRC-16-CCITT (telemetry_packet.c)
 */

export function mackenzieSoundSpeedMs(tempC: number, salinityPsu: number, depthM: number): number {
  const T = tempC
  const S = salinityPsu
  const D = depthM
  return (
    1448.96 +
    4.591 * T -
    5.304e-2 * T * T +
    2.374e-4 * T * T * T +
    1.34 * (S - 35.0) +
    1.63e-2 * D +
    1.675e-7 * D * D -
    1.025e-2 * T * (S - 35.0) -
    7.139e-13 * T * D * D * D
  )
}

export function francoisGarrisonDbPerKm(
  freqHz: number,
  tempC: number,
  salinityPsu: number,
  depthM: number,
  ph: number,
): { total: number; boric: number; mgso4: number; pureWater: number } {
  const f = freqHz / 1000.0 // kHz
  const T = tempC
  const S = salinityPsu
  const D = depthM
  const c = mackenzieSoundSpeedMs(T, S, D)

  // Boric acid relaxation (Part II)
  const A1 = (8.86 / c) * 10 ** (0.78 * ph - 5.0)
  const P1 = 1.0
  const f1 = 2.8 * Math.sqrt(S / 35.0) * 10 ** (4.0 - 1245.0 / (T + 273.0))
  const boric = (A1 * P1 * f1 * f * f) / (f1 * f1 + f * f)

  // Magnesium sulfate relaxation (Part I)
  const A2 = 21.44 * (S / c) * (1.0 + 0.025 * T)
  const P2 = 1.0 - 1.37e-4 * D + 6.2e-9 * D * D
  const f2 = (8.17 * 10 ** (8.0 - 1990.0 / (T + 273.0))) / (1.0 + 0.0018 * (S - 35.0))
  const mgso4 = (A2 * P2 * f2 * f * f) / (f2 * f2 + f * f)

  // Pure water viscosity (Part I)
  const A3 =
    T <= 20.0
      ? 4.937e-4 - 2.59e-5 * T + 9.11e-7 * T * T - 1.5e-8 * T * T * T
      : 3.964e-4 - 1.146e-5 * T + 1.45e-7 * T * T - 6.5e-10 * T * T * T
  const P3 = 1.0 - 3.83e-5 * D + 4.9e-10 * D * D
  const pureWater = A3 * P3 * f * f

  return { total: boric + mgso4 + pureWater, boric, mgso4, pureWater }
}

export interface TankAnalysis {
  soundSpeedMs: number
  schroederCutoffHz: number
  nearestModeHz: number
  nearestIndices: [number, number, number]
  relativeDetuning: number
  risk: 'SAFE' | 'CAUTION' | 'SEVERE'
  modesHz: { freq: number; label: string }[]
}

export function analyzeRectangularTank(
  lengthM: number,
  widthM: number,
  waterDepthM: number,
  targetFreqHz: number,
  t60s = 0.25,
  soundSpeedMs = 1500.0,
): TankAnalysis {
  const volume = Math.max(1e-4, lengthM * widthM * waterDepthM)
  const schroederCutoffHz = 2000.0 * Math.sqrt(t60s / volume)

  const modes: { freq: number; indices: [number, number, number]; label: string }[] = []
  for (let nx = 0; nx <= 4; nx += 1) {
    for (let ny = 0; ny <= 4; ny += 1) {
      for (let nz = 0; nz <= 4; nz += 1) {
        const freq =
          (soundSpeedMs / 2.0) *
          Math.sqrt((nx / lengthM) ** 2 + (ny / widthM) ** 2 + ((nz + 0.5) / waterDepthM) ** 2)
        modes.push({ freq, indices: [nx, ny, nz], label: `(${nx},${ny},${nz})` })
      }
    }
  }
  modes.sort((a, b) => a.freq - b.freq)

  let nearest = modes[0]
  let bestDiff = Math.abs(targetFreqHz - nearest.freq)
  for (const m of modes) {
    const diff = Math.abs(targetFreqHz - m.freq)
    if (diff < bestDiff) {
      bestDiff = diff
      nearest = m
    }
  }
  const relativeDetuning = bestDiff / Math.max(1.0, nearest.freq)
  const risk: 'SAFE' | 'CAUTION' | 'SEVERE' =
    targetFreqHz < schroederCutoffHz && relativeDetuning < 0.08
      ? 'SEVERE'
      : targetFreqHz < schroederCutoffHz || relativeDetuning < 0.15
        ? 'CAUTION'
        : 'SAFE'

  return {
    soundSpeedMs,
    schroederCutoffHz,
    nearestModeHz: nearest.freq,
    nearestIndices: nearest.indices,
    relativeDetuning,
    risk,
    modesHz: modes.slice(0, 14).map((m) => ({ freq: m.freq, label: m.label })),
  }
}

export function nearFieldVelocityBoost(kr: number): number {
  return Math.sqrt(1.0 + 1.0 / (kr * kr))
}

export type HearingGroupId = 'LF' | 'HF' | 'VHF' | 'PCW' | 'OCW'
export type WeightingStandardId = 'nmfs_2024_v3' | 'southall_2019'

interface WeightingParamSet {
  label: string
  color: string
  a: number
  b: number
  f1Khz: number
  f2Khz: number
  cDb: number
}

export const WEIGHTING_PARAMS: Record<WeightingStandardId, Record<HearingGroupId, WeightingParamSet>> = {
  nmfs_2024_v3: {
    LF: { label: 'LF Cetaceans', color: '#38BDF8', a: 0.99, b: 5.0, f1Khz: 0.168, f2Khz: 26.6, cDb: 0.12 },
    HF: { label: 'HF Cetaceans', color: '#A78BFA', a: 1.55, b: 5.0, f1Khz: 1.73, f2Khz: 129.0, cDb: 0.32 },
    VHF: { label: 'VHF Cetaceans', color: '#F43F5E', a: 2.23, b: 5.0, f1Khz: 5.93, f2Khz: 186.0, cDb: 0.91 },
    PCW: { label: 'Phocid (PCW)', color: '#10B981', a: 1.63, b: 5.0, f1Khz: 0.81, f2Khz: 68.3, cDb: 0.29 },
    OCW: { label: 'Otariid (OCW)', color: '#F59E0B', a: 1.58, b: 5.0, f1Khz: 2.53, f2Khz: 43.8, cDb: 1.37 },
  },
  southall_2019: {
    LF: { label: 'LF Cetaceans', color: '#38BDF8', a: 1.0, b: 2.0, f1Khz: 0.2, f2Khz: 19.0, cDb: 0.13 },
    HF: { label: 'HF Cetaceans', color: '#A78BFA', a: 1.6, b: 2.0, f1Khz: 8.8, f2Khz: 110.0, cDb: 1.2 },
    VHF: { label: 'VHF Cetaceans', color: '#F43F5E', a: 1.8, b: 2.0, f1Khz: 12.0, f2Khz: 140.0, cDb: 1.36 },
    PCW: { label: 'Phocid (PCW)', color: '#10B981', a: 1.0, b: 2.0, f1Khz: 1.9, f2Khz: 30.0, cDb: 0.75 },
    OCW: { label: 'Otariid (OCW)', color: '#F59E0B', a: 2.0, b: 2.0, f1Khz: 0.94, f2Khz: 25.0, cDb: 0.64 },
  },
}

export function auditoryWeightingDb(
  freqHz: number,
  group: HearingGroupId,
  standard: WeightingStandardId,
): number {
  const p = WEIGHTING_PARAMS[standard][group]
  const fKhz = freqHz / 1000.0
  const r1 = fKhz / p.f1Khz
  const r2 = fKhz / p.f2Khz
  const num = r1 ** (2.0 * p.a)
  const den = (1.0 + r1 * r1) ** p.a * (1.0 + r2 * r2) ** p.b
  return p.cDb + 10.0 * Math.log10(Math.max(num / den, 1e-300))
}

export function rossSlowdownReductionDb(baselineKn: number, targetKn: number): number {
  return 60.0 * Math.log10(Math.max(1.0, baselineKn) / Math.max(1.0, targetKn))
}

export interface TelemetryFieldSpec {
  id: string
  cField: string
  cType: string
  startByte: number
  length: number
  color: string
  units: string
  sampleDecoded: string
  hexBytes: string[]
  description: string
}

export function crc16Ccitt(bytes: number[]): number {
  let crc = 0xffff
  for (const b of bytes) {
    crc ^= (b & 0xff) << 8
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
    }
  }
  return crc
}

const SAMPLE_PAYLOAD_48: number[] = [
  0x4d, 0x50, // magic "MP"
  0x01, // version 1
  0x03, // flags: PPS_LOCKED | EDGE_TRIGGER
  0x00, 0x00, 0x00, 0x00, 0x00, 0x4d, 0x50, 0x01, // node_id
  0x00, 0x00, 0x01, 0x9b, 0x26, 0x7c, 0x3b, 0x00, // timestamp_utc_ms
  0x1a, 0x39, 0xde, 0x80, // lat_e7 (+44.000000 deg)
  0xda, 0x62, 0x5a, 0x80, // lon_e7 (-63.108851 deg)
  0x42, 0x49, 0x4f, 0x2e, 0x4d, 0x41, 0x4d, 0x4d, 0x41, 0x4c, 0x00, 0x00, // "BIO.MAMMAL"
  0xe6, // confidence_u8 = 230 (90.2%)
  0x34, 0xbc, // spl_db_x100 = 13500 (135.00 dB)
  0x26, 0x48, // accel_db_x100 = 9800 (98.00 dB)
  0x1c, 0x20, // battery_mv = 7200 mV
  0x2a, // seq_num = 42
]

const SAMPLE_CRC = crc16Ccitt(SAMPLE_PAYLOAD_48)
export const SAMPLE_PACKET_50: number[] = [
  ...SAMPLE_PAYLOAD_48,
  (SAMPLE_CRC >> 8) & 0xff,
  SAMPLE_CRC & 0xff,
]

const hex = (slice: number[]) => slice.map((b) => b.toString(16).toUpperCase().padStart(2, '0'))

export const TELEMETRY_FIELDS: TelemetryFieldSpec[] = [
  {
    id: 'magic',
    cField: 'MARIPHONY_TELEMETRY_MAGIC',
    cType: 'uint16_t (BE)',
    startByte: 0,
    length: 2,
    color: '#38BDF8',
    units: 'ASCII "MP"',
    sampleDecoded: '0x4D50 ("MP")',
    hexBytes: hex(SAMPLE_PACKET_50.slice(0, 2)),
    description: 'Fixed 2-byte frame sync header for LoRa/Iridium SBD packet framing.',
  },
  {
    id: 'version',
    cField: 'MARIPHONY_TELEMETRY_VERSION',
    cType: 'uint8_t',
    startByte: 2,
    length: 1,
    color: '#38BDF8',
    units: 'Wire schema rev',
    sampleDecoded: 'v1 (0x01)',
    hexBytes: hex(SAMPLE_PACKET_50.slice(2, 3)),
    description: 'Wire format version checked before decoding payload fields.',
  },
  {
    id: 'flags',
    cField: 'pkt.flags',
    cType: 'uint8_t bitmask',
    startByte: 3,
    length: 1,
    color: '#F59E0B',
    units: 'Bit 0: PPS, Bit 1: Edge',
    sampleDecoded: '0x03 (PPS_LOCKED | EDGE_TRIGGER)',
    hexBytes: hex(SAMPLE_PACKET_50.slice(3, 4)),
    description: 'Indicates GNSS 1PPS lock state and INT8 Edge-AI trigger provenance.',
  },
  {
    id: 'node_id',
    cField: 'pkt.node_id',
    cType: 'uint64_t (BE)',
    startByte: 4,
    length: 8,
    color: '#A78BFA',
    units: '64-bit hardware ID',
    sampleDecoded: '0x00000000004D5001',
    hexBytes: hex(SAMPLE_PACKET_50.slice(4, 12)),
    description: 'Globally unique deployment node identifier matching mariphony-spec sensor_id.',
  },
  {
    id: 'timestamp',
    cField: 'pkt.timestamp_utc_ms',
    cType: 'uint64_t (BE)',
    startByte: 12,
    length: 8,
    color: '#38BDF8',
    units: 'UTC milliseconds',
    sampleDecoded: '1765877299968 ms',
    hexBytes: hex(SAMPLE_PACKET_50.slice(12, 20)),
    description: 'PPS-disciplined UTC epoch timestamp synchronized with eDNA/camera triggers.',
  },
  {
    id: 'lat',
    cField: 'pkt.lat_e7',
    cType: 'int32_t (BE)',
    startByte: 20,
    length: 4,
    color: '#10B981',
    units: 'WGS84 deg × 10⁷',
    sampleDecoded: '+44.000000° N',
    hexBytes: hex(SAMPLE_PACKET_50.slice(20, 24)),
    description: 'Fixed-point latitude with ~1.1 cm resolution without IEEE-754 float bloat.',
  },
  {
    id: 'lon',
    cField: 'pkt.lon_e7',
    cType: 'int32_t (BE)',
    startByte: 24,
    length: 4,
    color: '#10B981',
    units: 'WGS84 deg × 10⁷',
    sampleDecoded: '-63.108851° W',
    hexBytes: hex(SAMPLE_PACKET_50.slice(24, 28)),
    description: 'Fixed-point longitude packed in 4 signed big-endian bytes.',
  },
  {
    id: 'ontology',
    cField: 'pkt.ontology_code[12]',
    cType: 'char[12] ASCII',
    startByte: 28,
    length: 12,
    color: '#F59E0B',
    units: 'mariphony-spec code',
    sampleDecoded: '"BIO.MAMMAL"',
    hexBytes: hex(SAMPLE_PACKET_50.slice(28, 40)),
    description: 'Zero-padded mariphony-spec hierarchical taxon or mystery-sound ontology code.',
  },
  {
    id: 'confidence',
    cField: 'pkt.confidence_u8',
    cType: 'uint8_t',
    startByte: 40,
    length: 1,
    color: '#A78BFA',
    units: '0..255 → [0, 1]',
    sampleDecoded: '230 (90.2%)',
    hexBytes: hex(SAMPLE_PACKET_50.slice(40, 41)),
    description: 'Quantized calibrated probability from the INT8 Edge-AI runner.',
  },
  {
    id: 'spl',
    cField: 'pkt.spl_db_x100',
    cType: 'int16_t (BE)',
    startByte: 41,
    length: 2,
    color: '#38BDF8',
    units: '0.01 dB re 1 µPa',
    sampleDecoded: '135.00 dB re 1 µPa',
    hexBytes: hex(SAMPLE_PACKET_50.slice(41, 43)),
    description: 'Received hydrophone sound pressure level (Channel 0).',
  },
  {
    id: 'accel',
    cField: 'pkt.accel_db_x100',
    cType: 'int16_t (BE)',
    startByte: 43,
    length: 2,
    color: '#F59E0B',
    units: '0.01 dB re 1 µm/s²',
    sampleDecoded: '98.00 dB re 1 µm/s²',
    hexBytes: hex(SAMPLE_PACKET_50.slice(43, 45)),
    description: '3-axis MEMS vector-sensor particle acceleration magnitude (Channels 1–3).',
  },
  {
    id: 'battery',
    cField: 'pkt.battery_mv',
    cType: 'uint16_t (BE)',
    startByte: 45,
    length: 2,
    color: '#10B981',
    units: 'mV',
    sampleDecoded: '7200 mV (2S2P Li-SOCl₂)',
    hexBytes: hex(SAMPLE_PACKET_50.slice(45, 47)),
    description: 'Primary battery pack health telemetry for multi-month autonomous deployments.',
  },
  {
    id: 'seq',
    cField: 'pkt.seq_num',
    cType: 'uint8_t',
    startByte: 47,
    length: 1,
    color: '#A1A1AA',
    units: '0..255 counter',
    sampleDecoded: '#42',
    hexBytes: hex(SAMPLE_PACKET_50.slice(47, 48)),
    description: 'Rolling sequence counter to detect dropped satellite/LoRa frames.',
  },
  {
    id: 'crc',
    cField: 'mariphony_crc16_ccitt()',
    cType: 'uint16_t (BE)',
    startByte: 48,
    length: 2,
    color: '#F43F5E',
    units: 'CRC-16-CCITT (0x1021)',
    sampleDecoded: `0x${SAMPLE_CRC.toString(16).toUpperCase().padStart(4, '0')} (VALID)`,
    hexBytes: hex(SAMPLE_PACKET_50.slice(48, 50)),
    description: 'CRC-16-CCITT (FALSE, poly 0x1021, init 0xFFFF) computed over bytes 0..47.',
  },
]
