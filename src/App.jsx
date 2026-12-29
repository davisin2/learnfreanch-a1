import { useState } from 'react'
import './App.css'

const words = [
  { fr: 'Bonjour', en: 'Hello / Good morning' },
  { fr: 'Merci', en: 'Thank you' },
  { fr: "S'il vous plaît", en: 'Please' },
  { fr: 'Au revoir', en: 'Goodbye' },
  { fr: 'Je m’appelle…', en: 'My name is…' },
  { fr: 'Comment ça va ?', en: 'How are you?' },
  { fr: 'Oui / Non', en: 'Yes / No' },
  { fr: 'Excusez-moi', en: 'Excuse me' },
]

function App() {
  const [index, setIndex] = useState(0)
  const [showAnswer, setShowAnswer] = useState(false)
  const word = words[index]

  const goTo = (next) => {
    setIndex((next + words.length) % words.length)
    setShowAnswer(false)
  }

  return (
    <main className="app">
      <h1>Learn French A1 🇫🇷</h1>
      <p className="subtitle">Tap the card to reveal the meaning</p>

      <button className="card" onClick={() => setShowAnswer((s) => !s)}>
        <span className="french">{word.fr}</span>
        {showAnswer && <span className="english">{word.en}</span>}
      </button>

      <div className="controls">
        <button onClick={() => goTo(index - 1)}>← Précédent</button>
        <span>
          {index + 1} / {words.length}
        </span>
        <button onClick={() => goTo(index + 1)}>Suivant →</button>
      </div>
    </main>
  )
}

export default App
