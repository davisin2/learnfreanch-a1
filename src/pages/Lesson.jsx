import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Quiz from '../components/quiz/Quiz.jsx'
import { getLesson, loadLessonHtml } from '../lib/course.js'
import { hasQuiz, PASS_PERCENT } from '../lib/quiz.js'
import { useProgress } from '../lib/useProgress.js'
import NotFound from './NotFound.jsx'

export default function Lesson() {
  const { id } = useParams()
  const entry = getLesson(id)
  const { completed, scores, toggle } = useProgress()
  const [loaded, setLoaded] = useState({ id: null, html: '' })
  const exists = entry !== null
  const title = entry?.lesson.title

  useEffect(() => {
    if (!exists) return
    let cancelled = false
    loadLessonHtml(id).then((html) => !cancelled && setLoaded({ id, html }))
    return () => {
      cancelled = true
    }
  }, [id, exists])

  useEffect(() => {
    if (title) document.title = `${title} · Learn French A1`
    return () => {
      document.title = 'Learn French A1'
    }
  }, [title])

  if (!entry) return <NotFound />
  const { lesson, prev, next } = entry
  const isDone = completed.has(lesson.id)
  const quizExists = hasQuiz(lesson.id)
  const unlocked = isDone || !quizExists || (scores[lesson.id] ?? 0) >= PASS_PERCENT

  return (
    <article className="lesson">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Roadmap</Link> › <span className={`level-pill ${lesson.level.id}`}>{lesson.level.title}</span> ›{' '}
        {lesson.module.title}
      </nav>
      <h1>
        <span className="lesson-number big">{lesson.number}</span> {lesson.title}
      </h1>
      <p className="lede">{lesson.summary}</p>

      {loaded.id === id ? (
        <div className="lesson-body" dangerouslySetInnerHTML={{ __html: loaded.html }} />
      ) : (
        <p className="muted">Loading…</p>
      )}

      {loaded.id === id && quizExists && <Quiz lessonId={lesson.id} />}

      <div className="lesson-footer">
        <button className={isDone ? 'button ghost' : 'button'} onClick={() => toggle(lesson.id)} disabled={!unlocked}>
          {isDone ? '✓ Completed (undo)' : unlocked ? 'Mark as complete' : `🔒 Mark as complete`}
        </button>
        {!unlocked && (
          <p className="muted small">
            Score at least {PASS_PERCENT}% on the <a href="#quiz" onClick={(e) => { e.preventDefault(); document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth' }) }}>quiz</a> to unlock.
          </p>
        )}
        <div className="pager">
          {prev ? (
            <Link to={`/lesson/${prev.id}`} className="pager-link">
              ← {prev.number}. {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={`/lesson/${next.id}`} className="pager-link next">
              {next.number}. {next.title} →
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
