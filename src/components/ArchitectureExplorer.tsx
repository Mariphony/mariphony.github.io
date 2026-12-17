import { useState } from 'react'
import { ECOSYSTEM_REPOS, type RepoNodeSpec } from '../data/ecosystem'

interface NodePos {
  id: string
  x: number
  y: number
  w: number
  h: number
  tier: string
  shortSub: string
}

const NODE_LAYOUT: NodePos[] = [
  { id: 'hw', x: 18, y: 120, w: 164, h: 66, tier: 'EDGE', shortSub: 'KiCad · C11 · CAD' },
  { id: 'spec', x: 220, y: 120, w: 168, h: 66, tier: 'SPEC', shortSub: 'ISO 18405 · HMD' },
  { id: 'physics', x: 432, y: 20, w: 170, h: 48, tier: ':8000', shortSub: '2D Rays · Pekeris' },
  { id: 'vault', x: 432, y: 78, w: 170, h: 48, tier: ':8001', shortSub: 'Zarr · HMD · Scrub' },
  { id: 'ai', x: 432, y: 136, w: 170, h: 48, tier: ':8002', shortSub: 'PCEN · SSL · ONNX' },
  { id: 'twin', x: 432, y: 194, w: 170, h: 48, tier: ':8003', shortSub: 'PCoD · Sobol · AIS' },
  { id: 'policy', x: 432, y: 252, w: 170, h: 48, tier: ':8004', shortSub: 'NMFS 24 · Routing' },
  { id: 'studio', x: 648, y: 120, w: 170, h: 66, tier: ':5173', shortSub: 'React · Three.js' },
]

export function ArchitectureExplorer() {
  const [selectedId, setSelectedId] = useState<string>('physics')
  const selected: RepoNodeSpec =
    ECOSYSTEM_REPOS.find((r) => r.id === selectedId) ?? ECOSYSTEM_REPOS[0]

  return (
    <section id="architecture" className="section-block">
      <div className="section-kicker">INTERACTIVE SYSTEM GRAPH</div>
      <h2 className="section-title">8-Repository Ecosystem Architecture</h2>
      <p className="section-lead">
        Select any repository node below to inspect the scientific gap it closes, core equations,
        verified papers, source files, and port/interface contract.
      </p>

      <div className="arch-grid">
        <div className="panel arch-diagram-panel">
          <div className="panel-header">
            <span className="mono-label">TOPOLOGICAL DATA &amp; DEPENDENCY FLOW</span>
            <span className="mono-muted">Click node to inspect</span>
          </div>

          <svg
            viewBox="0 0 836 320"
            className="arch-svg"
            role="group"
            aria-label="Mariphony 8-repository interactive architecture graph"
          >
            {/* Connectors: hw -> spec */}
            <line x1="182" y1="153" x2="220" y2="153" stroke="rgba(255,255,255,0.22)" strokeWidth="1.25" />

            {/* Connectors: spec -> 5 services */}
            {[44, 102, 160, 218, 276].map((cy) => (
              <path
                key={`s-${cy}`}
                d={`M 388 153 C 410 153, 410 ${cy}, 432 ${cy}`}
                fill="none"
                stroke="rgba(56,189,248,0.35)"
                strokeWidth="1.2"
              />
            ))}

            {/* Connectors: 5 services -> studio */}
            {[44, 102, 160, 218, 276].map((cy) => (
              <path
                key={`st-${cy}`}
                d={`M 602 ${cy} C 625 ${cy}, 625 153, 648 153`}
                fill="none"
                stroke="rgba(245,158,11,0.32)"
                strokeWidth="1.2"
              />
            ))}

            {NODE_LAYOUT.map((pos) => {
              const repo = ECOSYSTEM_REPOS.find((r) => r.id === pos.id)
              if (!repo) return null
              const isSelected = repo.id === selected.id
              return (
                <g
                  key={repo.id}
                  className="arch-node"
                  onClick={() => setSelectedId(repo.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedId(repo.id)
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isSelected}
                  aria-label={`Inspect ${repo.name}`}
                >
                  <rect
                    x={pos.x}
                    y={pos.y}
                    width={pos.w}
                    height={pos.h}
                    rx="6"
                    fill={isSelected ? '#141923' : '#0F0F12'}
                    stroke={isSelected ? '#38BDF8' : 'rgba(255,255,255,0.12)'}
                    strokeWidth={isSelected ? '1.6' : '1'}
                  />
                  <text
                    x={pos.x + 12}
                    y={pos.y + (pos.h > 55 ? 25 : 21)}
                    fill={isSelected ? '#38BDF8' : '#FAFAFA'}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="11.5"
                    fontWeight="600"
                  >
                    {repo.name}
                  </text>
                  <text
                    x={pos.x + 12}
                    y={pos.y + (pos.h > 55 ? 45 : 37)}
                    fill="#A1A1AA"
                    fontFamily="Inter, sans-serif"
                    fontSize="10"
                  >
                    {pos.shortSub}
                  </text>
                  <text
                    x={pos.x + pos.w - 10}
                    y={pos.y + (pos.h > 55 ? 25 : 21)}
                    textAnchor="end"
                    fill={isSelected ? '#F59E0B' : '#71717A'}
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="9.5"
                  >
                    {pos.tier}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        <aside className="panel arch-inspector" aria-live="polite">
          <div className="panel-header">
            <span className="mono-accent">{selected.name}</span>
            <span className="badge-mono">{selected.portOrInterface}</span>
          </div>

          <div className="inspector-body">
            <div className="inspector-group">
              <div className="inspector-label">GAP SOLVED</div>
              <p className="inspector-text">{selected.gapSolved}</p>
            </div>

            <div className="inspector-group">
              <div className="inspector-label">CORE MATH &amp; ALGORITHMS</div>
              <ul className="inspector-bullet-list">
                {selected.coreMath.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="inspector-group">
              <div className="inspector-label">KEY SOURCE FILES</div>
              <ul className="mono-list">
                {selected.keyFiles.map((f) => (
                  <li key={f}>
                    <code>{f}</code>
                  </li>
                ))}
              </ul>
            </div>

            <div className="inspector-group">
              <div className="inspector-label">VERIFIED PAPERS IMPLEMENTED</div>
              <div className="tag-row">
                {selected.papers.map((p) => (
                  <span key={p} className="tag-pill">
                    {p}
                  </span>
                ))}
              </div>
            </div>

            <div className="inspector-actions">
              <a href={`#${selected.chapterId}`} className="btn-primary">
                Jump to Chapter
              </a>
              <a
                href={selected.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                GitHub Repo
              </a>
              <a
                href={`https://doi.org/${selected.zenodoDoi}`}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                Zenodo DOI
              </a>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}
