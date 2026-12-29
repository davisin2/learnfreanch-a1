# Quiz format

One JSON file per lesson: `src/quizzes/<lesson-id>.json` (the id matches `scripts/roadmap.mjs`).
Check every quiz with `npm run check:quizzes` (or `node scripts/validate-quizzes.mjs <id> [<id>…]`).

The quizzes follow the **DELF A1** format. Questions are tagged with the exam section they practise:

| `section` | DELF section | Auto-graded |
|---|---|---|
| `oral` | Compréhension de l'oral (listening) | yes |
| `ecrits` | Compréhension des écrits (reading) | yes |
| `langue` | Grammar & vocabulary (supports every section) | yes |
| `production-ecrite` | Production écrite (writing) | `form` yes, `practice` no |
| `production-orale` | Production orale (speaking) | no (`practice` only) |

## File shape

```json
{
  "lesson": "avoir-mal",
  "questions": [ /* 8–12 points of questions, see below */ ]
}
```

Every question has `type`, `section`, and `instruction` (French exam-style instruction, e.g.
"Choisissez la bonne réponse."). Optional `hint` is an English translation of the instruction.
Every gradable item has an `explanation` (short, English or simple French) shown after checking.

## Question types

### `mcq`: multiple choice (1 point)
```json
{ "type": "mcq", "section": "langue", "instruction": "Choisissez la bonne réponse.", "hint": "Choose the correct answer.",
  "prompt": "J'ai mal ___ tête.", "options": ["au", "à la", "aux"], "answer": "à la",
  "explanation": "« tête » est féminin → à la." }
```
`answer` must be exactly one of `options` (options are shuffled on screen). 3–4 options.

### `truefalse`: Vrai / Faux / On ne sait pas (1 point)
```json
{ "type": "truefalse", "section": "ecrits", "instruction": "Vrai, faux ou on ne sait pas ?",
  "statement": "Marie a mal au dos.", "answer": "faux", "explanation": "Elle a mal à la tête." }
```
`answer` is `"vrai"`, `"faux"` or `"nsp"` (on ne sait pas). Only use `nsp` together with a document.

### `fill`: dropdowns in a sentence (1 point per blank)
```json
{ "type": "fill", "section": "langue", "instruction": "Complétez avec au, à la, à l', aux.",
  "text": "J'ai mal ___ tête et ___ pieds.",
  "blanks": [ { "options": ["au", "à la", "aux"], "answer": "à la" },
              { "options": ["au", "à la", "aux"], "answer": "aux" } ],
  "explanation": "tête (f) → à la ; pieds (pl) → aux." }
```
The number of `___` in `text` must equal the number of `blanks`. Options keep their order.

### `match`: match pairs (1 point per pair)
```json
{ "type": "match", "section": "langue", "instruction": "Associez.",
  "pairs": [ { "left": "la tête", "right": "head" }, { "left": "le dos", "right": "back" } ],
  "explanation": "…" }
```
3–6 pairs. Every `right` value must be unique.

### `order`: put words in order (1 point)
```json
{ "type": "order", "section": "langue", "instruction": "Remettez les mots dans l'ordre.",
  "words": ["Je", "ne", "parle", "pas", "anglais."], "explanation": "ne + verbe + pas" }
```
`words` is the correct order; they are shuffled on screen. 3–8 words, all different.

### `reading`: a document + questions (1 point per sub-question)
```json
{ "type": "reading", "section": "ecrits", "instruction": "Lisez le message et répondez aux questions.",
  "document": { "kind": "sms", "from": "Julie", "body": "Salut Paul ! J'ai mal à la tête, je ne viens pas ce soir. Bisous" },
  "questions": [ { "type": "mcq", "prompt": "…", "options": ["…"], "answer": "…", "explanation": "…" },
                 { "type": "truefalse", "statement": "…", "answer": "nsp", "explanation": "…" } ] }
```
`document.kind`: `sms`, `email`, `note`, `ad`, `sign`, `text`. Optional `title`, `from`, `to`, `subject`.
`body` may contain `\n` line breaks. Sub-questions are `mcq` or `truefalse` (no `section`/`instruction`).

### `listening`: audio + questions (1 point per sub-question)
```json
{ "type": "listening", "section": "oral", "instruction": "Écoutez et répondez aux questions.",
  "audio": [ { "speaker": "A", "text": "Bonjour docteur." }, { "speaker": "B", "text": "Bonjour ! Qu'est-ce qui ne va pas ?" } ],
  "questions": [ { "type": "mcq", "prompt": "…", "options": ["…"], "answer": "…", "explanation": "…" } ] }
```
`audio` is a string (one speaker) or a list of lines with `speaker` `"A"` or `"B"`. It is read by the
browser's French voice, so write natural, short A1 sentences: no emoji, no brackets, no "___".
The transcript is only shown after checking.

### `form`: fill in a form from a document (1 point per field)
```json
{ "type": "form", "section": "production-ecrite", "instruction": "Lisez et complétez la fiche.",
  "document": { "kind": "text", "body": "Je m'appelle Ana Silva. J'ai 28 ans. Je suis brésilienne." },
  "fields": [ { "label": "Nom", "accept": ["Silva"] }, { "label": "Âge", "accept": ["28", "28 ans", "vingt-huit ans"] } ],
  "explanation": "…" }
```
Typed answers are compared ignoring case, extra spaces and final punctuation. Accents matter.
List every acceptable spelling in `accept`. Keep answers short (1–3 words).

### `practice`: writing / speaking practice (not graded)
```json
{ "type": "practice", "section": "production-orale", "instruction": "Dialogue simulé",
  "prompt": "Vous êtes chez le médecin. Expliquez où vous avez mal.",
  "model": "Bonjour docteur. J'ai mal à la gorge et à la tête depuis deux jours.",
  "checklist": ["Je salue", "J'utilise « avoir mal à »", "J'utilise le bon article"] }
```
Shows a model answer and a self-check list. Use DELF A1 task names where they fit: *Entretien dirigé*,
*Échange d'informations*, *Dialogue simulé* (oral) and *Message court* (écrit, 40–50 mots).

## Guidelines

- 8–12 graded points per lesson, plus exactly one `practice` item at the end.
- Mix: at least 3 `langue` points, one `listening` (1–3 sub-questions), one `reading` (2–3 sub-questions).
  Add a `form` where it fits naturally (identity, numbers, dates, addresses, professions…).
- Only test what this lesson (or an earlier one in the roadmap) teaches. Use A1 vocabulary.
- French must be correct: accents, elision (j'ai, l'école), agreement.
- Wrong options should be plausible A1 mistakes, never trick questions; only one option may be correct.
