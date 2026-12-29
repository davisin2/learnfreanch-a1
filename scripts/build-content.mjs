// Converts the French_A1 course files into website content and regenerates ROADMAP.md.
//
//   npm run content                         # reads ../French_A1
//   FRENCH_A1_DIR=/path/to/French_A1 npm run content
//
// Outputs (commit these; the CI build does not have access to French_A1):
//   src/content/lessons/<id>.html   lesson bodies
//   src/content/course.json         levels → modules → lessons metadata
//   src/content/search-index.json   plain text per lesson, for search
//   public/lesson-images/*          images embedded in the Word documents
//   ROADMAP.md                      the reference document

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mammoth from 'mammoth'
import { excluded, excludedImages, levels, slideDecks } from './roadmap.mjs'
import { slideNotes } from './slide-notes.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = path.resolve(process.env.FRENCH_A1_DIR ?? path.join(root, '..', 'French_A1'))
const lessonsDir = path.join(root, 'src/content/lessons')
const imagesDir = path.join(root, 'public/lesson-images')

if (!fs.existsSync(srcDir)) {
  console.error(`French_A1 folder not found: ${srcDir}\nSet FRENCH_A1_DIR to its location.`)
  process.exit(1)
}

fs.rmSync(lessonsDir, { recursive: true, force: true })
fs.rmSync(imagesDir, { recursive: true, force: true })
fs.mkdirSync(lessonsDir, { recursive: true })
fs.mkdirSync(imagesDir, { recursive: true })

