import { useEffect, useState } from 'react'
import { gradeAll, gradeQuestion, loadQuiz, PASS_PERCENT, percent, toDelf } from '../../lib/quiz.js'
import { useProgress } from '../../lib/useProgress.js'
import { QuestionCard } from './Questions.jsx'
import './quiz.css'

export default function Quiz({ lessonId }) {
  const { scores, recordScore } = useProgress()
  const [quiz, setQuiz] = useState({ id: null, data: null })
  const [answers, setAnswers] = useState({})
  const [checked, setChecked] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    loadQuiz(lessonId).then((data) => {
      if (cancelled) return
      setQuiz({ id: lessonId, data })
      setAnswers({})
      setChecked(false)
    })
    return () => {
      cancelled = true
    }
  }, [lessonId])

  if (quiz.id !== lessonId) return <p className="muted">Loading quiz…</p>
  if (!quiz.data) return null

  const questions = quiz.data.questions
  const result = gradeAll(questions, answers)
  const pct = percent(result.earned, result.total)
  const best = scores[lessonId]

  const check = () => {
    setChecked(true)
    recordScore(lessonId, pct)
  }

  const retry = () => {
    setAnswers({})
    setChecked(false)
    setAttempt((n) => n + 1)
    document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section id="quiz" className="quiz">
      <header className="quiz-header">
        <h2>📝 Quiz: format DELF A1</h2>
        <p className="muted">
          Answer every question, then press <strong>Vérifier</strong>. Score at least {PASS_PERCENT}% to complete the lesson.
          {best !== undefined && <> Best score: <strong>{best}%</strong>.</>}
        </p>
      </header>

      {questions.map((q, i) => (
        <QuestionCard
          key={`${attempt}-${i}`}
          q={q}
          index={i}
          value={answers[i]}
          onChange={(v) => setAnswers((a) => ({ ...a, [i]: v }))}
          checked={checked}
          seed={`${lessonId}-${attempt}`}
          score={checked ? gradeQuestion(q, answers[i]) : null}
        />
      ))}

      {checked ? (
        <div className={pct >= PASS_PERCENT ? 'quiz-result pass' : 'quiz-result fail'}>
          <p className="quiz-score">
            {result.earned} / {result.total} points · {pct}% · <span title="DELF sections are scored out of 25">{toDelf(result.earned, result.total)} / 25</span>
          </p>
          <p>{pct >= PASS_PERCENT ? '🎉 Bravo ! You passed. You can mark this lesson as complete.' : `Encore un effort ! You need ${PASS_PERCENT}% to pass. Review the lesson and try again.`}</p>
          <button className="button" onClick={retry}>
            ↻ Recommencer (retry)
          </button>
        </div>
      ) : (
        <div className="quiz-actions">
          <button className="button" onClick={check}>
            Vérifier mes réponses (check)
          </button>
        </div>
      )}
    </section>
  )
}
