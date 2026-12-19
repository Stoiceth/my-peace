// Everything that should travel between devices. Device-only preferences
// (like whether the floating Stoiz is hidden) are deliberately left out.
export const SYNC_KEYS = [
  'agenda-tasks',
  'agenda-notes',
  'agenda-quotes',
  'agenda-quotes-hidden',
  'agenda-focus',
  'agenda-study-subjects',
  'agenda-study-tasks',
  'agenda-study-cards',
  'agenda-study-notes',
  'agenda-images',
  'agenda-trash',
  'agenda-profile',
]

export const SYNC_STAMP_KEY = 'agenda-sync-stamp'
export const SYNC_HASH_KEY = 'agenda-sync-hash'
export const SYNC_OWNER_KEY = 'agenda-sync-owner'

export function readSnapshot() {
  const values = {}
  SYNC_KEYS.forEach((key) => {
    values[key] = localStorage.getItem(key)
  })
  return values
}

// Remove every synced item plus the sync bookkeeping. Used when an account
// signs out or when the local copy belongs to a different account.
export function clearSnapshot() {
  SYNC_KEYS.forEach((key) => {
    localStorage.removeItem(key)
  })
  localStorage.removeItem(SYNC_STAMP_KEY)
  localStorage.removeItem(SYNC_HASH_KEY)
  localStorage.removeItem(SYNC_OWNER_KEY)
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

function parseList(raw) {
  if (typeof raw !== 'string') return null
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function itemKey(item) {
  if (item && typeof item === 'object' && typeof item.id === 'string') {
    return `id:${item.id}`
  }
  if (item && typeof item === 'object' && typeof item.item?.id === 'string') {
    return `trash:${item.item.id}`
  }
  return `raw:${JSON.stringify(item)}`
}

// Used the first time a device signs in: keep everything from both sides
// instead of letting one copy overwrite the other.
export function mergeSnapshot(localValues = {}, remoteValues = {}) {
  const merged = { ...remoteValues }
  SYNC_KEYS.forEach((key) => {
    const local = parseList(localValues[key])
    const remote = parseList(remoteValues[key])
    if (local && remote) {
      const seen = new Set(remote.map(itemKey))
      const extras = local.filter((item) => !seen.has(itemKey(item)))
      merged[key] = JSON.stringify([...remote, ...extras])
    } else if (!remote && typeof localValues[key] === 'string') {
      merged[key] = localValues[key]
    }
  })
  return merged
}

export function hasLocalData(values = readSnapshot()) {
  return SYNC_KEYS.some((key) => {
    const value = values[key]
    return Boolean(value) && value !== '[]' && value !== 'null'
  })
}
