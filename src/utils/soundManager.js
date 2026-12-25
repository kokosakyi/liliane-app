// Sound Effects (Web Audio API), Pre-recorded Gemini TTS Clips, & Speech Synthesis Fallback

let audioCtx = null
let activeVoiceAudio = null
let playbackToken = 0
const missingClipCache = new Set()

function getAudioContext() {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext
    if (AudioContextClass) {
      audioCtx = new AudioContextClass()
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

/**
 * Play subtle synthesized sound effects using Web Audio API
 * @param {'tap' | 'correct' | 'wrong' | 'star' | 'fanfare' | 'portal'} type
 * @param {boolean} enabled
 */
export function playSfx(type, enabled = true) {
  if (!enabled) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const now = ctx.currentTime

    if (type === 'tap') {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(520, now)
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.06)
      gain.gain.setValueAtTime(0.08, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.07)
    } else if (type === 'correct') {
      const notes = [523.25, 659.25, 783.99] // C5, E5, G5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, now + i * 0.08)
        gain.gain.setValueAtTime(0.12, now + i * 0.08)
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.22)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now + i * 0.08)
        osc.stop(now + i * 0.08 + 0.24)
      })
    } else if (type === 'wrong') {
      const notes = [330, 277.18] // E4 -> C#4 gentle nudge
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.setValueAtTime(freq, now + i * 0.12)
        gain.gain.setValueAtTime(0.09, now + i * 0.12)
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.18)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now + i * 0.12)
        osc.stop(now + i * 0.12 + 0.2)
      })
    } else if (type === 'star' || type === 'fanfare') {
      const notes = [523.25, 659.25, 783.99, 1046.5] // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(freq, now + i * 0.1)
        gain.gain.setValueAtTime(0.14, now + i * 0.1)
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.35)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start(now + i * 0.1)
        osc.stop(now + i * 0.1 + 0.36)
      })
    } else if (type === 'portal') {
      const notes = [392.0, 493.88, 587.33, 783.99, 987.77] // G4, B4, D5, G5, B5
      notes.forEach((freq, i) => {
        const start = now + i * 0.065
        const oscMain = ctx.createOscillator()
        const oscHarm = ctx.createOscillator()
        const gainMain = ctx.createGain()
        const gainHarm = ctx.createGain()

        oscMain.type = 'sine'
        oscMain.frequency.setValueAtTime(freq, start)
        gainMain.gain.setValueAtTime(0.11, start)
        gainMain.gain.exponentialRampToValueAtTime(0.001, start + 0.38)

        oscHarm.type = 'triangle'
        oscHarm.frequency.setValueAtTime(freq * 2, start)
        gainHarm.gain.setValueAtTime(0.035, start)
        gainHarm.gain.exponentialRampToValueAtTime(0.001, start + 0.28)

        oscMain.connect(gainMain)
        gainMain.connect(ctx.destination)
        oscHarm.connect(gainHarm)
        gainHarm.connect(ctx.destination)

        oscMain.start(start)
        oscMain.stop(start + 0.4)
        oscHarm.start(start)
        oscHarm.stop(start + 0.3)
      })
    }
  } catch {
    // Ignore audio context errors on restricted devices
  }
}

function pickVoiceForLang(lang = 'en-US') {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null
  const voices = window.speechSynthesis.getVoices() || []
  if (voices.length === 0) return null
  const lower = (v) => (v.name || '').toLowerCase()
  const lowerLang = String(lang || 'en-US').toLowerCase()
  const prefix = lowerLang.split('-')[0]

  if (prefix === 'en') {
    const friendlyNames = ['samantha', 'karen', 'google us english', 'microsoft zira', 'microsoft aria']
    return (
      voices.find((v) => friendlyNames.some((n) => lower(v).includes(n))) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en')) ||
      voices[0]
    )
  }

  return (
    voices.find((v) => v.lang && v.lang.toLowerCase() === lowerLang) ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix)) ||
    voices[0]
  )
}

/**
 * Play a musical tone using the shared Web Audio API context.
 */
export function playMusicalNote(
  freq,
  { duration = 0.45, type = 'triangle', volume = 0.16 } = {},
  enabled = true,
) {
  if (!enabled || !freq) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const overtone = ctx.createOscillator()
    const gain = ctx.createGain()
    const overtoneGain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, now)
    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration)

    overtone.type = 'sine'
    overtone.frequency.setValueAtTime(freq * 2, now)
    overtoneGain.gain.setValueAtTime(0.001, now)
    overtoneGain.gain.linearRampToValueAtTime(volume * 0.18, now + 0.012)
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.12, duration * 0.55))

    osc.connect(gain)
    gain.connect(ctx.destination)
    overtone.connect(overtoneGain)
    overtoneGain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + duration + 0.04)
    overtone.start(now)
    overtone.stop(now + duration + 0.04)
  } catch {
    // Ignore audio context errors on restricted devices
  }
}

/**
 * Play simple synthesized percussion sounds for Rhythm Echo and Syllable Clapper.
 * @param {'drum' | 'clap' | 'woodblock' | 'cymbal'} kind
 * @param {boolean} enabled
 */
