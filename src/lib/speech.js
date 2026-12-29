import { useEffect, useState } from 'react'

const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

function frenchVoices() {
  if (!supported) return []
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('fr'))
  // Prefer France French, then other French variants.
  return voices.sort((a, b) => Number(b.lang === 'fr-FR') - Number(a.lang === 'fr-FR'))
}

// Voices load asynchronously in most browsers.
export function useFrenchVoices() {
  const [voices, setVoices] = useState(frenchVoices)
  useEffect(() => {
    if (!supported) return
    const update = () => setVoices(frenchVoices())
    window.speechSynthesis.addEventListener('voiceschanged', update)
    update()
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update)
  }, [])
  return { supported, voices }
}

export function stopSpeaking() {
  if (supported) window.speechSynthesis.cancel()
}

// Speaks a list of { speaker, text } lines; speaker B gets a second voice (or a higher pitch).
export function speak(lines, voices, { rate = 0.85 } = {}) {
  if (!supported) return Promise.resolve()
  stopSpeaking()
  const [voiceA, voiceB = voiceA] = voices
  return new Promise((resolve) => {
    lines.forEach((line, i) => {
      const u = new SpeechSynthesisUtterance(line.text)
      u.lang = 'fr-FR'
      u.rate = rate
      const isB = line.speaker === 'B'
      const voice = isB ? voiceB : voiceA
      if (voice) u.voice = voice
      if (isB && voiceB === voiceA) u.pitch = 1.3
      if (i === lines.length - 1) {
        u.onend = resolve
        u.onerror = resolve
      }
      window.speechSynthesis.speak(u)
    })
  })
}

export const audioLines = (audio) => (typeof audio === 'string' ? [{ speaker: 'A', text: audio }] : audio)
