import { Link } from 'react-router-dom'
import ProgressBar from '../components/ProgressBar.jsx'
import { levelLessons, lessons, levels } from '../lib/course.js'
import { PASS_PERCENT } from '../lib/quiz.js'
import { useProgress } from '../lib/useProgress.js'

export default function Home() {
  const { completed, scores, reset } = useProgress()
  const done = lessons.filter((l) => completed.has(l.id)).length
  const nextLesson = lessons.find((l) => !completed.has(l.id))

  return (
    <>
      <section className="hero">
        <h1>Learn French A1</h1>
        <p>
          {lessons.length} lessons arranged from <strong>easy</strong> to <strong>hard</strong>. Follow them in order and
          tick each one off as you go.
        </p>
        <ProgressBar value={done} max={lessons.length} label="Overall progress" />
        <div className="hero-actions">
          {nextLesson ? (
            <Link className="button" to={`/lesson/${nextLesson.id}`}>
              {done ? 'Continue' : 'Start'}: {nextLesson.number}. {nextLesson.title}
            </Link>
          ) : (
            <span className="badge done">🎉 Course complete!</span>
          )}
          <Link className="button ghost" to="/exam">
            🎓 Examen blanc DELF A1
          </Link>
          {(done > 0 || Object.keys(scores).length > 0) && (
            <button className="button ghost" onClick={() => window.confirm('Reset all progress and quiz scores?') && reset()}>
              Reset progress
            </button>
          )}
        </div>
      </section>

      <nav className="level-jump" aria-label="Levels">
        {levels.map((level) => (
          <a key={level.id} href={`#${level.id}`} onClick={(e) => jumpTo(e, level.id)} className={`level-pill ${level.id}`}>
            {level.title}
          </a>
        ))}
      </nav>

      {levels.map((level) => {
        const items = levelLessons(level)
        const levelDone = items.filter((l) => completed.has(l.id)).length
        return (
          <section key={level.id} id={level.id} className={`level ${level.id}`}>
            <header className="level-header">
              <h2>
                <span className={`level-pill ${level.id}`}>{level.title}</span> {level.subtitle}
              </h2>
              <ProgressBar value={levelDone} max={items.length} small />
            </header>
            {level.modules.map((module) => (
              <div key={module.title} className="module">
                <h3>{module.title}</h3>
                <ol className="lesson-list">
                  {module.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link to={`/lesson/${lesson.id}`} className={completed.has(lesson.id) ? 'lesson-card done' : 'lesson-card'}>
                        <span className="lesson-number" aria-hidden="true">
                          {completed.has(lesson.id) ? '✓' : lesson.number}
                        </span>
                        <span>
                          <span className="lesson-title">{lesson.title}</span>
                          <span className="lesson-summary">{lesson.summary}</span>
                          {scores[lesson.id] !== undefined && (
                            <span className={scores[lesson.id] >= PASS_PERCENT ? 'score-badge pass' : 'score-badge'}>
                              Quiz: {scores[lesson.id]}%
                            </span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </section>
        )
      })}
    </>
  )
}

// The URL hash is used by the router, so scroll to level anchors manually.
function jumpTo(e, id) {
  e.preventDefault()
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}
