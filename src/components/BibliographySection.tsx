import { useMemo, useState } from 'react'
import { REFERENCES } from '../data/references'

const REPO_FILTERS = ['All', 'spec', 'physics', 'vault', 'ai', 'twin', 'policy', 'hw']

export function BibliographySection() {
  const [query, setQuery] = useState('')
  const [repoFilter, setRepoFilter] = useState('All')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return REFERENCES.filter((ref) => {
      const matchesRepo = repoFilter === 'All' || ref.repos.includes(repoFilter)
      if (!matchesRepo) return false
      if (!q) return true
      return (
        ref.authors.toLowerCase().includes(q) ||
        ref.title.toLowerCase().includes(q) ||
        ref.venue.toLowerCase().includes(q) ||
        String(ref.year).includes(q) ||
        (ref.doi?.toLowerCase().includes(q) ?? false)
      )
    })
  }, [query, repoFilter])

  const copyBibtex = async (id: string, bibtex: string) => {
    try {
      await navigator.clipboard.writeText(bibtex)
      setCopiedId(id)
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800)
    } catch {
      setCopiedId(id)
    }
  }

  return (
    <section id="references" className="section-block">
      <div className="section-kicker">VERIFIED SCIENTIFIC FOUNDATION</div>
      <div className="bib-header-row">
        <div>
          <h2 className="section-title">Master Bibliography ({REFERENCES.length} Verified Citations)</h2>
          <p className="section-lead">
            Every equation, weighting parameter, and benchmark in Mariphony traces directly to these
            peer-reviewed papers and international standards.
          </p>
        </div>
        <a href="/references.bib" download="mariphony-references.bib" className="btn-primary">
          Download references.bib
        </a>
      </div>

      <div className="bib-controls">
        <input
          type="search"
          className="search-input"
          placeholder="Filter by author, title, year, or DOI..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search scientific references"
        />
        <div className="filter-bar">
          {REPO_FILTERS.map((r) => (
            <button
              key={r}
              type="button"
              className={repoFilter === r ? 'filter-pill active' : 'filter-pill'}
              onClick={() => setRepoFilter(r)}
            >
              {r === 'All' ? 'All Repos' : r.replace('mariphony-', '')}
            </button>
          ))}
        </div>
      </div>

      <div className="bib-list">
        {filtered.map((ref) => (
          <div key={ref.key} className="panel bib-item">
            <div className="bib-item-main">
              <div className="bib-meta-top">
                <span className="mono-accent">{ref.authors}</span>
                <span className="mono-muted">({ref.year})</span>
                <div className="tag-row">
                  {ref.repos.map((r) => (
                    <span key={r} className="tag-pill mono-pill">
                      {r}
                    </span>
                  ))}
                </div>
              </div>
              <div className="bib-title">{ref.title}</div>
              <div className="bib-venue">
                {ref.venue}
                {ref.doi ? (
                  <>
                    {' · '}
                    <a
                      href={`https://doi.org/${ref.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="doi-link"
                    >
                      https://doi.org/{ref.doi}
                    </a>
                  </>
                ) : null}
              </div>
            </div>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => copyBibtex(ref.key, ref.bibtex)}
            >
              {copiedId === ref.key ? 'Copied BibTeX' : 'Copy BibTeX'}
            </button>
          </div>
        ))}
        {filtered.length === 0 ? (
          <div className="panel bib-empty">No references match the current filter.</div>
        ) : null}
      </div>
    </section>
  )
}
