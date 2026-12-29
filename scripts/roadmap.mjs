// Single source of truth for the course order.
// Used by build-content.mjs to generate the website content and ROADMAP.md.
//
// Each lesson lists its `sources`, rendered in order:
//   { doc: '<file>.docx' }   a Word document from the French_A1 folder
//   { slides: '<key>' }      text taken from the PowerPoint decks (see slide-notes.mjs)

export const levels = [
  {
    id: 'easy',
    title: 'Easy',
    subtitle: 'Débutant: sounds, greetings, numbers & first words',
    modules: [
      {
        title: 'Sounds & spelling',
        lessons: [
          {
            id: 'alphabet',
            title: "L'alphabet (The French alphabet)",
            summary: 'Letter names and the tricky letters R, U, J, G, Q, W, Y.',
            sources: [{ slides: 'alphabet' }],
          },
          {
            id: 'accents',
            title: 'Les accents (French accents)',
            summary: 'é, è, ê, ç, ë/ï/ü and how an accent can change the meaning of a word.',
            sources: [{ doc: 'Les accents en français.docx' }, { slides: 'accents' }],
          },
          {
            id: 'vowel-combinations',
            title: 'Vowel combinations',
            summary: 'How ai, ei, au, eau, ou, oi… are pronounced.',
            sources: [{ doc: 'vowel combination.docx' }],
          },
          {
            id: 'sounds-e',
            title: 'Les sons [e] et [ɛ]',
            summary: 'Closed "é" vs open "è" sounds.',
            sources: [{ doc: 'les sons du francais.docx' }],
          },
        ],
      },
      {
        title: 'Hello & introductions',
        lessons: [
          {
            id: 'greetings',
            title: 'Les salutations (Greetings & politeness)',
            summary: 'Saying hello, goodbye, please and thank you, formal vs informal.',
            sources: [
              { doc: 'Les salutations et expressions de politesse.docx' },
              { doc: 'Salutations et Congé.docx' },
              { slides: 'greetings' },
            ],
          },
          {
            id: 'subject-pronouns-etre-avoir',
            title: 'Pronoms sujets + Être & Avoir',
            summary: 'je, tu, il… and the two most important verbs: to be and to have.',
            sources: [{ slides: 'pronouns-etre-avoir' }],
          },
          {
            id: 'introduce-yourself',
            title: 'Se présenter (Introducing yourself)',
            summary: 'Name, age, nationality, job, address and phone number.',
            sources: [{ slides: 'introduce' }, { doc: 'Quel est votre nom  → Mon nom est Dupont.docx' }],
          },
        ],
      },
      {
        title: 'Numbers, dates & time',
        lessons: [
          {
            id: 'numbers',
            title: 'Les nombres (Numbers 1–100 and beyond)',
            summary: 'Counting to 100, big numbers and saying years.',
            sources: [{ doc: 'French Numbers 1–100.docx' }, { slides: 'numbers' }],
          },
          {
            id: 'days-months',
            title: 'Les jours et les mois (Days & months)',
            summary: 'Days of the week, months of the year and practice.',
            sources: [{ doc: ', Numbers, Days & Months practice.docx' }, { slides: 'months' }],
          },
          {
            id: 'telling-time',
            title: "L'heure (Telling time)",
            summary: "Quelle heure est-il ? o'clock, quarter past, half past…",
            sources: [{ doc: "French Lesson Telling Time (L'heure).docx" }],
          },
        ],
      },
      {
        title: 'Nouns & articles',
        lessons: [
          {
            id: 'articles',
            title: 'Les articles (le, un, du…)',
            summary: 'Definite, indefinite and partitive articles.',
            sources: [{ slides: 'articles' }],
          },
          {
            id: 'plurals',
            title: 'Le pluriel (Plurals)',
            summary: 'Regular -s plurals and irregular -aux, -eaux, -x forms.',
            sources: [{ doc: 'plurals (-s).docx' }],
          },
        ],
      },
      {
        title: 'Everyday vocabulary',
        lessons: [
          {
            id: 'daily-vocabulary',
            title: 'Daily-use vocabulary',
            summary: 'Fruits, vegetables, household, kitchen & bathroom items, daily sentences.',
            sources: [{ doc: 'French Vocabulary – Daily Use.docx' }],
          },
          {
            id: 'food',
            title: 'Les aliments (Food)',
            summary: 'Fruits, vegetables, dairy, grains, Indian dishes, drinks, desserts and meals.',
            sources: [{ doc: 'les aliments food vocab.docx' }],
          },
          {
            id: 'weather',
            title: 'La météo (Weather)',
            summary: 'Il fait beau, il pleut, il y a du soleil…',
            sources: [{ doc: 'weather-related vocabulary.docx' }],
          },
          {
            id: 'professions',
            title: 'Les professions (Jobs)',
            summary: 'Masculine and feminine forms of professions.',
            sources: [{ doc: 'Professions en français.docx' }],
          },
          {
            id: 'countries-nationalities',
            title: 'Pays, nationalités et langues',
            summary: 'Countries, nationalities (m/f) and languages.',
            sources: [{ doc: 'Les Pays, les Nationalités.docx' }],
          },
        ],
      },
    ],
  },
  {
    id: 'medium',
    title: 'Medium',
    subtitle: 'Intermédiaire: present-tense verbs, describing, places & quantities',
    modules: [
      {
        title: 'Verbs in the present',
        lessons: [
          {
            id: 'verb-groups',
            title: 'Les 3 groupes de verbes',
            summary: '-ER, -IR and irregular verbs in the present tense.',
            sources: [{ doc: '1st, 2nd and 3rd Groups 🇫🇷.docx' }],
          },
          {
            id: 'negation',
            title: 'La négation (Negative sentences)',
            summary: 'ne … pas with être, avoir (pas de) and regular verbs.',
            sources: [{ doc: 'La négation (Negative Sentences).docx' }],
          },
          {
            id: 'questions',
            title: 'Poser des questions (Questions)',
            summary: 'Intonation, est-ce que, inversion and question words.',
            sources: [{ doc: 'interrogative sentence.docx' }],
          },
          {
            id: 'faire',
            title: 'Le verbe faire + du / de la',
            summary: 'Talking about sports and leisure activities.',
            sources: [{ doc: 'Le verbe faire.docx' }],
          },
          {
            id: 'vouloir-devoir-pouvoir',
            title: 'Vouloir, devoir, pouvoir',
            summary: 'Expressing wish, obligation and possibility.',
            sources: [{ doc: 'voulvoir devoir pouvoir verb in present.docx' }],
          },
          {
            id: 'frequency-adverbs',
            title: 'Les adverbes de fréquence',
            summary: 'toujours, souvent, parfois, rarement, jamais.',
            sources: [{ doc: 'Timeline Adverbs (Les adverbes de fréquence).docx' }],
          },
        ],
      },
      {
        title: 'Describing people & things',
        lessons: [
          {
            id: 'qualitative-adjectives',
            title: 'Adjectifs qualificatifs: position & feminine',
            summary: 'BAGS adjectives before the noun, feminine forms.',
            sources: [{ doc: 'Adjectives Qualitative – Position and Feminine Forms (A1).docx' }],
          },
          {
            id: 'descriptive-adjectives',
            title: 'Adjectifs: apparence et caractère',
            summary: 'Physical appearance and personality adjectives.',
            sources: [{ doc: 'French descriptive adjectives (adjectifs qualificatifs.docx' }],
          },
          {
            id: 'physical-description',
            title: 'La description physique',
            summary: 'Hair, eyes, height: describing what someone looks like.',
            sources: [{ doc: 'la description physique.docx' }],
          },
          {
            id: 'possessive-adjectives',
            title: 'Les adjectifs possessifs',
            summary: 'mon, ma, mes, ton, ta, tes…',
            sources: [{ doc: 'possessive adjective.docx' }],
          },
          {
            id: 'demonstrative-adjectives',
            title: 'Les adjectifs démonstratifs',
            summary: 'ce, cet, cette, ces.',
            sources: [{ doc: 'Adjectifs démonstratifs.docx' }],
          },
          {
            id: 'comparative',
            title: 'Le comparatif',
            summary: 'plus … que, moins … que, aussi … que.',
            sources: [{ doc: 'Le Comparatif (Comparison) –.docx' }],
          },
        ],
      },
      {
        title: 'Places, prepositions & quantities',
        lessons: [
          {
            id: 'contracted-articles',
            title: 'Les articles contractés',
            summary: 'au, à la, aux, du, de la, des: practice exercises.',
            sources: [{ doc: 'Les articles contractés (A1.docx' }],
          },
          {
            id: 'prepositions-of-place',
            title: 'Les prépositions de lieu',
            summary: 'dans, sur, sous, devant, derrière, près de…',
            sources: [{ doc: 'Les prépositions de lieu (Prepositions of Place).docx' }],
          },
          {
            id: 'cities-countries',
            title: 'Villes et pays: à, au, en, aux',
            summary: 'Which preposition to use with cities and countries.',
            sources: [{ doc: 'Les prépositions de lieu  à.docx' }, { doc: 'Lesson Les pays avec le.docx' }],
          },
          {
            id: 'aller-venir-countries',
            title: 'Les pays avec ALLER et VENIR',
            summary: 'Going to / coming from a country.',
            sources: [{ doc: 'Les pays avec ALLER et VENIR.docx' }],
          },
          {
            id: 'verbs-with-prepositions',
            title: 'Verbes + à, de, en, dans',
            summary: 'Which prepositions follow common verbs.',
            sources: [{ doc: 'Les prépositions À.docx' }],
          },
          {
            id: 'quantities',
            title: 'Les quantités',
            summary: 'un kilo de, une bouteille de, un paquet de… for shopping.',
            sources: [{ doc: 'Les quantités (Quantities in French).docx' }],
          },
          {
            id: 'avoir-mal',
            title: 'Avoir mal à + les parties du corps',
            summary: 'Body parts and talking about pain.',
            sources: [{ doc: 'Avoir mal à + les parties du corps.docx' }],
          },
        ],
      },
    ],
  },
  {
    id: 'hard',
    title: 'Hard',
    subtitle: 'Avancé A1 → A2: routines, past & future, object pronouns',
    modules: [
      {
        title: 'Routines & commands',
        lessons: [
          {
            id: 'pronominal-verbs',
            title: 'Les verbes pronominaux',
            summary: 'se laver, se lever, se coucher: daily routine verbs.',
            sources: [{ doc: 'Pronominal verbs.docx' }],
          },
          {
            id: 'imperative',
            title: "L'impératif présent",
            summary: 'Giving instructions, orders, advice and invitations.',
            sources: [
              { doc: "Lesson L'impératif présent (The Present Imperative).docx" },
              { doc: "L'impératif présent (The Present Imperative).docx" },
            ],
          },
        ],
      },
      {
        title: 'Past & future',
        lessons: [
          {
            id: 'recent-past-near-future',
            title: 'Passé récent & futur proche',
            summary: 'venir de + infinitif, aller + infinitif.',
            sources: [{ doc: 'Le Passé Récent et Le Futur Proche.docx' }],
          },
          {
            id: 'passe-compose',
            title: 'Le passé composé',
            summary: 'avoir / être + past participle, agreement, negatives.',
            sources: [{ doc: 'Le Passé Composé.docx' }, { doc: 'passé composé a1 a2.docx' }],
          },
          {
            id: 'futur-simple',
            title: 'Le futur simple',
            summary: 'Future plans, predictions and promises.',
            sources: [{ doc: 'le future simple.docx' }],
          },
        ],
      },
      {
        title: 'Pronouns',
        lessons: [
          {
            id: 'stressed-pronouns',
            title: 'Les pronoms toniques',
            summary: 'moi, toi, lui, elle… after prepositions and for emphasis.',
            sources: [{ doc: 'les pronoms toniques.docx' }],
          },
          {
            id: 'cod-coi',
            title: 'Les pronoms COD et COI',
            summary: 'le, la, les / lui, leur: replacing objects.',
            sources: [{ doc: 'Les pronoms COD et COI.docx' }],
          },
          {
            id: 'y-en',
            title: 'Les pronoms Y et EN',
            summary: 'Replacing places, à + thing and de + thing.',
            sources: [{ doc: '( place Y).docx' }, { doc: 'le pronom y et en.docx' }],
          },
        ],
      },
    ],
  },
]

