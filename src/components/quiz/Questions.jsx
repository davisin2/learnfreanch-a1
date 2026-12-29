import { useMemo } from 'react'
import { normalizeTyped, SECTION_LABELS, shuffled, TF_OPTIONS, tfLabel } from '../../lib/quiz.js'
import DocumentCard from './DocumentCard.jsx'
import ListeningPlayer from './ListeningPlayer.jsx'

function Feedback({ ok, partial, correct, explanation }) {
  return (
    <div className={ok ? 'feedback ok' : partial ? 'feedback partial' : 'feedback ko'}>
      <strong>{ok ? '✅ Correct' : partial ? '🟡 Partly correct' : '❌ Incorrect'}</strong>
      {!ok && correct && (
        <span>
          {' '}
          · Réponse : <strong>{correct}</strong>
        </span>
      )}
      {explanation && <p>{explanation}</p>}
    </div>
  )
}

function Choices({ name, options, value, onChange, checked, answer, labels = (o) => o }) {
  return (
    <div className="choices" role="radiogroup">
      {options.map((opt) => {
        const state = checked ? (opt === answer ? 'right' : opt === value ? 'wrong' : '') : ''
        return (
          <label key={opt} className={`choice ${value === opt ? 'selected' : ''} ${state}`}>
            <input type="radio" name={name} value={opt} checked={value === opt} disabled={checked} onChange={() => onChange(opt)} />
            {labels(opt)}
          </label>
        )
      })}
    </div>
  )
}

function SubQuestion({ q, name, value, onChange, checked, seed }) {
  const options = useMemo(() => (q.type === 'mcq' ? shuffled(q.options, `${seed}-${name}`) : TF_OPTIONS), [q, seed, name])
  return (
    <div className="sub-question">
      <p className="prompt">{q.type === 'mcq' ? q.prompt : q.statement}</p>
      <Choices
        name={name}
        options={options}
        value={value}
        onChange={onChange}
        checked={checked}
        answer={q.answer}
        labels={q.type === 'truefalse' ? tfLabel : undefined}
      />
      {checked && (
        <Feedback ok={value === q.answer} correct={q.type === 'truefalse' ? tfLabel(q.answer) : q.answer} explanation={q.explanation} />
      )}
    </div>
  )
}

function Group({ q, name, value = {}, onChange, checked, seed, maxPlays }) {
  return (
    <>
      {q.type === 'reading' && <DocumentCard document={q.document} />}
      {q.type === 'listening' && <ListeningPlayer audio={q.audio} maxPlays={maxPlays} showTranscript={checked} />}
      {q.questions.map((s, i) => (
        <SubQuestion
          key={i}
          q={s}
          name={`${name}-${i}`}
          value={value[i]}
          onChange={(v) => onChange({ ...value, [i]: v })}
          checked={checked}
          seed={seed}
        />
      ))}
    </>
  )
}

