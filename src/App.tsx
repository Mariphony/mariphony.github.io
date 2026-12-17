import { useEffect, useState } from 'react'
import { CHAPTERS, type LabId } from './data/chapters'
import { AcidificationLab } from './components/AcidificationLab'
import { AdrExplorer } from './components/AdrExplorer'
import { ArchitectureExplorer } from './components/ArchitectureExplorer'
import { BibliographySection } from './components/BibliographySection'
import { MathBlock } from './components/MathBlock'
import { PolicyWeightingLab } from './components/PolicyWeightingLab'
import { TankParticleLab } from './components/TankParticleLab'
import { TelemetryPacketLab } from './components/TelemetryPacketLab'

interface OutlineItem {
  id: string
  label: string
  prefix?: string
}

const OUTLINE: OutlineItem[] = [
  { id: 'overview', label: 'Executive Thesis', prefix: '00' },
  { id: 'architecture', label: 'Ecosystem Architecture', prefix: 'SYS' },
  ...CHAPTERS.map((ch) => ({ id: ch.id, label: ch.repo.replace('mariphony-', ''), prefix: ch.number })),
  { id: 'adrs', label: 'ADR-001 – ADR-010', prefix: 'ADR' },
  { id: 'references', label: 'Verified References', prefix: 'BIB' },
]

const EIGHT_GAPS = [
  { num: '01', title: 'Unit & Taxon Silos', desc: 'Silent air/water dB errors and mammal-only ontologies.' },
  { num: '02', title: 'Missing Particle Motion', desc: 'Fishes & invertebrates sense velocity/acceleration, not pressure alone.' },
  { num: '03', title: 'Lab Tank Artifacts', desc: 'Standing-wave eigenmodes invalidate uncalibrated aquarium playbacks.' },
  { num: '04', title: 'Domain Shift & OOD', desc: 'Terrestrial models fail underwater and hide novel mystery sounds.' },
  { num: '05', title: 'Non-AIS Dark Fleet', desc: 'AIS-only maps miss coastal small craft and emerging ocean industries.' },
  { num: '06', title: 'PTS-Only Regulation', desc: 'Legacy pressure limits ignore NMFS 2024 weighting, masking & particle motion.' },
  { num: '07', title: 'Prohibitive Hardware', desc: '$5k–$30k recorders block Global South 3-axis vector sensing.' },
  { num: '08', title: 'Civilian/Naval Silos', desc: 'Raw defense UDA archives stay locked without narrowband tonal scrubbing.' },
]

function renderLab(id: LabId) {
  switch (id) {
    case 'acidification':
      return <AcidificationLab key={id} />
    case 'tank-particle':
      return <TankParticleLab key={id} />
    case 'policy-weighting':
      return <PolicyWeightingLab key={id} />
    case 'telemetry-packet':
      return <TelemetryPacketLab key={id} />
  }
}

