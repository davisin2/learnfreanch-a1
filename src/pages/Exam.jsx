import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { QuestionCard } from '../components/quiz/Questions.jsx'
import '../components/quiz/quiz.css'
import { gradeAll, gradeQuestion, loadAllQuizzes, shuffled, toDelf } from '../lib/quiz.js'
import { useProgress } from '../lib/useProgress.js'

const DURATION_MIN = 80 // DELF A1 collective papers: 20 min listening + 30 reading + 30 writing.

const SECTIONS = [
  {
    id: 'oral',
    title: 'Compréhension de l’oral',
    hint: 'Listening. Each recording can be played twice, as in the exam.',
    target: 10,
    pick: (q) => q.type === 'listening' || (q.section === 'oral' && q.type !== 'practice'),
  },
  {
    id: 'ecrits',
    title: 'Compréhension des écrits',
    hint: 'Reading. Read each document and answer the questions.',
    target: 10,
    pick: (q) => q.type === 'reading',
  },
  {
    id: 'production-ecrite',
    title: 'Production écrite',
    hint: 'Writing. Complete the forms (graded), then write a short message (self-assessed).',
    target: 8,
    pick: (q) => q.type === 'form',
    practice: { section: 'production-ecrite', count: 1 },
  },
  {
    id: 'production-orale',
    title: 'Production orale',
    hint: 'Speaking. Not graded here: practise out loud with a partner or record yourself.',
    target: 0,
    pick: () => false,
    practice: { section: 'production-orale', count: 3 },
  },
]

const points = (q) => gradeQuestion(q, undefined).total

function buildExam(quizzes, lessonFilter, seed) {
  const pool = quizzes.filter((quiz) => lessonFilter(quiz.lesson)).flatMap((quiz) => quiz.questions)
  return SECTIONS.map((section) => {
    const items = []
    let total = 0
    for (const q of shuffled(pool.filter(section.pick), `${seed}-${section.id}`)) {
      if (total >= section.target) break
      items.push(q)
      total += points(q)
    }
    if (section.practice) {
      const practice = shuffled(
        pool.filter((q) => q.type === 'practice' && q.section === section.practice.section),
        `${seed}-${section.id}-p`,
      )
      // Prefer different task types (Entretien dirigé, Échange d'informations, Dialogue simulé…).
      const tasks = new Set()
      const distinct = practice.filter((q) => !tasks.has(q.instruction) && tasks.add(q.instruction))
      const rest = practice.filter((q) => !distinct.includes(q))
      items.push(...[...distinct, ...rest].slice(0, section.practice.count))
    }
    return { ...section, items }
  })
}

