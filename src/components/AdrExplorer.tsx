import { useState } from 'react'
import { ADRS, type AdrItem } from '../data/adrs'

const CATEGORIES: ('All' | AdrItem['category'])[] = [
  'All',
  'Architecture',
  'Physics & Data',
  'AI & Policy',
  'Hardware & UI',
]

export function AdrExplorer() {
  const [filter, setFilter] = useState<'All' | AdrItem['category']>('All')
  const visible = filter === 'All' ? ADRS : ADRS.filter((a) => a.category === filter)

  return (
    <section id="adrs" className="section-block">
      <div className="section-kicker">ENGINEERING RATIONALE</div>
      <h2 className="section-title">Architecture Decision Records (ADR-001 – ADR-010)</h2>
      <p className="section-lead">
        Every major architectural boundary across the 8-repository stack, documenting the context,
        chosen design, rejected alternatives, and operational consequences.
      </p>

      <div className="filter-bar" role="group" aria-label="Filter ADRs by category">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            className={filter === cat ? 'filter-pill active' : 'filter-pill'}
            onClick={() => setFilter(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="adr-grid">
        {visible.map((adr) => (
          <article key={adr.id} className="panel adr-card">
            <div className="panel-header">
              <span className="mono-accent">{adr.id}</span>
              <span className="badge-mono">{adr.category}</span>
            </div>
            <div className="adr-body">
              <h3 className="adr-title">{adr.title}</h3>
              <div className="adr-row">
                <span className="adr-key">Context</span>
                <p>{adr.context}</p>
              </div>
              <div className="adr-row">
                <span className="adr-key">Decision</span>
                <p>{adr.decision}</p>
              </div>
              <div className="adr-row">
                <span className="adr-key">Rejected</span>
                <ul className="adr-alt-list">
                  {adr.alternatives.map((alt) => (
                    <li key={alt}>{alt}</li>
                  ))}
                </ul>
              </div>
              <div className="adr-row">
                <span className="adr-key">Consequences</span>
                <p>{adr.consequences}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