const hasSips = (() => {
  try {
    execFileSync('which', ['sips'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
})()

// Resize to web-friendly JPEGs on macOS; otherwise keep the original image.
function saveImage(buffer, contentType, baseName) {
  const ext = contentType.split('/')[1]?.replace('jpeg', 'jpg') ?? 'png'
  if (!hasSips) {
    const name = `${baseName}.${ext}`
    fs.writeFileSync(path.join(imagesDir, name), buffer)
    return name
  }
  const tmp = path.join(os.tmpdir(), `${baseName}.${ext}`)
  fs.writeFileSync(tmp, buffer)
  const name = `${baseName}.jpg`
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', '-Z', '1400', tmp, '--out', path.join(imagesDir, name)], {
    stdio: 'ignore',
  })
  fs.rmSync(tmp)
  return name
}

function cleanHtml(html) {
  return (
    html
      // invisible right-to-left / left-to-right marks pasted into many docs
      .replace(/[\u200e\u200f]/g, '')
      // pasted web-image references (e.g. images.openai.com) are not lesson content
      .replace(/<p>(?:<[^>]+>)*<a href="https?:\/\/images\.[^"]*">[^<]*<\/a>(?:<\/[^>]+>)*<\/p>/g, '')
      .replace(/<a id="[^"]*"><\/a>/g, '')
      .replace(/<a href="[^"]*">([^<]*)<\/a>/g, '$1')
      .replace(/<img src="">/g, '')
      // the page itself owns <h1>; shift document headings down one level
      .replace(/<(\/?)h([1-5])>/g, (_, slash, n) => `<${slash}h${Number(n) + 1}>`)
      .replace(/<p>(\s|<br \/>|<strong>\s*<\/strong>)*<\/p>/g, '')
      // let wide tables scroll on small screens
      .replace(/<table>/g, '<div class="table-wrap"><table>')
      .replace(/<\/table>/g, '</table></div>')
  )
}

const htmlToText = (html) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .normalize('NFC')

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const usedFiles = new Set()
const searchIndex = []
let lessonNumber = 0
let imageCount = 0

const course = []
for (const level of levels) {
  const outLevel = { id: level.id, title: level.title, subtitle: level.subtitle, modules: [] }
  for (const mod of level.modules) {
    const outModule = { title: mod.title, lessons: [] }
    for (const lesson of mod.lessons) {
      lessonNumber += 1
      const parts = []
      const sourceNames = []
      for (const source of lesson.sources) {
        if (source.slides) {
          if (!slideNotes[source.slides]) throw new Error(`Unknown slide notes key: ${source.slides}`)
          parts.push(`<section class="source"><p class="source-label">From the class slides</p>${cleanHtml(slideNotes[source.slides])}</section>`)
          sourceNames.push('Class slides')
          continue
        }
        const file = path.join(srcDir, source.doc)
        if (!fs.existsSync(file)) throw new Error(`Missing source file for "${lesson.id}": ${source.doc}`)
        usedFiles.add(source.doc)
        const skipImages = excludedImages.includes(source.doc)
        let imgIndex = 0
        const result = await mammoth.convertToHtml(
          { path: file },
          {
            convertImage: mammoth.images.imgElement(async (image) => {
              if (skipImages) return { src: '' }
              imgIndex += 1
              imageCount += 1
              const buffer = await image.readAsBuffer()
              const name = saveImage(buffer, image.contentType, `${lesson.id}-${sourceNames.length + 1}-${imgIndex}`)
              return { src: `lesson-images/${name}`, alt: lesson.title }
            }),
          },
        )
        const label = escapeHtml(source.doc.replace(/\.docx$/, ''))
        parts.push(`<section class="source"><p class="source-label">From: ${label}</p>${cleanHtml(result.value)}</section>`)
        sourceNames.push(source.doc)
      }
      const html = parts.join('\n')
      fs.writeFileSync(path.join(lessonsDir, `${lesson.id}.html`), html)
      searchIndex.push({ id: lesson.id, text: htmlToText(html) })
      outModule.lessons.push({ id: lesson.id, number: lessonNumber, title: lesson.title, summary: lesson.summary, sources: sourceNames })
    }
    outLevel.modules.push(outModule)
  }
  course.push(outLevel)
}

// Every file in French_A1 must be either used, a slide deck, or deliberately excluded.
// macOS returns file names in NFD form, so compare normalized names.
const nfc = (s) => s.normalize('NFC')
const accounted = new Set([...usedFiles, ...slideDecks.map((d) => d.file), ...excluded.map((e) => e.file)].map(nfc))
const unaccounted = fs
  .readdirSync(srcDir)
  .filter((f) => /\.(docx|pptx)$/i.test(f) && !f.startsWith('~$'))
  .filter((f) => !accounted.has(nfc(f)))
if (unaccounted.length) {
  console.warn(`⚠️  Files in French_A1 not in scripts/roadmap.mjs:\n  - ${unaccounted.join('\n  - ')}`)
}

fs.writeFileSync(path.join(root, 'src/content/course.json'), JSON.stringify(course, null, 2) + '\n')
fs.writeFileSync(path.join(root, 'src/content/search-index.json'), JSON.stringify(searchIndex) + '\n')
fs.writeFileSync(path.join(root, 'ROADMAP.md'), renderRoadmap(course))

console.log(`✓ ${lessonNumber} lessons, ${usedFiles.size} Word documents, ${imageCount} images → src/content, public/lesson-images, ROADMAP.md`)

function renderRoadmap(course) {
  const icons = { easy: '🟢', medium: '🟡', hard: '🔴' }
  const md = []
  md.push('# Learn French A1: Course Roadmap & Reference')
  md.push('')
  md.push('_Generated by `npm run content` from `scripts/roadmap.mjs`. Edit that file, not this one._')
  md.push('')
  md.push(
    'This roadmap arranges every file in the `French_A1` folder into a learning path, from **Easy** to **Medium** to **Hard**. ' +
      'Each lesson builds on the ones before it, so follow the numbers in order. The website in this repo presents the same lessons in the same order.',
  )
  md.push('')
  md.push('## Overview')
  md.push('')
  md.push('| Level | Focus | Modules | Lessons |')
  md.push('|---|---|---|---|')
  for (const level of course) {
    const count = level.modules.reduce((n, m) => n + m.lessons.length, 0)
    md.push(`| ${icons[level.id]} ${level.title} | ${level.subtitle} | ${level.modules.length} | ${count} |`)
  }
  md.push('')
  md.push('## How to study')
  md.push('')
  md.push('1. **Easy** (sounds, greetings, numbers, articles, core vocabulary): learn to read French aloud, introduce yourself and handle numbers, dates and time.')
  md.push('2. **Medium** (present-tense verbs, negation, questions, adjectives, prepositions): build and describe full sentences about people, places and everyday life.')
  md.push('3. **Hard** (pronominal verbs, imperative, past and future tenses, object pronouns): talk about routines, the past and the future, and avoid repetition with pronouns. This bridges A1 to A2.')
  md.push('')
  md.push('Tip: revisit **Être & Avoir** and **Les articles** whenever a later lesson feels hard. Most A1 mistakes come from those two lessons.')
  md.push('')
  md.push('## Quizzes & DELF A1 practice')
  md.push('')
  md.push('Every lesson ends with a quiz in the **DELF A1** format: listening (_compréhension de l’oral_), reading (_compréhension des écrits_), grammar & vocabulary, sometimes a form to fill in (_production écrite_), and a speaking or writing task with a model answer (_production orale / écrite_). ' +
    'Score at least **50%** (the DELF pass mark) to unlock **Mark as complete**.')
  md.push('')
  md.push('When you have finished a level, take the **Examen blanc** (mock exam) on the website. It mixes questions from all lessons, or only from the lessons you have completed, into the DELF papers, each scored out of 25.')
  md.push('')
  for (const level of course) {
    md.push(`## ${icons[level.id]} ${level.title}: ${level.subtitle}`)
    md.push('')
    for (const mod of level.modules) {
      md.push(`### ${mod.title}`)
      md.push('')
      md.push('| # | Lesson | What you learn | Source files |')
      md.push('|---|---|---|---|')
      for (const l of mod.lessons) {
        const files = l.sources.map((s) => (s === 'Class slides' ? '_class slides_' : '`' + s.replace(/\|/g, '\\|') + '`')).join('<br>')
        md.push(`| ${l.number} | ${l.title} | ${l.summary} | ${files} |`)
      }
      md.push('')
    }
  }
  md.push('## Slide decks')
  md.push('')
  md.push('The PowerPoint decks are mostly images. Their text has been folded into the lessons marked _class slides_ above.')
  md.push('')
  md.push('| File | Used in |')
  md.push('|---|---|')
  for (const d of slideDecks) md.push(`| \`${d.file}\` | ${d.usedIn} |`)
  md.push('')
  md.push('## Files not published')
  md.push('')
  md.push('| File | Reason |')
  md.push('|---|---|')
  for (const e of excluded) md.push(`| \`${e.file}\` | ${e.reason} |`)
  for (const f of excludedImages) md.push(`| Image inside \`${f}\` | Third-party watermarked image (copyright); the text is published |`)
  md.push('')
  md.push('## Updating the course')
  md.push('')
  md.push('1. Add or edit Word documents in `French_A1`.')
  md.push('2. Add the lesson to `scripts/roadmap.mjs` in the right level and module.')
  md.push('3. Write its quiz in `src/quizzes/<lesson-id>.json` (format: `src/quizzes/README.md`) and check it with `npm run check:quizzes`.')
  md.push('4. Run `npm run content`. It warns about any file in `French_A1` that is not in the roadmap.')
  md.push('5. Commit and push. GitHub Actions publishes the site.')
  md.push('')
  return md.join('\n')
}
