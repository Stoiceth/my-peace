import { createContext, useContext } from 'react'

export const DEFAULT_BOT_NAME = 'Stoiz'

export const HAIR_STYLES = [
  { id: 'short', label: 'Short' },
  { id: 'buzz', label: 'Buzz' },
  { id: 'bob', label: 'Bob' },
  { id: 'long', label: 'Long' },
  { id: 'bun', label: 'Bun' },
  { id: 'curly', label: 'Curly' },
]

export const HAIR_COLORS = [
  { id: 'ink', label: 'Ink', base: '#1c1319', top: '#2b1f27', side: '#140d12' },
  { id: 'brown', label: 'Chestnut', base: '#4a2c1f', top: '#5f3a29', side: '#392116' },
  { id: 'auburn', label: 'Auburn', base: '#6e2f1a', top: '#8a3d22', side: '#562412' },
  { id: 'honey', label: 'Honey', base: '#a9762d', top: '#c08a3a', side: '#8a5f22' },
]

export const SKIN_TONES = [
  { id: 'warm', label: 'Warm', skin: '#d9a97d', shadow: '#c08a5f', light: '#e6bd92' },
  { id: 'light', label: 'Light', skin: '#eec49a', shadow: '#d3a376', light: '#f6d6b0' },
  { id: 'tan', label: 'Tan', skin: '#b97f52', shadow: '#9c663c', light: '#c99463' },
  { id: 'deep', label: 'Deep', skin: '#8a5636', shadow: '#70432a', light: '#9d6643' },
]

export const DEFAULT_HEAD = { style: 'short', hair: 'ink', skin: 'warm' }

export const ProfileContext = createContext(null)

export function useProfileContext() {
  return useContext(ProfileContext) ?? {}
}

export function useBotName() {
  const profile = useProfileContext()
  const name = String(profile.botName ?? '').trim()
  return name || DEFAULT_BOT_NAME
}

export function useHead() {
  const profile = useProfileContext()
  const head = { ...DEFAULT_HEAD, ...(profile.head ?? {}) }
  return {
    style: HAIR_STYLES.some((entry) => entry.id === head.style)
      ? head.style
      : DEFAULT_HEAD.style,
    hair: HAIR_COLORS.find((entry) => entry.id === head.hair) ?? HAIR_COLORS[0],
    skin: SKIN_TONES.find((entry) => entry.id === head.skin) ?? SKIN_TONES[0],
  }
}
