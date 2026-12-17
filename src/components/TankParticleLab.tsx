import { useMemo, useState } from 'react'
import type * as echarts from 'echarts'
import { Chart } from './Chart'
import { analyzeRectangularTank, nearFieldVelocityBoost } from '../lib/science'

const KR_VALUES = [
  0.05, 0.08, 0.12, 0.18, 0.25, 0.35, 0.5, 0.7, 1.0, 1.5, 2.0, 3.0, 5.0, 8.0, 12.0, 20.0,
]

export function TankParticleLab() {
  const [lengthM, setLengthM] = useState(1.2)
  const [widthM, setWidthM] = useState(0.6)
  const [depthM, setDepthM] = useState(0.5)
  const [freqHz, setFreqHz] = useState(1200)

  const analysis = useMemo(
    () => analyzeRectangularTank(lengthM, widthM, depthM, freqHz),
    [lengthM, widthM, depthM, freqHz],
  )

  const krAtHalfLength = useMemo(() => {
    const r = Math.max(0.05, lengthM * 0.25)
    const k = (2 * Math.PI * freqHz) / analysis.soundSpeedMs
    return k * r
  }, [lengthM, freqHz, analysis.soundSpeedMs])

  const option = useMemo<echarts.EChartsCoreOption>(() => {
    const boostSeries = KR_VALUES.map((kr) => [kr, 20 * Math.log10(nearFieldVelocityBoost(kr))])
    const currentDb = 20 * Math.log10(nearFieldVelocityBoost(krAtHalfLength))

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0F0F12',
        borderColor: 'rgba(255,255,255,0.14)',
        textStyle: { color: '#FAFAFA', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 },
        valueFormatter: (v: unknown) => `+${Number(v).toFixed(2)} dB`,
      },
      grid: { left: 56, right: 20, top: 24, bottom: 40 },
      xAxis: {
        type: 'log',
        name: 'Dimensionless distance kr = 2πfr/c',
        nameLocation: 'middle',
        nameGap: 24,
        min: 0.05,
        max: 20,
        nameTextStyle: { color: '#A1A1AA', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.14)' } },
        axisLabel: { color: '#A1A1AA', fontFamily: 'JetBrains Mono, monospace', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      },
      yAxis: {
        type: 'value',
        name: 'Velocity Boost (dB)',
        min: 0,
        max: 28,
        nameTextStyle: { color: '#A1A1AA', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.14)' } },
        axisLabel: { color: '#A1A1AA', fontFamily: 'JetBrains Mono, monospace', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      },
      series: [
        {
          name: 'Near-Field Boost 20 log₁₀√(1 + 1/(kr)²)',
          type: 'line',
          showSymbol: false,
          lineStyle: { color: '#38BDF8', width: 2 },
          data: boostSeries,
          markLine: {
            silent: true,
            symbol: 'none',
            lineStyle: { color: '#F59E0B', type: 'dashed', width: 1.2 },
            label: {
              formatter: 'kr = 1 boundary',
              color: '#F59E0B',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: 10,
            },
            data: [{ xAxis: 1.0 }],
          },
        },
        {
          name: 'Tank @ r = L/4',
          type: 'scatter',
          symbolSize: 9,
          itemStyle: { color: '#F43F5E' },
          data: [[Math.min(20, Math.max(0.05, krAtHalfLength)), currentDb]],
        },
      ],
    }
  }, [krAtHalfLength])

  const riskClass =
    analysis.risk === 'SEVERE'
      ? 'risk-severe'
      : analysis.risk === 'CAUTION'
        ? 'risk-caution'
        : 'risk-safe'

  return (
    <div id="lab-tank-particle" className="panel lab-card">
      <div className="panel-header">
        <div>
          <span className="lab-tag">INTERACTIVE LAB 02 · TANK &amp; PARTICLE MOTION</span>
          <h4 className="lab-title">Aquarium Standing-Wave Artifacts &amp; Near-Field kr Boost</h4>
        </div>
        <span className={`risk-badge ${riskClass}`}>{analysis.risk} ARTIFACT RISK</span>
      </div>

      <div className="lab-controls-grid">
        <label className="slider-field">
          <div className="slider-top">
            <span>Tank Length L</span>
            <span className="mono-val">{lengthM.toFixed(2)} m</span>
          </div>
          <input
            type="range"
            min={0.4}
            max={4.0}
            step={0.1}
            value={lengthM}
            onChange={(e) => setLengthM(Number(e.target.value))}
          />
        </label>

        <label className="slider-field">
          <div className="slider-top">
            <span>Tank Width W</span>
            <span className="mono-val">{widthM.toFixed(2)} m</span>
          </div>
          <input
            type="range"
            min={0.3}
            max={3.0}
            step={0.1}
            value={widthM}
            onChange={(e) => setWidthM(Number(e.target.value))}
          />
        </label>

        <label className="slider-field">
          <div className="slider-top">
            <span>Water Depth H</span>
            <span className="mono-val">{depthM.toFixed(2)} m</span>
          </div>
          <input
            type="range"
            min={0.25}
            max={2.0}
            step={0.05}
            value={depthM}
            onChange={(e) => setDepthM(Number(e.target.value))}
          />
        </label>

        <label className="slider-field">
          <div className="slider-top">
            <span>Test Frequency</span>
            <span className="mono-accent">{freqHz} Hz</span>
          </div>
          <input
            type="range"
            min={100}
            max={5000}
            step={25}
            value={freqHz}
            onChange={(e) => setFreqHz(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="kpi-strip">
        <div className="kpi-box">
          <span className="kpi-label">Schroeder Cutoff f_S</span>
          <span className="kpi-value">{analysis.schroederCutoffHz.toFixed(0)} Hz</span>
        </div>
        <div className="kpi-box">
          <span className="kpi-label">Nearest Eigenmode</span>
          <span className="kpi-value">
            {analysis.nearestModeHz.toFixed(0)} Hz ({analysis.nearestIndices.join(',')})
          </span>
        </div>
        <div className="kpi-box">
          <span className="kpi-label">kr @ r = L/4</span>
          <span className={`kpi-value ${krAtHalfLength < 1 ? 'text-rose' : 'text-cyan'}`}>
            {krAtHalfLength.toFixed(2)}
          </span>
        </div>
        <div className="kpi-box">
          <span className="kpi-label">Near-Field Velocity Boost</span>
          <span className="kpi-value">
            +{(20 * Math.log10(nearFieldVelocityBoost(krAtHalfLength))).toFixed(2)} dB
          </span>
        </div>
      </div>

      <div className="mode-strip" aria-label="Lowest rectangular tank eigenmodes">
        <span className="mono-muted">Lowest modes (Hz):</span>
        {analysis.modesHz.slice(0, 7).map((m) => (
          <span key={m.label} className="tag-pill mono-pill">
            {m.label} {m.freq.toFixed(0)}
          </span>
        ))}
      </div>

      <Chart option={option} height={245} ariaLabel="Near-field particle velocity boost vs kr" />
    </div>
  )
}
