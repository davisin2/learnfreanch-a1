// Validates src/quizzes/*.json against the format in src/quizzes/README.md.
//
//   npm run check:quizzes            # all lessons (also reports lessons without a quiz)
//   node scripts/validate-quizzes.mjs avoir-mal food

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { levels } from './roadmap.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const quizDir = path.join(root, 'src/quizzes')
const lessonIds = levels.flatMap((l) => l.modules.flatMap((m) => m.lessons.map((x) => x.id)))

const SECTIONS = ['oral', 'ecrits', 'langue', 'production-ecrite', 'production-orale']
const DOC_KINDS = ['sms', 'email', 'note', 'ad', 'sign', 'text']
const TF = ['vrai', 'faux', 'nsp']

const isStr = (v) => typeof v === 'string' && v.trim().length > 0

export function validateQuiz(quiz, id) {
  const errors = []
  const err = (where, msg) => errors.push(`${where}: ${msg}`)
  let points = 0
  let practice = 0
  const sectionPoints = {}

  if (quiz?.lesson !== id) err('root', `"lesson" must be "${id}"`)
  if (!Array.isArray(quiz?.questions) || !quiz.questions.length) {
    err('root', '"questions" must be a non-empty array')
    return { errors, points }
  }

  const checkDocument = (doc, where) => {
    if (!doc || typeof doc !== 'object') return err(where, 'missing document')
    if (!DOC_KINDS.includes(doc.kind)) err(where, `document.kind must be one of ${DOC_KINDS.join(', ')}`)
    if (!isStr(doc.body)) err(where, 'document.body is required')
  }

  const checkMcq = (q, where) => {
    if (!isStr(q.prompt)) err(where, 'prompt is required')
    if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 5) err(where, 'options must have 2–5 items')
    else {
      if (new Set(q.options).size !== q.options.length) err(where, 'options must be unique')
      if (!q.options.includes(q.answer)) err(where, `answer "${q.answer}" is not one of the options`)
    }
    if (!isStr(q.explanation)) err(where, 'explanation is required')
    return 1
  }

  const checkTrueFalse = (q, where, hasDocument) => {
    if (!isStr(q.statement)) err(where, 'statement is required')
    if (!TF.includes(q.answer)) err(where, `answer must be one of ${TF.join(', ')}`)
    if (q.answer === 'nsp' && !hasDocument) err(where, '"nsp" needs a document or audio')
    if (!isStr(q.explanation)) err(where, 'explanation is required')
    return 1
  }

  const checkSub = (q, where, hasDocument) => {
    if (q.type === 'mcq') return checkMcq(q, where)
    if (q.type === 'truefalse') return checkTrueFalse(q, where, hasDocument)
    err(where, 'sub-questions must be mcq or truefalse')
    return 0
  }

  quiz.questions.forEach((q, i) => {
    const where = `questions[${i}] (${q?.type})`
    if (!SECTIONS.includes(q?.section)) err(where, `section must be one of ${SECTIONS.join(', ')}`)
    if (!isStr(q?.instruction)) err(where, 'instruction is required')
    let p = 0

    switch (q?.type) {
      case 'mcq':
        p = checkMcq(q, where)
        break
      case 'truefalse':
        p = checkTrueFalse(q, where, false)
        break
      case 'fill': {
        if (!isStr(q.text)) err(where, 'text is required')
        const gaps = (q.text ?? '').split('___').length - 1
        if (!Array.isArray(q.blanks) || gaps !== q.blanks.length) err(where, `text has ${gaps} "___" but ${q.blanks?.length ?? 0} blanks`)
        q.blanks?.forEach((b, j) => {
          if (!Array.isArray(b.options) || b.options.length < 2) err(`${where} blank ${j + 1}`, 'needs 2+ options')
          else if (!b.options.includes(b.answer)) err(`${where} blank ${j + 1}`, `answer "${b.answer}" not in options`)
        })
        if (!isStr(q.explanation)) err(where, 'explanation is required')
        p = q.blanks?.length ?? 0
        break
      }
      case 'match': {
        if (!Array.isArray(q.pairs) || q.pairs.length < 2 || q.pairs.length > 6) err(where, 'pairs must have 2–6 items')
        else {
          if (q.pairs.some((x) => !isStr(x.left) || !isStr(x.right))) err(where, 'each pair needs left and right')
          if (new Set(q.pairs.map((x) => x.right)).size !== q.pairs.length) err(where, 'right values must be unique')
          if (new Set(q.pairs.map((x) => x.left)).size !== q.pairs.length) err(where, 'left values must be unique')
        }
        if (!isStr(q.explanation)) err(where, 'explanation is required')
        p = q.pairs?.length ?? 0
        break
      }
      case 'order':
        if (!Array.isArray(q.words) || q.words.length < 3 || q.words.length > 10) err(where, 'words must have 3–10 items')
        else if (new Set(q.words).size !== q.words.length) err(where, 'words must be unique (duplicates make the order ambiguous)')
        if (!isStr(q.explanation)) err(where, 'explanation is required')
        p = 1
        break
      case 'reading':
        checkDocument(q.document, where)
        if (!Array.isArray(q.questions) || !q.questions.length) err(where, 'needs sub-questions')
        q.questions?.forEach((s, j) => (p += checkSub(s, `${where} q${j + 1}`, true)))
        break
      case 'listening': {
        const lines = typeof q.audio === 'string' ? [{ text: q.audio }] : q.audio
        if (!Array.isArray(lines) || !lines.length || lines.some((l) => !isStr(l.text))) err(where, 'audio must be a string or a list of { speaker, text }')
        else {
          if (typeof q.audio !== 'string' && q.audio.some((l) => !['A', 'B'].includes(l.speaker))) err(where, 'speaker must be "A" or "B"')
          if (lines.some((l) => /___|[[\]()]|\p{Extended_Pictographic}/u.test(l.text))) err(where, 'audio text must not contain blanks, brackets or emoji')
        }
        if (!Array.isArray(q.questions) || !q.questions.length) err(where, 'needs sub-questions')
        q.questions?.forEach((s, j) => (p += checkSub(s, `${where} q${j + 1}`, true)))
        break
      }
      case 'form':
        checkDocument(q.document, where)
        if (!Array.isArray(q.fields) || !q.fields.length) err(where, 'needs fields')
        q.fields?.forEach((f, j) => {
          if (!isStr(f.label)) err(`${where} field ${j + 1}`, 'label is required')
          if (!Array.isArray(f.accept) || !f.accept.length || !f.accept.every(isStr)) err(`${where} field ${j + 1}`, 'accept must be a non-empty list')
        })
        p = q.fields?.length ?? 0
        break
      case 'practice':
        practice += 1
        if (!['production-ecrite', 'production-orale'].includes(q.section)) err(where, 'practice must be production-ecrite or production-orale')
        if (!isStr(q.prompt)) err(where, 'prompt is required')
        if (!isStr(q.model)) err(where, 'model is required')
        if (!Array.isArray(q.checklist) || !q.checklist.length) err(where, 'checklist is required')
        break
      default:
        err(where, 'unknown type')
    }
    points += p
    sectionPoints[q?.section] = (sectionPoints[q?.section] ?? 0) + p
  })

  if (points < 6) err('root', `only ${points} graded points (aim for 8–12)`)
  if (practice !== 1) err('root', `expected exactly 1 practice item, found ${practice}`)
  if (!quiz.questions.some((q) => q.type === 'listening')) err('root', 'needs a listening question')
  if (!quiz.questions.some((q) => q.type === 'reading')) err('root', 'needs a reading question')
  return { errors, points, sectionPoints }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const requested = process.argv.slice(2)
  const ids = requested.length ? requested : lessonIds
  let failed = 0
  const missing = []
  for (const id of ids) {
    if (!lessonIds.includes(id)) {
      console.error(`✗ ${id}: not a lesson id in scripts/roadmap.mjs`)
      failed += 1
      continue
    }
    const file = path.join(quizDir, `${id}.json`)
    if (!fs.existsSync(file)) {
      missing.push(id)
      continue
    }
    let quiz
    try {
      quiz = JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch (e) {
      console.error(`✗ ${id}: invalid JSON: ${e.message}`)
      failed += 1
      continue
    }
    const { errors, points } = validateQuiz(quiz, id)
    if (errors.length) {
      failed += 1
      console.error(`✗ ${id}\n  - ${errors.join('\n  - ')}`)
    } else {
      console.log(`✓ ${id} (${points} points)`)
    }
  }
  if (missing.length) console.error(`✗ Missing quizzes: ${missing.join(', ')}`)
  process.exit(failed || missing.length ? 1 : 0)
}