// PowerPoint decks: their text is folded into lessons via { slides: key } sources.
export const slideDecks = [
  { file: '1. French_A1_01.pptx', usedIn: 'alphabet, accents, greetings, pronouns + être/avoir, introductions, numbers, months, articles' },
  { file: '0. French_A1_DEMO.pptx', usedIn: 'Same slides as French_A1_01 (alphabet, greetings, numbers, introductions) plus trainer intro' },
  { file: '00. Practice Book.pptx', usedIn: 'Greetings (Merci beaucoup, C’est trop, S’il vous plaît)' },
]

// Files in French_A1 that are intentionally not published.
export const excluded = [
  { file: 'Document.docx', reason: 'Empty document' },
  { file: 'Document1.docx', reason: 'Empty document' },
  { file: 'Document2.docx', reason: 'Empty document' },
  { file: 'Les Pays.docx', reason: 'Empty document (content is in "Les Pays, les Nationalités")' },
  { file: 'Les prépositions « À.docx', reason: 'Title only; the full lesson is "Les prépositions À"' },
  { file: 'Les pronoms COD et COI Copy.docx', reason: 'Near-identical copy of "Les pronoms COD et COI"' },
  { file: 'plurals in french.docx', reason: 'Identical to "plurals (-s)"' },
  { file: 'cours de francais.docx', reason: 'Personal class photos only (kept private)' },
  { file: 'Presentation.pptx', reason: 'Blank slides' },
]

// Docs whose embedded images must not be published (third-party watermark).
export const excludedImages = ['passé composé a1 a2.docx']
