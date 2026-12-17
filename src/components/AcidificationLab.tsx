import { useMemo, useState } from 'react'
import type * as echarts from 'echarts'
import { Chart } from './Chart'
import { francoisGarrisonDbPerKm, mackenzieSoundSpeedMs } from '../lib/science'

const FREQS_HZ = [
  20, 30, 50, 80, 100, 150, 200, 300, 500, 800, 1000, 1500, 2000, 3000, 5000, 8000, 10000, 15000,
  20000, 30000, 50000, 80000, 100000,
]

export function AcidificationLab() {
  const [ph, setPh] = useState(7.7)
  const [tempC, setTempC] = useState(10.0)
  const [salinity, setSalinity] = useState(35.0)
  const [depthM, setDepthM] = useState(100.0)

  const stats = useMemo(() => {
    const c = mackenzieSoundSpeedMs(tempC, salinity, depthM)
    const baseline = FREQS_HZ.map((f) => [
      f,
      francoisGarrisonDbPerKm(f, tempC, salinity, depthM, 8.1).total,
    ])
    const current = FREQS_HZ.map((f) => [
      f,
      francoisGarrisonDbPerKm(f, tempC, salinity, depthM, ph).total,
    ])

    const a500Base = francoisGarrisonDbPerKm(500, tempC, salinity, depthM, 8.1).total
    const a500Curr = francoisGarrisonDbPerKm(500, tempC, salinity, depthM, ph).total
    const pctChange500 = ((a500Curr - a500Base) / Math.max(1e-9, a500Base)) * 100.0
    const rangeGainRatio = a500Base / Math.max(1e-9, a500Curr)

    return { c, baseline, current, a500Base, a500Curr, pctChange500, rangeGainRatio }
  }, [ph, tempC, salinity, depthM])

  const option = useMemo<echarts.EChartsCoreOption>(
    () => ({
      backgroundColor: 'transparent',
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#0F0F12',
        borderColor: 'rgba(255,255,255,0.14)',
        textStyle: { color: '#FAFAFA', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 },
        valueFormatter: (val: unknown) => `${Number(val).toExponential(2)} dB/km`,
      },
      legend: {
        top: 6,
        right: 12,
        textStyle: { color: '#A1A1AA', fontSize: 11, fontFamily: 'Inter, sans-serif' },
      },
      grid: { left: 58, right: 20, top: 36, bottom: 40 },
      xAxis: {
        type: 'log',
        name: 'Frequency (Hz)',
        nameLocation: 'middle',
        nameGap: 24,
        min: 20,
        max: 100000,
        nameTextStyle: { color: '#A1A1AA', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.14)' } },
        axisLabel: { color: '#A1A1AA', fontFamily: 'JetBrains Mono, monospace', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      },
      yAxis: {
        type: 'log',
        name: 'α (dB/km)',
        min: 1e-4,
        max: 100,
        nameTextStyle: { color: '#A1A1AA', fontSize: 11 },
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.14)' } },
        axisLabel: { color: '#A1A1AA', fontFamily: 'JetBrains Mono, monospace', fontSize: 10 },
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      },
      series: [
        {
          name: 'Baseline pH 8.1',
          type: 'line',
          showSymbol: false,
          itemStyle: { color: '#38BDF8' },
          lineStyle: { color: '#38BDF8', width: 2 },
          data: stats.baseline,
        },
        {
          name: `Selected pH ${ph.toFixed(2)}`,
          type: 'line',
          showSymbol: false,
          itemStyle: { color: '#F59E0B' },
          lineStyle: { color: '#F59E0B', width: 2, type: 'dashed' },
          data: stats.current,
        },
      ],
    }),
    [ph, stats.baseline, stats.current],
  )

  return (
    <div id="lab-acidification" className="panel lab-card">
      <div className="panel-header">
        <div>
          <span className="lab-tag">INTERACTIVE LAB 01 · CLIENT-SIDE PHYSICS</span>
          <h4 className="lab-title">Ocean Acidification &amp; Francois–Garrison Absorption</h4>
        </div>
        <span className="mono-muted">Mackenzie (1981) + Francois &amp; Garrison (1982)</span>
      </div>

      <div className="lab-controls-grid">
        <label className="slider-field">
          <div className="slider-top">
            <span>Seawater pH</span>
            <span className="mono-accent">{ph.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={7.5}
            max={8.3}
            step={0.05}
            value={ph}
            onChange={(e) => setPh(Number(e.target.value))}
          />
        </label>

        <label className="slider-field">
          <div className="slider-top">
            <span>Temperature</span>
            <span className="mono-val">{tempC.toFixed(1)} °C</span>
          </div>
          <input
            type="range"
            min={0}
            max={30}
            step={0.5}
            value={tempC}
            onChange={(e) => setTempC(Number(e.target.value))}
          />
        </label>

        <label className="slider-field">
          <div className="slider-top">
            <span>Salinity</span>
            <span className="mono-val">{salinity.toFixed(1)} PSU</span>
          </div>
          <input
            type="range"
            min={20}
            max={40}
            step={0.5}
            value={salinity}
            onChange={(e) => setSalinity(Number(e.target.value))}
          />
        </label>

        <label className="slider-field">
          <div className="slider-top">
            <span>Depth</span>
            <span className="mono-val">{depthM.toFixed(0)} m</span>
          </div>
          <input
            type="range"
            min={10}
            max={4000}
            step={50}
            value={depthM}
            onChange={(e) => setDepthM(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="kpi-strip">
        <div className="kpi-box">
          <span className="kpi-label">Sound Speed c</span>
          <span className="kpi-value">{stats.c.toFixed(1)} m/s</span>
        </div>
        <div className="kpi-box">
          <span className="kpi-label">α(500 Hz) @ pH {ph.toFixed(2)}</span>
          <span className="kpi-value">{stats.a500Curr.toFixed(4)} dB/km</span>
        </div>
        <div className="kpi-box">
          <span className="kpi-label">Δα vs pH 8.1 (500 Hz)</span>
          <span className={`kpi-value ${stats.pctChange500 < 0 ? 'text-amber' : 'text-cyan'}`}>
            {stats.pctChange500 >= 0 ? '+' : ''}
            {stats.pctChange500.toFixed(1)}%
          </span>
        </div>
        <div className="kpi-box">
          <span className="kpi-label">Absorption Range Factor</span>
          <span className="kpi-value">{stats.rangeGainRatio.toFixed(2)}×</span>
        </div>
      </div>

      <Chart option={option} height={260} ariaLabel="Francois-Garrison absorption vs frequency chart" />
    </div>
  )
}
