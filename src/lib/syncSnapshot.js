// Everything that should travel between devices. Device-only preferences
// (like whether the floating Stoiz is hidden) are deliberately left out.
export const SYNC_KEYS = [
  'agenda-tasks',
  'agenda-notes',
  'agenda-quotes',
  'agenda-quotes-hidden',
  'agenda-focus',
  'agenda-images',
  'agenda-trash',
]

export const SYNC_STAMP_KEY = 'agenda-sync-stamp'
export const SYNC_HASH_KEY = 'agenda-sync-hash'

export function readSnapshot() {
  const values = {}
  SYNC_KEYS.forEach((key) => {
    values[key] = localStorage.getItem(key)
  })
  return values
}

export function snapshotHash(values) {
  return JSON.stringify(values)
}

export function applySnapshot(values = {}) {
  SYNC_KEYS.forEach((key) => {
    const value = values[key]
    if (typeof value === 'string') {
      localStorage.setItem(key, value)
    } else {
      localStorage.removeItem(key)
    }
  })
}
