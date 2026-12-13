// Tiny synthesized sounds: no audio files, just a few warm bell notes.
// The audio context can only start after a user gesture, so the timer primes
// it when you press Start and the chime is played later from that context.

let context = null

export function primeAudio() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  try {
    if (!context) context = new AudioCtx()
    if (context.state === 'suspended') context.resume().catch(() => {})
    return context
  } catch {
    return null
  }
}

export const TONES = [
  { id: 'chime', label: 'Warm chime' },
  { id: 'bell', label: 'Soft bell' },
  { id: 'beep', label: 'Little beeps' },
]

// at = seconds after the phrase starts, freq = Hz, length = seconds
const NOTES = {
  chime: [
    { at: 0, freq: 523.25, length: 1.1 },
    { at: 0.22, freq: 659.25, length: 1.1 },
    { at: 0.44, freq: 783.99, length: 1.1 },
    { at: 0.66, freq: 1046.5, length: 1.6 },
    { at: 1.5, freq: 783.99, length: 1.2 },
    { at: 1.72, freq: 1046.5, length: 2 },
  ],
  bell: [
    { at: 0, freq: 880, length: 1.8, gain: 0.8 },
    { at: 0, freq: 1318.5, length: 1.4, gain: 0.35 },
    { at: 0.04, freq: 440, length: 2, gain: 0.3 },
  ],
  beep: [
    { at: 0, freq: 783.99, length: 0.18 },
    { at: 0.3, freq: 783.99, length: 0.18 },
    { at: 0.6, freq: 1046.5, length: 0.32 },
  ],
}

const CUSTOM_KEY = 'agenda-focus-sound-custom'
let customAudio = null

export function loadCustomSound() {
  try {
    return localStorage.getItem(CUSTOM_KEY) || ''
  } catch {
    return ''
  }
}

export function saveCustomSound(dataUrl) {
  try {
    localStorage.setItem(CUSTOM_KEY, dataUrl)
    return true
  } catch {
    return false
  }
}

export function clearCustomSound() {
  try {
    localStorage.removeItem(CUSTOM_KEY)
  } catch {
    // ignore
  }
  if (customAudio) {
    customAudio.pause()
    customAudio = null
  }
}

function playCustom() {
  const src = loadCustomSound()
  if (!src) return false
  if (customAudio) customAudio.pause()
  customAudio = new Audio(src)
  customAudio.volume = 0.9
  customAudio.play().catch(() => {})
  return true
}

export function playTone(kind = 'chime') {
  if (kind === 'custom') return playCustom()
  const ctx = primeAudio()
  if (!ctx) return false
  const notes = NOTES[kind] ?? NOTES.chime
  const phrase = notes.reduce((end, note) => Math.max(end, note.at + note.length), 0)

  const master = ctx.createGain()
  master.gain.value = 0.16
  master.connect(ctx.destination)

  // Play the phrase twice with a breath between, like a gentle alarm.
  for (let round = 0; round < 2; round += 1) {
    const offset = round * (phrase + 0.55)
    notes.forEach((note) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = note.freq
      const startAt = ctx.currentTime + offset + note.at
      const level = note.gain ?? 1
      gain.gain.setValueAtTime(0.0001, startAt)
      gain.gain.linearRampToValueAtTime(level, startAt + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + note.length)
      osc.connect(gain)
      gain.connect(master)
      osc.start(startAt)
      osc.stop(startAt + note.length + 0.05)
    })
  }
  return true
}

const SOUND_KEY = 'agenda-focus-sound'

export function loadSoundPrefs() {
  try {
    const raw = localStorage.getItem(SOUND_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    const known = TONES.some((tone) => tone.id === parsed?.tone)
    const custom = parsed?.tone === 'custom' && Boolean(loadCustomSound())
    return {
      enabled: parsed?.enabled !== false,
      tone: known ? parsed.tone : custom ? 'custom' : 'chime',
    }
  } catch {
    return { enabled: true, tone: 'chime' }
  }
}

export function saveSoundPrefs(prefs) {
  try {
    localStorage.setItem(SOUND_KEY, JSON.stringify(prefs))
  } catch {
    // keep working in memory if storage is unavailable
  }
}

export function ringForTimer() {
  const prefs = loadSoundPrefs()
  if (!prefs.enabled) return false
  return playTone(prefs.tone)
}
