import { useState } from 'react'
import {
  SAMPLE_PACKET_50,
  TELEMETRY_FIELDS,
  crc16Ccitt,
  type TelemetryFieldSpec,
} from '../lib/science'

function fieldForByte(index: number): TelemetryFieldSpec {
  return (
    TELEMETRY_FIELDS.find((f) => index >= f.startByte && index < f.startByte + f.length) ??
    TELEMETRY_FIELDS[0]
  )
}

export function TelemetryPacketLab() {
  const [selectedId, setSelectedId] = useState<string>('ontology')
  const [corruptByte, setCorruptByte] = useState<boolean>(false)

  const bytes = corruptByte
    ? SAMPLE_PACKET_50.map((b, idx) => (idx === 40 ? b ^ 0x01 : b))
    : SAMPLE_PACKET_50

  const computedCrc = crc16Ccitt(bytes.slice(0, 48))
  const wireCrc = (bytes[48] << 8) | bytes[49]
  const crcValid = computedCrc === wireCrc

  const selected = TELEMETRY_FIELDS.find((f) => f.id === selectedId) ?? TELEMETRY_FIELDS[0]

  const decodedDisplay =
    selected.id === 'crc'
      ? crcValid
        ? selected.sampleDecoded
        : `0x${wireCrc.toString(16).toUpperCase().padStart(4, '0')} wire ≠ 0x${computedCrc.toString(16).toUpperCase().padStart(4, '0')} calc (MISMATCH)`
      : selected.id === 'confidence' && corruptByte
        ? '231 (90.6% — BIT FLIPPED)'
        : selected.sampleDecoded

  return (
    <div id="lab-telemetry-packet" className="panel lab-card">
      <div className="panel-header">
        <div>
          <span className="lab-tag">INTERACTIVE LAB 04 · C11 WIRE PROTOCOL</span>
          <h4 className="lab-title">50-Byte Satellite / LoRa Acoustic Alert Packet Explorer</h4>
        </div>
        <div className="packet-crc-controls">
          <span className={`risk-badge ${crcValid ? 'risk-safe' : 'risk-severe'}`}>
            CRC-16 {crcValid ? 'VALID' : 'MISMATCH'} (0x
            {computedCrc.toString(16).toUpperCase().padStart(4, '0')})
          </span>
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => setCorruptByte((v) => !v)}
          >
            {corruptByte ? 'Restore Byte 40' : 'Flip Bit @ Byte 40'}
          </button>
        </div>
      </div>

      <p className="packet-hint">
        Click or hover any byte cell (<code>0..49</code>) to inspect its exact C11 struct member in{' '}
        <code>mariphony-hw/firmware/src/telemetry_packet.c</code>.
      </p>

      <div className="byte-grid" role="grid" aria-label="50-byte telemetry packet layout">
        {bytes.map((b, idx) => {
          const field = fieldForByte(idx)
          const isSelected = field.id === selected.id
          const isCorrupted = corruptByte && idx === 40
          return (
            <button
              key={idx}
              type="button"
              className={`byte-cell ${isSelected ? 'selected' : ''} ${isCorrupted ? 'corrupted' : ''}`}
              style={{
                borderColor: isCorrupted
                  ? '#F43F5E'
                  : isSelected
                    ? field.color
                    : 'rgba(255,255,255,0.09)',
              }}
              onClick={() => setSelectedId(field.id)}
              onMouseEnter={() => setSelectedId(field.id)}
              title={`Byte ${idx}: ${field.cField}`}
            >
              <span className="byte-idx">{idx.toString().padStart(2, '0')}</span>
              <span className="byte-hex" style={{ color: isCorrupted ? '#F43F5E' : field.color }}>
                {b.toString(16).toUpperCase().padStart(2, '0')}
              </span>
            </button>
          )
        })}
      </div>

      <div className="packet-inspector">
        <div className="packet-inspector-top">
          <div>
            <div className="inspector-label">C11 STRUCT FIELD</div>
            <div className="mono-accent">{selected.cField}</div>
          </div>
          <div>
            <div className="inspector-label">BYTE OFFSET</div>
            <div className="mono-val">
              [{selected.startByte}..{selected.startByte + selected.length - 1}] ({selected.length}{' '}
              {selected.length === 1 ? 'byte' : 'bytes'})
            </div>
          </div>
          <div>
            <div className="inspector-label">DATA TYPE</div>
            <div className="mono-val">{selected.cType}</div>
          </div>
          <div>
            <div className="inspector-label">DECODED VALUE</div>
            <div className="mono-val">{decodedDisplay}</div>
          </div>
        </div>
        <p className="inspector-text">
          <strong>Units:</strong> {selected.units} — {selected.description}
        </p>
      </div>
    </div>
  )
}
