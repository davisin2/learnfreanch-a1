const loaders = import.meta.glob('../quizzes/*.json', { import: 'default' })

const quizPath = (id) => `../quizzes/${id}.json`

export const hasQuiz = (id) => quizPath(id) in loaders

export function loadQuiz(id) {
  return hasQuiz(id) ? loaders[quizPath(id)]() : Promise.resolve(null)
}

export function loadAllQuizzes() {
  return Promise.all(Object.values(loaders).map((load) => load()))
}

export const PASS_PERCENT = 50

export const SECTION_LABELS = {
  oral: 'Compréhension de l’oral',
  ecrits: 'Compréhension des écrits',
  langue: 'Structures de la langue',
  'production-ecrite': 'Production écrite',
  'production-orale': 'Production orale',
}

const TF_LABELS = { vrai: 'Vrai', faux: 'Faux', nsp: 'On ne sait pas' }
export const TF_OPTIONS = Object.keys(TF_LABELS)
export const tfLabel = (v) => TF_LABELS[v] ?? v

// Lenient comparison for typed answers: case, spacing, apostrophe style and final punctuation are ignored.
export const normalizeTyped = (s) =>
  (s ?? '')
    .normalize('NFC')
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?,;:]+$/, '')
    .trim()
    .toLowerCase()

function gradeSub(q, value) {
  return value === q.answer ? 1 : 0
}

// Returns { earned, total } for a question given the learner's answer value.
export function gradeQuestion(q, value) {
  switch (q.type) {
    case 'mcq':
    case 'truefalse':
      return { earned: gradeSub(q, value), total: 1 }
    case 'fill':
      return {
        earned: q.blanks.filter((b, i) => value?.[i] === b.answer).length,
        total: q.blanks.length,
      }
    case 'match':
      return {
        earned: q.pairs.filter((p) => value?.[p.left] === p.right).length,
        total: q.pairs.length,
      }
    case 'order': {
      const built = (value ?? []).map((i) => q.words[i]).join(' ')
      return { earned: built === q.words.join(' ') ? 1 : 0, total: 1 }
    }
    case 'reading':
    case 'listening':
      return {
        earned: q.questions.reduce((n, s, i) => n + gradeSub(s, value?.[i]), 0),
        total: q.questions.length,
      }
    case 'form':
      return {
        earned: q.fields.filter((f, i) => f.accept.some((a) => normalizeTyped(a) === normalizeTyped(value?.[i]))).length,
        total: q.fields.length,
      }
    default:
      return { earned: 0, total: 0 }
  }
}

export function gradeAll(questions, answers) {
  return questions.reduce(
    (acc, q, i) => {
      const { earned, total } = gradeQuestion(q, answers[i])
      return { earned: acc.earned + earned, total: acc.total + total }
    },
    { earned: 0, total: 0 },
  )
}

export const percent = (earned, total) => (total ? Math.round((earned / total) * 100) : 0)

// DELF scores each section out of 25.
export const toDelf = (earned, total) => (total ? Math.round((earned / total) * 25 * 2) / 2 : 0)

// Deterministic shuffle so options don't jump around on re-render; `seed` changes per attempt.
export function shuffled(items, seed) {
  let h = 2166136261
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const rand = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
