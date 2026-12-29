import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { lessons } from '../lib/course.js'
import { searchLessons } from '../lib/search.js'

export default function Search() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const [index, setIndex] = useState(null)

  useEffect(() => {
    import('../content/search-index.json').then((m) => setIndex(m.default))
  }, [])

  const results = useMemo(() => (index ? searchLessons(query, lessons, index) : []), [query, index])

  return (
    <section>
      <h1>Search</h1>
      <input
        className="search-input"
        type="search"
        autoFocus
        value={query}
        onChange={(e) => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })}
        placeholder="Try: passé composé, avoir, weather, quatre-vingts…"
        aria-label="Search lessons"
      />
      {!index && <p className="muted">Loading…</p>}
      {index && query.trim() && (
        <p className="muted">
          {results.length} {results.length === 1 ? 'lesson' : 'lessons'} found
        </p>
      )}
      <ul className="results">
        {results.map(({ lesson, snippet }) => (
          <li key={lesson.id}>
            <Link to={`/lesson/${lesson.id}`} className="result">
              <span className="result-title">
                {lesson.number}. {lesson.title} <span className={`level-pill ${lesson.level.id}`}>{lesson.level.title}</span>
              </span>
              <span className="result-snippet">
                {typeof snippet === 'string' ? (
                  snippet
                ) : (
                  <>
                    {snippet.before}
                    <mark>{snippet.match}</mark>
                    {snippet.after}
                  </>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
