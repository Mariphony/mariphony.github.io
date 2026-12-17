import { useMemo, useState } from 'react'
import type * as echarts from 'echarts'
import { Chart } from './Chart'
import {
  WEIGHTING_PARAMS,
  auditoryWeightingDb,
  rossSlowdownReductionDb,
  type HearingGroupId,
  type WeightingStandardId,
} from '../lib/science'

const ALL_GROUPS: HearingGroupId[] = ['LF', 'HF', 'VHF', 'PCW', 'OCW']
const WEIGHT_FREQS = [
  10, 15, 20, 30, 50, 80, 100, 160, 250, 400, 630, 1000, 1600, 2500, 4000, 6300, 10000, 16000,
  25000, 40000, 63000, 100000, 160000, 200000,
]

export function PolicyWeightingLab() {
  const [standard, setStandard] = useState<WeightingStandardId>('nmfs_2024_v3')
  const [activeGroups, setActiveGroups] = useState<Record<HearingGroupId, boolean>>({
    LF: true,
    HF: true,
    VHF: true,
    PCW: true,
    OCW: true,
  })
  const [baselineKn, setBaselineKn] = useState(18)
  const [targetKn, setTargetKn] = useState(11)

  const toggleGroup = (g: HearingGroupId) => {
    setActiveGroups((prev) => ({ ...prev, [g]: !prev[g] }))
  }

  const deltaSl = rossSlowdownReductionDb(baselineKn, targetKn)
  const energyReductionPct = (1 - 10 ** (-Math.max(0, deltaSl) / 10)) * 100

  const option = useMemo<echarts.EChartsCoreOption>(() => {
    const series = ALL_GROUPS.filter((g) => activeGroups[g]).map((g) => {
      const meta = WEIGHTING_PARAMS[standard][g]
      return {
        name: `${g} — ${meta.label}`,
        type: 'line',
        showSymbol: false,
        itemStyle: { color: meta.color },
        lineStyle: { color: meta.color, width: 2 },
        data: WEIGHT_FREQS.map((f) => [f, Math.max(-70, auditoryWeightingDb(f, g, standard))]),
      }
    })

    return {
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0F0F12',
        borderColor: 'rgba(255,255,255,0.14)',
        textStyle: { color: '#FAFAFA', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 },
        valueFormatter: (v: unknown) => `${Number(v).toFixed(1)} dB`,
      },
      legend: {
        top: 4,
        left: 58,
        right: 14,
        type: 'scroll',
        pageTextStyle: { color: '#A1A1AA' },
        textStyle: { color: '#A1A1AA', fontSize: 10.5, fontFamily: 'Inter, sans-serif' },
      },
      grid: { left: 62, right: 34, top: 44, bottom: 42 },
      xAxis: {
        type: 'log',
        name: 'Frequency (Hz)',
        nameLocation: 'middle',
        nameGap: 25,
        min: 10,
        max: 200000,
        nameTextStyle: { color: '#A1A1AA', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.14)' } },
        axisLabel: { color: '#A1A1AA', fontFamily: 'JetBrains Mono, monospace', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      },
      yAxis: {
        type: 'value',
        name: 'W_aud(f) (dB)',
        nameLocation: 'middle',
        nameGap: 42,
        min: -70,
        max: 0,
        interval: 10,
        nameTextStyle: { color: '#A1A1AA', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.14)' } },
        axisLabel: { color: '#A1A1AA', fontFamily: 'JetBrains Mono, monospace', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      },
      series,
    }
  }, [standard, activeGroups])

  return (
    <div id="lab-policy-weighting" className="panel lab-card">
      <div className="panel-header">
        <div>
          <span className="lab-tag">INTERACTIVE LAB 03 · REGULATORY ACOUSTICS</span>
          <h4 className="lab-title">
            {standard === 'nmfs_2024_v3' ? 'NMFS (2024) v3.0' : 'Southall (2019)'} Weighting &amp;
            Ross Vessel Slowdown
          </h4>
        </div>
        <div className="seg-control" role="group" aria-label="Weighting standard selector">
          <button
            type="button"
            className={standard === 'nmfs_2024_v3' ? 'seg-btn active' : 'seg-btn'}
            onClick={() => setStandard('nmfs_2024_v3')}
          >
            NMFS 2024 v3.0
          </button>
          <button
            type="button"
            className={standard === 'southall_2019' ? 'seg-btn active' : 'seg-btn'}
            onClick={() => setStandard('southall_2019')}
          >
            Southall 2019
          </button>
        </div>
      </div>

      <div className="toggle-row" role="group" aria-label="Functional hearing groups">
        {ALL_GROUPS.map((g) => {
          const meta = WEIGHTING_PARAMS[standard][g]
          const on = activeGroups[g]
          return (
            <button
              key={g}
              type="button"
              className={`group-toggle ${on ? 'on' : ''}`}
              aria-pressed={on}
              onClick={() => toggleGroup(g)}
              style={{ borderColor: on ? meta.color : undefined }}
            >
              <span className="dot" style={{ backgroundColor: on ? meta.color : '#52525B' }} />
              <span>{g}</span>
            </button>
          )
        })}
      </div>

      <Chart option={option} height={250} ariaLabel="Auditory weighting curves across hearing groups" />

      <div className="slowdown-bar">
        <div className="slowdown-sliders">
          <label className="slider-field">
            <div className="slider-top">
              <span>Baseline Transit Speed</span>
              <span className="mono-val">{baselineKn} kn</span>
            </div>
            <input
              type="range"
              min={10}
              max={24}
              step={1}
              value={baselineKn}
              onChange={(e) => {
                const v = Number(e.target.value)
                setBaselineKn(v)
                if (targetKn > v) setTargetKn(v)
              }}
            />
          </label>
          <label className="slider-field">
            <div className="slider-top">
              <span>Corridor Target Speed</span>
              <span className="mono-accent">{targetKn} kn</span>
            </div>
            <input
              type="range"
              min={6}
              max={baselineKn}
              step={1}
              value={targetKn}
              onChange={(e) => setTargetKn(Number(e.target.value))}
            />
          </label>
        </div>

        <div className="slowdown-readout">
          <div className="kpi-box">
            <span className="kpi-label">Ross / MacGillivray ΔL_S</span>
            <span className="kpi-value text-cyan">-{deltaSl.toFixed(1)} dB</span>
          </div>
          <div className="kpi-box">
            <span className="kpi-label">Acoustic Intensity Cut</span>
            <span className="kpi-value text-amber">{energyReductionPct.toFixed(1)}%</span>
          </div>
        </div>
      </div>
    </div>
  )
}
