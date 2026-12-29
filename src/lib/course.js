import course from '../content/course.json'

export const levels = course

export const lessons = levels.flatMap((level) =>
  level.modules.flatMap((module) => module.lessons.map((lesson) => ({ ...lesson, level, module }))),
)

const byId = new Map(lessons.map((lesson, index) => [lesson.id, { lesson, index }]))

export function getLesson(id) {
  const entry = byId.get(id)
  if (!entry) return null
  return {
    lesson: entry.lesson,
    prev: lessons[entry.index - 1] ?? null,
    next: lessons[entry.index + 1] ?? null,
  }
}

const loaders = import.meta.glob('../content/lessons/*.html', { query: '?raw', import: 'default' })

export function loadLessonHtml(id) {
  return loaders[`../content/lessons/${id}.html`]()
}

export const levelLessons = (level) => level.modules.flatMap((m) => m.lessons)