function Fill({ q, value = [], onChange, checked }) {
  const parts = q.text.split('___')
  const ok = q.blanks.every((b, i) => value[i] === b.answer)
  const some = q.blanks.some((b, i) => value[i] === b.answer)
  return (
    <>
      <p className="prompt fill-text">
        {parts.map((part, i) => (
          <span key={i}>
            {part}
            {i < q.blanks.length && (
              <select
                aria-label={`Blank ${i + 1}`}
                className={checked ? (value[i] === q.blanks[i].answer ? 'right' : 'wrong') : ''}
                value={value[i] ?? ''}
                disabled={checked}
                onChange={(e) => {
                  const next = [...value]
                  next[i] = e.target.value
                  onChange(next)
                }}
              >
                <option value="">…</option>
                {q.blanks[i].options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            )}
          </span>
        ))}
      </p>
      {checked && (
        <Feedback ok={ok} partial={!ok && some} correct={q.blanks.map((b) => b.answer).join(' · ')} explanation={q.explanation} />
      )}
    </>
  )
}

function Match({ q, value = {}, onChange, checked, seed, name }) {
  const rights = useMemo(() => shuffled(q.pairs.map((p) => p.right), `${seed}-${name}`), [q, seed, name])
  const ok = q.pairs.every((p) => value[p.left] === p.right)
  const some = q.pairs.some((p) => value[p.left] === p.right)
  return (
    <>
      <div className="match">
        {q.pairs.map((p) => (
          <label key={p.left} className="match-row">
            <span className="match-left">{p.left}</span>
            <select
              className={checked ? (value[p.left] === p.right ? 'right' : 'wrong') : ''}
              value={value[p.left] ?? ''}
              disabled={checked}
              onChange={(e) => onChange({ ...value, [p.left]: e.target.value })}
            >
              <option value="">…</option>
              {rights.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {checked && value[p.left] !== p.right && <span className="match-fix">→ {p.right}</span>}
          </label>
        ))}
      </div>
      {checked && <Feedback ok={ok} partial={!ok && some} explanation={q.explanation} />}
    </>
  )
}

function Order({ q, value = [], onChange, checked, seed, name }) {
  const pool = useMemo(() => shuffled(q.words.map((_, i) => i), `${seed}-${name}`), [q, seed, name])
  const ok = value.map((i) => q.words[i]).join(' ') === q.words.join(' ')
  return (
    <>
      <div className={`order-answer ${checked ? (ok ? 'right' : 'wrong') : ''}`} aria-label="Your sentence">
        {value.length ? (
          value.map((i) => (
            <button key={i} type="button" className="chip" disabled={checked} onClick={() => onChange(value.filter((x) => x !== i))}>
              {q.words[i]}
            </button>
          ))
        ) : (
          <span className="muted small">Tap the words in the right order…</span>
        )}
      </div>
      <div className="order-pool">
        {pool
          .filter((i) => !value.includes(i))
          .map((i) => (
            <button key={i} type="button" className="chip" disabled={checked} onClick={() => onChange([...value, i])}>
              {q.words[i]}
            </button>
          ))}
      </div>
      {checked && <Feedback ok={ok} correct={q.words.join(' ')} explanation={q.explanation} />}
    </>
  )
}

function Form({ q, value = [], onChange, checked }) {
  const isRight = (f, i) => f.accept.some((a) => normalizeTyped(a) === normalizeTyped(value[i]))
  const ok = q.fields.every(isRight)
  const some = q.fields.some(isRight)
  return (
    <>
      <DocumentCard document={q.document} />
      <div className="form-card">
        <p className="doc-kind">Fiche</p>
        {q.fields.map((f, i) => (
          <label key={f.label} className="form-row">
            <span>{f.label}</span>
            <input
              type="text"
              className={checked ? (isRight(f, i) ? 'right' : 'wrong') : ''}
              value={value[i] ?? ''}
              disabled={checked}
              onChange={(e) => {
                const next = [...value]
                next[i] = e.target.value
                onChange(next)
              }}
            />
            {checked && !isRight(f, i) && <span className="match-fix">→ {f.accept[0]}</span>}
          </label>
        ))}
      </div>
      {checked && <Feedback ok={ok} partial={!ok && some} explanation={q.explanation} />}
    </>
  )
}

function Practice({ q, value = {}, onChange }) {
  const written = q.section === 'production-ecrite'
  const words = (value.text ?? '').trim().split(/\s+/).filter(Boolean).length
  return (
    <>
      <p className="prompt">{q.prompt}</p>
      {written ? (
        <label className="practice-text">
          <textarea rows={5} value={value.text ?? ''} onChange={(e) => onChange({ ...value, text: e.target.value })} placeholder="Écrivez ici…" />
          <span className="muted small">{words} mots</span>
        </label>
      ) : (
        <p className="muted small">🎙️ Say your answer out loud (or record yourself), then compare with the model.</p>
      )}
      <details className="model" open={value.showModel} onToggle={(e) => onChange({ ...value, showModel: e.currentTarget.open })}>
        <summary>Voir un modèle (model answer)</summary>
        <p>{q.model}</p>
      </details>
      <fieldset className="checklist">
        <legend>Auto-évaluation (self-check)</legend>
        {q.checklist.map((item, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={Boolean(value.checks?.[i])}
              onChange={(e) => onChange({ ...value, checks: { ...value.checks, [i]: e.target.checked } })}
            />{' '}
            {item}
          </label>
        ))}
      </fieldset>
    </>
  )
}

function Mcq({ q, value, onChange, checked, seed, name }) {
  return <SubQuestion q={q} name={name} value={value} onChange={onChange} checked={checked} seed={seed} />
}

const COMPONENTS = {
  mcq: Mcq,
  truefalse: Mcq,
  fill: Fill,
  match: Match,
  order: Order,
  reading: Group,
  listening: Group,
  form: Form,
  practice: Practice,
}

export function QuestionCard({ q, index, value, onChange, checked, seed, maxPlays, score, namePrefix = '' }) {
  const Component = COMPONENTS[q.type]
  const name = `${namePrefix}q${index}`
  return (
    <section className={`question section-${q.section}`}>
      <header className="question-header">
        <span className="question-number">{index + 1}</span>
        <span className="section-tag">{SECTION_LABELS[q.section]}</span>
        {q.type === 'practice' ? (
          <span className="points muted small">not graded</span>
        ) : (
          checked && score && <span className="points small">{score.earned} / {score.total}</span>
        )}
      </header>
      <p className="instruction">{q.instruction}</p>
      {q.hint && <p className="hint">{q.hint}</p>}
      <Component q={q} name={name} value={value} onChange={onChange} checked={checked} seed={seed} maxPlays={maxPlays} />
    </section>
  )
}
