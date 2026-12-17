import katex from 'katex'
import 'katex/dist/katex.min.css'

interface MathBlockProps {
  latex: string
  displayMode?: boolean
  label?: string
  caption?: string
}

export function MathBlock({ latex, displayMode = true, label, caption }: MathBlockProps) {
  const html = katex.renderToString(latex, {
    displayMode,
    throwOnError: false,
    strict: 'ignore',
  })

  if (!displayMode) {
    return <span className="math-inline" dangerouslySetInnerHTML={{ __html: html }} />
  }

  return (
    <div className="math-card">
      {label ? <div className="math-label">{label}</div> : null}
      <div className="math-display" dangerouslySetInnerHTML={{ __html: html }} />
      {caption ? <p className="math-caption">{caption}</p> : null}
    </div>
  )
}
