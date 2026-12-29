// Accent-insensitive matching, so "francais" finds "français".
export const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function searchLessons(query, lessons, index) {
  const terms = fold(query).split(/\s+/).filter(Boolean)
  if (!terms.length) return []
  const textById = new Map(index.map((entry) => [entry.id, entry.text]))

  return lessons
    .map((lesson) => {
      const text = textById.get(lesson.id) ?? ''
      const heading = fold(`${lesson.title} ${lesson.summary}`)
      const body = fold(text)
      if (!terms.every((t) => heading.includes(t) || body.includes(t))) return null
      const score = terms.reduce((s, t) => s + (heading.includes(t) ? 10 : 0) + body.split(t).length - 1, 0)
      return { lesson, score, snippet: makeSnippet(text, body, terms[0]) }
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
}

// `folded` has the same length as `text` for Latin text, so positions line up.
function makeSnippet(text, folded, term) {
  const at = folded.indexOf(term)
  if (at === -1) return text.slice(0, 160) + (text.length > 160 ? '…' : '')
  const start = Math.max(0, at - 70)
  const end = Math.min(text.length, at + term.length + 90)
  return {
    before: (start > 0 ? '…' : '') + text.slice(start, at),
    match: text.slice(at, at + term.length),
    after: text.slice(at + term.length, end) + (end < text.length ? '…' : ''),
  }
}