export function playPercussion(kind = 'drum', enabled = true) {
  if (!enabled) return
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    if (kind === 'drum') {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(165, now)
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.18)
      gain.gain.setValueAtTime(0.28, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.25)
    } else if (kind === 'woodblock') {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(840, now)
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.07)
      gain.gain.setValueAtTime(0.2, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 0.095)
    } else if (kind === 'clap' || kind === 'cymbal') {
      const dur = kind === 'clap' ? 0.14 : 0.34
      const bufferSize = Math.floor(ctx.sampleRate * dur)
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1
      }
      const noise = ctx.createBufferSource()
      noise.buffer = buffer
      const filter = ctx.createBiquadFilter()
      filter.type = kind === 'clap' ? 'bandpass' : 'highpass'
      filter.frequency.setValueAtTime(kind === 'clap' ? 1400 : 4800, now)
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(kind === 'clap' ? 0.22 : 0.14, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur)
      noise.connect(filter)
      filter.connect(gain)
      gain.connect(ctx.destination)
      noise.start(now)
      noise.stop(now + dur + 0.02)
    }
  } catch {
    // Ignore audio context errors on restricted devices
  }
}

/**
 * Stop any active pre-recorded voice clip or browser speech synthesis.
 */
export function stopVoice() {
  playbackToken += 1
  if (activeVoiceAudio) {
    try {
      activeVoiceAudio.pause()
      activeVoiceAudio.currentTime = 0
    } catch {}
    activeVoiceAudio = null
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel()
    } catch {}
  }
}

/**
 * Tap-to-Read speech synthesis helper.
 */
export function speakText(text, { rate = 0.85, pitch = 1.08, lang = 'en-US', onEnd } = {}) {
  if (!text || typeof window === 'undefined') return
  stopVoice()
  const myToken = playbackToken
  if (!window.speechSynthesis) {
    if (onEnd) {
      window.setTimeout(() => {
        if (playbackToken === myToken) onEnd()
      }, 0)
    }
    return
  }

  try {
    window.speechSynthesis.resume()
  } catch {}

  const isEnglish = String(lang).toLowerCase().startsWith('en')
  const cleanText = isEnglish
    ? String(text)
        .replace(/\+/g, ' plus ')
        .replace(/−/g, ' minus ')
        .replace(/\s-\s/g, ' minus ')
        .replace(/×/g, ' times ')
        .replace(/=/g, ' equals ')
        .replace(/\?/g, ' what number ')
        .replace(/>/g, ' is greater than ')
        .replace(/</g, ' is less than ')
        .replace(/_+/g, ' blank ')
    : String(text)

  const utterance = new SpeechSynthesisUtterance(cleanText)
  utterance.rate = rate
  utterance.pitch = pitch
  utterance.volume = 1
  utterance.lang = lang
  const voice = pickVoiceForLang(lang)
  if (voice) utterance.voice = voice
  utterance.onend = () => {
    if (playbackToken === myToken) onEnd?.()
  }
  utterance.onerror = () => {
    if (playbackToken === myToken) onEnd?.()
  }
  window.speechSynthesis.speak(utterance)
}

/**
 * Play a pre-recorded Gemini TTS audio clip from `${basePath}/<clipId>.wav`,
 * falling back seamlessly to `speakText(fallbackText)` if the clip isn't generated yet.
 */
export function playVoiceClip(clipId, fallbackText, speechOptions = {}) {
  if (typeof window === 'undefined') return
  stopVoice()
  const myToken = playbackToken

  const { basePath = '/assets/chess/audio', onEnd, onBlocked, ...ttsOptions } = speechOptions
  const cacheKey = `${basePath}/${clipId}`

  if (!clipId || missingClipCache.has(cacheKey)) {
    if (fallbackText) {
      speakText(fallbackText, { ...ttsOptions, onEnd })
    } else if (onEnd) {
      window.setTimeout(() => {
        if (playbackToken === myToken) onEnd()
      }, 0)
    }
    return
  }

  const audio = new Audio(`${basePath}/${clipId}.wav`)
  activeVoiceAudio = audio

  const handleLoadError = () => {
    // Ignore errors from audio elements that were already stopped or superseded
    if (activeVoiceAudio !== audio || playbackToken !== myToken) return
    missingClipCache.add(cacheKey)
    activeVoiceAudio = null
    if (fallbackText) {
      speakText(fallbackText, { ...ttsOptions, onEnd })
    } else {
      onEnd?.()
    }
  }

  audio.addEventListener('error', handleLoadError, { once: true })
  audio.addEventListener(
    'ended',
    () => {
      if (activeVoiceAudio === audio) activeVoiceAudio = null
      if (playbackToken === myToken) onEnd?.()
    },
    { once: true },
  )

  const playPromise = audio.play()
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch((err) => {
      // Interrupted by stopVoice() or React StrictMode double-mount — do NOT blacklist!
      if (activeVoiceAudio !== audio || err?.name === 'AbortError') return
      // Browser autoplay restriction before user gesture — do NOT blacklist!
      if (err?.name === 'NotAllowedError') {
        activeVoiceAudio = null
        if (playbackToken === myToken) onBlocked?.()
        return
      }
      // Genuine unsupported/missing source error
      handleLoadError()
    })
  }
}

export function spellOutWord(word) {
  if (!word) return
  speakText(word.toUpperCase().split('').join(', '), { rate: 0.72 })
}
