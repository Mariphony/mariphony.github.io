import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

interface ChartProps {
  option: echarts.EChartsCoreOption
  height?: number
  ariaLabel?: string
}

export function Chart({ option, height = 280, ariaLabel }: ChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const chart = echarts.init(el, undefined, { renderer: 'canvas' })
    chartRef.current = chart

    const ro = new ResizeObserver(() => {
      chart.resize()
    })
    ro.observe(el)

    return () => {
      ro.disconnect()
      chart.dispose()
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return
    chart.setOption({ animation: false, ...option }, { notMerge: true })
  }, [option])

  return (
    <div
      ref={containerRef}
      className="chart-canvas"
      style={{ height: `${height}px`, width: '100%' }}
      role="img"
      aria-label={ariaLabel ?? 'Scientific data visualization'}
    />
  )
}
