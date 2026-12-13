import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'agenda-profile'

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      about: typeof parsed.about === 'string' ? parsed.about : '',
      image: typeof parsed.image === 'string' ? parsed.image : '',
      accent: typeof parsed.accent === 'string' ? parsed.accent : '',
      botName: typeof parsed.botName === 'string' ? parsed.botName : '',
      head:
        parsed.head && typeof parsed.head === 'object' && !Array.isArray(parsed.head)
          ? parsed.head
          : {},
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    }
  } catch {
    return {}
  }
}

export function useProfile() {
  const [profile, setProfile] = useState(loadProfile)
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      const head = profile.head ?? {}
      const empty =
        !profile.name &&
        !profile.about &&
        !profile.image &&
        !profile.accent &&
        !profile.botName &&
        !Object.keys(head).length
      if (empty) {
        localStorage.removeItem(STORAGE_KEY)
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
      }
    } catch {
      setError('That photo is too large to keep. Try a smaller one.')
    }
  }, [profile])

  const updateProfile = useCallback((updates) => {
    setProfile((prev) => ({
      ...prev,
      ...updates,
      updatedAt: new Date().toISOString(),
    }))
  }, [])

  const clearProfile = useCallback(() => setProfile({}), [])

  return { profile, updateProfile, clearProfile, error }
}