export function App() {
  const [activeSection, setActiveSection] = useState<string>('overview')

  useEffect(() => {
    const ids = OUTLINE.map((o) => o.id)
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      { rootMargin: '-64px 0px -65% 0px', threshold: [0, 0.25] },
    )

    for (const el of elements) observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="site-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <a href="#overview" className="brand">
            <img src="/assets/mariphony-avatar.png" alt="Mariphony emblem" className="brand-icon" />
            <span className="brand-wordmark">MARIPHONY</span>
            <span className="brand-rev">v0.2.0 WHITEPAPER</span>
          </a>

          <nav className="topnav" aria-label="Primary navigation">
            <a href="#overview">Overview</a>
            <a href="#architecture">Architecture</a>
            <a href="#ch-01">Deep Dive</a>
            <a href="#lab-acidification">Interactive Labs</a>
            <a href="#adrs">ADRs</a>
            <a href="#references">References</a>
          </nav>

          <a
            href="https://github.com/Mariphony"
            target="_blank"
            rel="noreferrer"
            className="btn-secondary btn-sm"
          >
            GitHub Org
          </a>
        </div>
      </header>

      <div className="page-layout">
        <aside className="sidebar" aria-label="Document outline">
          <div className="sidebar-sticky">
            <div className="sidebar-heading">CONTENTS</div>
            <ul className="outline-list">
              {OUTLINE.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`outline-link ${activeSection === item.id ? 'active' : ''}`}
                  >
                    <span className="outline-prefix">{item.prefix}</span>
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>

            <div className="sidebar-labs">
              <div className="sidebar-heading">CLIENT-SIDE LABS</div>
              <a href="#lab-acidification" className="lab-jump">
                01 · Ocean Acidification
              </a>
              <a href="#lab-tank-particle" className="lab-jump">
                02 · Tank &amp; Near-Field kr
              </a>
              <a href="#lab-policy-weighting" className="lab-jump">
                03 · NMFS 2024 &amp; Slowdown
              </a>
              <a href="#lab-telemetry-packet" className="lab-jump">
                04 · 50-Byte C11 Packet
              </a>
            </div>
          </div>
        </aside>

        <main className="main-column">
          <section id="overview" className="hero-section">
            <div className="section-kicker">OPEN-SOURCE SCIENTIFIC MONOGRAPH &amp; ARCHITECTURE</div>
            <h1 className="hero-title">
              Full-Stack Marine Bioacoustics, Ocean Physics &amp; Open Instrumentation
            </h1>
            <p className="hero-lead">
              Mariphony is an eight-repository scientific engineering stack uniting ISO 18405
              metrology, pH-aware underwater propagation, cloud-native Zarr/HMD archives,
              calibrated bioacoustic AI, stochastic PCoD digital twins, NMFS (2024) v3.0 policy
              engines, and sub-$250 open-source 3-axis vector-sensor hardware.
            </p>

            <div className="meta-strip">
              <span className="meta-pill">8 Repositories</span>
              <span className="meta-pill">ISO 18405 / HMD</span>
              <span className="meta-pill">NMFS 2024 v3.0</span>
              <span className="meta-pill">JCGM 100:2008</span>
              <span className="meta-pill">Zenodo Archived (v0.2.0)</span>
              <span className="meta-pill">Apache-2.0 / CERN-OHL-S v2</span>
            </div>

            <div className="gaps-grid">
              {EIGHT_GAPS.map((g) => (
                <div key={g.num} className="panel gap-card">
                  <div className="gap-num">{g.num}</div>
                  <div className="gap-title">{g.title}</div>
                  <p className="gap-desc">{g.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <ArchitectureExplorer />

          <div className="chapters-container">
            {CHAPTERS.map((ch) => (
              <article key={ch.id} id={ch.id} className="chapter-block">
                <header className="chapter-header">
                  <div className="chapter-kicker-row">
                    <span className="chapter-num">CHAPTER {ch.number}</span>
                    <a
                      href={ch.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="chapter-repo-link"
                    >
                      {ch.repo} ↗
                    </a>
                  </div>
                  <h2 className="chapter-title">{ch.title}</h2>
                  <p className="chapter-subtitle">{ch.subtitle}</p>
                </header>

                <div className="callout-gap">
                  <div className="callout-label">THE STRUCTURAL GAP</div>
                  <p>{ch.gap}</p>
                </div>

                <div className="prose-stack">
                  <h3 className="subhead">Scientific &amp; Mathematical Rationale</h3>
                  {ch.whySummary.map((p, i) => (
                    <p key={i} className="prose-p">
                      {p}
                    </p>
                  ))}
                </div>

                {ch.equations.length > 0 ? (
                  <div className="equations-stack">
                    {ch.equations.map((eq) => (
                      <MathBlock
                        key={eq.label}
                        label={eq.label}
                        latex={eq.latex}
                        caption={eq.caption}
                      />
                    ))}
                  </div>
                ) : null}

                {ch.labs && ch.labs.length > 0 ? (
                  <div className="labs-stack">{ch.labs.map((labId) => renderLab(labId))}</div>
                ) : null}

                <div className="prose-stack">
                  <h3 className="subhead">Engineering Mechanism</h3>
                  <ul className="mechanism-list">
                    {ch.mechanism.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>

                {ch.figures.length > 0 ? (
                  <div className="figures-grid">
                    {ch.figures.map((fig) => (
                      <figure key={fig.src} className="panel figure-card">
                        <img src={fig.src} alt={fig.alt} loading="lazy" />
                        <figcaption>{fig.caption}</figcaption>
                      </figure>
                    ))}
                  </div>
                ) : null}

                <div className="prose-stack">
                  <h3 className="subhead">Why This Over Alternatives</h3>
                  <div className="table-wrap panel">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Alternative Considered</th>
                          <th>Why Rejected</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ch.alternatives.map((row) => (
                          <tr key={row.alternative}>
                            <td className="td-strong">{row.alternative}</td>
                            <td>{row.rejectionReason}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <details className="panel trace-details">
                  <summary className="trace-summary">
                    <span>Code Traceability ({ch.codeTrace.length} verified modules)</span>
                    <span className="mono-muted">Expand exact file paths &amp; symbols</span>
                  </summary>
                  <div className="trace-list">
                    {ch.codeTrace.map((t) => (
                      <div key={t.path} className="trace-row">
                        <code className="trace-path">{t.path}</code>
                        <div className="trace-symbols">{t.symbols}</div>
                        <div className="trace-role">{t.role}</div>
                      </div>
                    ))}
                  </div>
                </details>

                <div className="callout-limits">
                  <div className="callout-label amber">HONEST ASSUMPTIONS &amp; v0.2.0 LIMITS</div>
                  <ul>
                    {ch.limitations.map((lim, i) => (
                      <li key={i}>{lim}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          <AdrExplorer />
          <BibliographySection />

          <footer className="site-footer">
            <div>
              <span className="mono-accent">MARIPHONY</span> · Open-Source Marine Bioacoustics
              Ecosystem (v0.2.0) · Zenodo DOIs:{' '}
              <a
                href="https://doi.org/10.5281/zenodo.25317141"
                target="_blank"
                rel="noreferrer"
                className="doi-link"
              >
                spec
              </a>{' '}
              ·{' '}
              <a
                href="https://doi.org/10.5281/zenodo.25317145"
                target="_blank"
                rel="noreferrer"
                className="doi-link"
              >
                physics
              </a>{' '}
              ·{' '}
              <a
                href="https://doi.org/10.5281/zenodo.25317149"
                target="_blank"
                rel="noreferrer"
                className="doi-link"
              >
                vault
              </a>{' '}
              ·{' '}
              <a
                href="https://doi.org/10.5281/zenodo.25317151"
                target="_blank"
                rel="noreferrer"
                className="doi-link"
              >
                ai
              </a>{' '}
              ·{' '}
              <a
                href="https://doi.org/10.5281/zenodo.25317157"
                target="_blank"
                rel="noreferrer"
                className="doi-link"
              >
                twin
              </a>{' '}
              ·{' '}
              <a
                href="https://doi.org/10.5281/zenodo.25317159"
                target="_blank"
                rel="noreferrer"
                className="doi-link"
              >
                policy
              </a>{' '}
              ·{' '}
              <a
                href="https://doi.org/10.5281/zenodo.25317161"
                target="_blank"
                rel="noreferrer"
                className="doi-link"
              >
                hw
              </a>{' '}
              ·{' '}
              <a
                href="https://doi.org/10.5281/zenodo.25317163"
                target="_blank"
                rel="noreferrer"
                className="doi-link"
              >
                studio
              </a>
            </div>
            <div className="mono-muted">
              Apache-2.0 / CERN-OHL-S v2 · Zero-Animation Scientific Publication
            </div>
          </footer>
        </main>
      </div>
    </div>
  )
}

export default App