const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function Exam() {
  const { completed } = useProgress()
  const [quizzes, setQuizzes] = useState(null)
  const [scope, setScope] = useState('all')
  const [seed, setSeed] = useState(() => Date.now())
  const [phase, setPhase] = useState('intro')
  const [answers, setAnswers] = useState({})
  const [secondsLeft, setSecondsLeft] = useState(DURATION_MIN * 60)

  useEffect(() => {
    loadAllQuizzes().then(setQuizzes)
  }, [])

  const exam = useMemo(() => {
    if (!quizzes) return null
    const filter = scope === 'completed' ? (id) => completed.has(id) : () => true
    return buildExam(quizzes, filter, seed)
  }, [quizzes, scope, completed, seed])

  useEffect(() => {
    if (phase !== 'running') return
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setPhase('finished')
          return 0
        }
        return s - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [phase])

  useEffect(() => {
    if (phase !== 'intro') window.scrollTo(0, 0)
  }, [phase])

  if (!exam) return <p className="muted">Loading…</p>

  const graded = exam.filter((s) => s.target > 0)
  const enough = graded.every((s) => s.items.length > 0)
  const checked = phase === 'finished'

  const results = graded.map((s) => {
    const sectionAnswers = Object.fromEntries(s.items.map((_, i) => [i, answers[`${s.id}-${i}`]]))
    const { earned, total } = gradeAll(s.items, sectionAnswers)
    return { id: s.id, title: s.title, earned, total, delf: toDelf(earned, total) }
  })
  const totalDelf = results.reduce((n, r) => n + r.delf, 0)
  const maxDelf = results.length * 25
  const passed = totalDelf >= maxDelf / 2 && results.every((r) => r.delf >= 5)

  const start = () => {
    setAnswers({})
    setSecondsLeft(DURATION_MIN * 60)
    setPhase('running')
  }

  const newExam = () => {
    setSeed(Date.now())
    setPhase('intro')
  }

  if (phase === 'intro') {
    return (
      <section className="hero exam-intro">
        <h1>🎓 Examen blanc DELF A1</h1>
        <p>
          A practice exam built from the lesson quizzes, in the order of the real DELF A1 papers. Each graded section is scored out of
          25, like the real exam.
        </p>
        <ul>
          {exam.map((s) => (
            <li key={s.id}>
              <strong>{s.title}</strong>: {s.hint}
            </li>
          ))}
        </ul>
        <p className="muted small">
          ⏱️ {DURATION_MIN} minutes. To pass: at least 50% overall and at least 5/25 in every section. In the real DELF A1 the speaking
          test is a separate 5–7 minute interview with an examiner.
        </p>
        <fieldset className="scope">
          <legend>Questions from</legend>
          <label>
            <input type="radio" name="scope" checked={scope === 'all'} onChange={() => setScope('all')} /> All lessons
          </label>
          <label>
            <input type="radio" name="scope" checked={scope === 'completed'} onChange={() => setScope('completed')} /> Only lessons I've
            completed ({completed.size})
          </label>
        </fieldset>
        {enough ? (
          <button className="button" onClick={start}>
            Commencer l’examen (start)
          </button>
        ) : (
          <p className="feedback ko">Not enough questions yet. Complete more lessons or choose “All lessons”.</p>
        )}
      </section>
    )
  }

  return (
    <section className="exam">
      <header className="exam-bar">
        <h1>Examen blanc DELF A1</h1>
        {phase === 'running' && (
          <>
            <span className={secondsLeft < 300 ? 'timer low' : 'timer'}>⏱️ {formatTime(secondsLeft)}</span>
            <button className="button" onClick={() => window.confirm('Finish the exam and see your score?') && setPhase('finished')}>
              Terminer (finish)
            </button>
          </>
        )}
      </header>

      {checked && (
        <div className={passed ? 'quiz-result pass' : 'quiz-result fail'}>
          <p className="quiz-score">
            {totalDelf} / {maxDelf} · {passed ? 'Admis(e) 🎉' : 'Non admis(e)'}
          </p>
          <table className="exam-table">
            <tbody>
              {results.map((r) => (
                <tr key={r.id}>
                  <td>{r.title}</td>
                  <td>
                    <strong>{r.delf} / 25</strong> <span className="muted small">({r.earned}/{r.total} points)</span>
                  </td>
                  <td>{r.delf < 5 ? '⚠️ below 5/25' : ''}</td>
                </tr>
              ))}
              <tr>
                <td>Production orale</td>
                <td colSpan={2} className="muted small">
                  Self-assessed: use the checklists below
                </td>
              </tr>
            </tbody>
          </table>
          <p className="muted small">Scroll down to see corrections. The answers you got wrong show the correct answer and an explanation.</p>
          <div className="hero-actions">
            <button className="button" onClick={newExam}>
              Nouvel examen (new exam)
            </button>
            <Link className="button ghost" to="/">
              Back to the roadmap
            </Link>
          </div>
        </div>
      )}

      {exam.map((s, si) => (
        <div key={s.id} className="exam-section">
          <h2>
            Partie {si + 1} · {s.title}
          </h2>
          <p className="muted">{s.hint}</p>
          {s.items.map((q, i) => (
            <QuestionCard
              key={`${seed}-${s.id}-${i}`}
              q={q}
              index={i}
              namePrefix={`${s.id}-`}
              value={answers[`${s.id}-${i}`]}
              onChange={(v) => setAnswers((a) => ({ ...a, [`${s.id}-${i}`]: v }))}
              checked={checked}
              seed={`${seed}-${s.id}-${i}`}
              maxPlays={checked ? undefined : 2}
              score={checked ? gradeQuestion(q, answers[`${s.id}-${i}`]) : null}
            />
          ))}
        </div>
      ))}

      {phase === 'running' && (
        <div className="quiz-actions">
          <button className="button" onClick={() => setPhase('finished')}>
            Terminer et voir mon score (finish)
          </button>
        </div>
      )}
    </section>
  )
}
