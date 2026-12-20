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

function clampVolume(value) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 1
}

function playCustom(volume = loadSoundPrefs().volume) {
  const src = loadCustomSound()
  if (!src) return false
  if (customAudio) customAudio.pause()
  customAudio = new Audio(src)
  customAudio.volume = 0.9 * clampVolume(volume)
  customAudio.play().catch(() => {})
  return true
}

function schedulePhrase(ctx, master, notes, rounds) {
  const phrase = notes.reduce(
    (end, note) => Math.max(end, note.at + note.length),
    0
  )
  // Play the phrase twice with a breath between, like a gentle alarm.
  for (let round = 0; round < rounds; round += 1) {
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
}

export function playTone(kind = 'chime') {
  const volume = clampVolume(loadSoundPrefs().volume)
  if (kind === 'custom') return playCustom(volume)
  const ctx = primeAudio()
  if (!ctx) return false
  const master = ctx.createGain()
  master.gain.value = 0.16 * volume
  master.connect(ctx.destination)
  schedulePhrase(ctx, master, NOTES[kind] ?? NOTES.chime, 2)
  return true
}

// An alarm clock keeps ringing until it is stopped or snoozed. Everything
// scheduled for the loop hangs off one gain node (or one audio element), so
// stopping can silence it at once instead of waiting for the phrase to end.
let alarmLoop = null

export function stopAlarm() {
  if (!alarmLoop) return
  const loop = alarmLoop
  alarmLoop = null
  loop.stopped = true
  if (loop.timer) clearTimeout(loop.timer)
  if (loop.master) {
    try {
      loop.master.gain.cancelScheduledValues(0)
      loop.master.gain.setValueAtTime(0, 0)
      loop.master.disconnect()
    } catch {
      // context may already be closed
    }
  }
  if (loop.audio) {
    try {
      loop.audio.pause()
      loop.audio.currentTime = 0
    } catch {
      // ignore audio reset errors
    }
  }
}

export function startAlarm(kind = 'chime') {
  stopAlarm()
  const volume = clampVolume(loadSoundPrefs().volume)
  if (kind === 'custom') {
    const src = loadCustomSound()
    if (!src) return false
    const audio = new Audio(src)
    audio.loop = true
    audio.volume = 0.9 * volume
    alarmLoop = { kind, timer: null, master: null, audio, stopped: false }
    audio.play().catch(() => {})
    return true
  }
  const ctx = primeAudio()
  if (!ctx) return false
  const notes = NOTES[kind] ?? NOTES.chime
  const phrase = notes.reduce(
    (end, note) => Math.max(end, note.at + note.length),
    0
  )
  const cycleMs = Math.max(2500, (phrase * 2 + 0.55 + 0.8) * 1000)
  const master = ctx.createGain()
  master.gain.value = 0.16 * volume
  master.connect(ctx.destination)
  const loop = { kind, timer: null, master, audio: null, stopped: false }
  alarmLoop = loop
  function cycle() {
    if (loop.stopped) return
    master.gain.value = 0.16 * clampVolume(loadSoundPrefs().volume)
    schedulePhrase(ctx, master, notes, 2)
    loop.timer = setTimeout(cycle, cycleMs)
  }
  cycle()
  return true
}

const SOUND_KEY = 'agenda-focus-sound'

export function loadSoundPrefs() {
  try {
    const raw = localStorage.getItem(SOUND_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    const known = TONES.some((tone) => tone.id === parsed?.tone)
    const custom = parsed?.tone === 'custom' && Boolean(loadCustomSound())
    const rawVolume = parsed?.volume
    const volume =
      rawVolume == null || !Number.isFinite(Number(rawVolume))
        ? 1
        : clampVolume(Number(rawVolume))
    return {
      enabled: parsed?.enabled !== false,
      tone: known ? parsed.tone : custom ? 'custom' : 'chime',
      volume,
    }
  } catch {
    return { enabled: true, tone: 'chime', volume: 1 }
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
