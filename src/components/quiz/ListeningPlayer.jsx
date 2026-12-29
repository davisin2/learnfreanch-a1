import { useEffect, useState } from 'react'
import { audioLines, speak, stopSpeaking, useFrenchVoices } from '../../lib/speech.js'

export default function ListeningPlayer({ audio, maxPlays, showTranscript }) {
  const { supported, voices } = useFrenchVoices()
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const lines = audioLines(audio)
  const exhausted = maxPlays !== undefined && plays >= maxPlays

  useEffect(() => stopSpeaking, [])

  const play = async () => {
    setPlays((n) => n + 1)
    setPlaying(true)
    await speak(lines, voices)
    setPlaying(false)
  }

  return (
    <div className="player">
      {supported ? (
        <>
          <button type="button" className="button" onClick={play} disabled={playing || exhausted}>
            {playing ? '🔊 Écoute…' : plays ? '↻ Réécouter' : '▶ Écouter'}
          </button>
          {playing && (
            <button
              type="button"
              className="button ghost"
              onClick={() => {
                stopSpeaking()
                setPlaying(false)
              }}
            >
              ■ Stop
            </button>
          )}
          <span className="muted small">
            {maxPlays !== undefined ? `Écoutes : ${plays} / ${maxPlays}` : plays ? `Écouté ${plays}×` : 'Listen as many times as you need.'}
          </span>
          {!voices.length && <span className="muted small">No French voice found on this device; a default voice will be used.</span>}
        </>
      ) : (
        <span className="muted small">Your browser can't play audio. The transcript is shown instead.</span>
      )}
      {(showTranscript || !supported) && (
        <div className="transcript">
          <span className="transcript-label">Transcription</span>
          {lines.map((l, i) => (
            <p key={i}>
              {typeof audio !== 'string' && <strong>{l.speaker} : </strong>}
              {l.text}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
