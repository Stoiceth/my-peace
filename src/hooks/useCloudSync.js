import { useCallback, useEffect, useRef, useState } from 'react'
import { getSupabase, isSyncConfigured } from '../lib/supabase'
import {
  applySnapshot,
  clearSnapshot,
  hasLocalData,
  mergeSnapshot,
  readSnapshot,
  snapshotHash,
  SYNC_HASH_KEY,
  SYNC_KEYS,
  SYNC_OWNER_KEY,
  SYNC_STAMP_KEY,
} from '../lib/syncSnapshot'

const PUSH_DEBOUNCE_MS = 1500
const LOCAL_WATCH_MS = 1800
const REMOTE_WATCH_MS = 25000
const CLOCK_SLACK_MS = 1500

function isUserEditing() {
  const el = document.activeElement
  if (
    el &&
    (el.tagName === 'INPUT' ||
      el.tagName === 'TEXTAREA' ||
      el.isContentEditable)
  ) {
    return true
  }
  return Boolean(document.querySelector('[role="dialog"]'))
}

export default function useCloudSync({ hold = false } = {}) {
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(!isSyncConfigured)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState(null)
  const [lastSynced, setLastSynced] = useState(() =>
    localStorage.getItem(SYNC_STAMP_KEY)
  )

  const hashRef = useRef(localStorage.getItem(SYNC_HASH_KEY))
  const stampRef = useRef(localStorage.getItem(SYNC_STAMP_KEY))
  const ownerRef = useRef(localStorage.getItem(SYNC_OWNER_KEY))
  const pushTimerRef = useRef(null)
  const pullingRef = useRef(false)

  const userId = session?.user?.id ?? null

  useEffect(() => {
    if (!isSyncConfigured) return undefined
    let alive = true
    let unsubscribe = null

    ;(async () => {
      const supabase = await getSupabase()
      if (!alive || !supabase) return

      const { data } = await supabase.auth.getSession()
      if (!alive) return
      setSession(data.session ?? null)
      setAuthReady(true)

      const { data: listener } = supabase.auth.onAuthStateChange(
        (_event, nextSession) => {
          setSession(nextSession ?? null)
          setAuthReady(true)
        }
      )
      unsubscribe = () => listener.subscription.unsubscribe()
    })()

    return () => {
      alive = false
      if (unsubscribe) unsubscribe()
    }
  }, [])

  const fetchRemote = useCallback(async (uid) => {
    const supabase = await getSupabase()
    if (!supabase) return null
    const { data, error: fetchError } = await supabase
      .from('peace_snapshots')
      .select('data, updated_at')
      .eq('user_id', uid)
      .maybeSingle()
    if (fetchError) throw fetchError
    return data
  }, [])

  // A missing signed-in session must not leave a previous account's synced
  // data behind on the device. Local-only data (never synced) is untouched.
  useEffect(() => {
    if (hold) return
    if (!isSyncConfigured || !authReady || session) return
    const hasMeta = Boolean(
      localStorage.getItem(SYNC_OWNER_KEY) ||
        localStorage.getItem(SYNC_STAMP_KEY) ||
        localStorage.getItem(SYNC_HASH_KEY)
    )
    if (!hasMeta) return
    const hadData = SYNC_KEYS.some(
      (key) => localStorage.getItem(key) !== null
    )
    clearSnapshot()
    hashRef.current = null
    stampRef.current = null
    ownerRef.current = null
    setLastSynced(null)
    if (hadData) window.location.reload()
  }, [authReady, session, hold])

  const pullRemote = useCallback((row, uid) => {
    if (pullingRef.current) return
    pullingRef.current = true
    applySnapshot(row.data?.values ?? {})
    stampRef.current = row.updated_at
    localStorage.setItem(SYNC_STAMP_KEY, row.updated_at)
    const hash = snapshotHash(readSnapshot())
    hashRef.current = hash
    localStorage.setItem(SYNC_HASH_KEY, hash)
    ownerRef.current = uid
    localStorage.setItem(SYNC_OWNER_KEY, uid)
    window.location.reload()
  }, [])

  const pushLocal = useCallback(async (uid, { force = false } = {}) => {
    if (!uid) return false
    // Never upload a copy that belongs to another account, and never upload
    // leftover synced data whose owner has not been confirmed yet.
    if (ownerRef.current && ownerRef.current !== uid) return false
    if (!ownerRef.current && stampRef.current) return false
    const values = readSnapshot()
    const hash = snapshotHash(values)
    if (!force && hash === hashRef.current) return false

    const supabase = await getSupabase()
    if (!supabase) return false

    const stamp = new Date().toISOString()
    const { error: upsertError } = await supabase
      .from('peace_snapshots')
      .upsert(
        { user_id: uid, data: { values }, updated_at: stamp },
        { onConflict: 'user_id' }
      )

    if (upsertError) {
      setError(upsertError.message)
      return false
    }

    hashRef.current = hash
    stampRef.current = stamp
    ownerRef.current = uid
    localStorage.setItem(SYNC_HASH_KEY, hash)
    localStorage.setItem(SYNC_STAMP_KEY, stamp)
    localStorage.setItem(SYNC_OWNER_KEY, uid)
    setLastSynced(stamp)
    setError(null)
    return true
  }, [])

  // First sync whenever a user signs in on this device. Held back while the
  // daily note is on screen so a pull/reload can never cut a reading short.
  useEffect(() => {
    if (!userId || hold) return undefined
    let cancelled = false

    ;(async () => {
      setSyncing(true)
      try {
        const owner = localStorage.getItem(SYNC_OWNER_KEY)

        // This device holds a different account's data. Wipe it and boot
        // clean for whoever is signing in now.
        if (owner && owner !== userId) {
          clearSnapshot()
          hashRef.current = null
          stampRef.current = null
          ownerRef.current = null
          window.location.reload()
          return
        }

        // Copies saved before account ownership was tracked may belong to
        // whoever used the app last, so only this account's cloud snapshot
        // is trusted for them.
        const legacySynced = !owner && Boolean(stampRef.current)

        const row = await fetchRemote(userId)
        if (cancelled) return

        if (legacySynced) {
          if (row) {
            pullRemote(row, userId)
            return
          }
          clearSnapshot()
          hashRef.current = null
          stampRef.current = null
          ownerRef.current = null
          await pushLocal(userId, { force: true })
          if (cancelled) return
          window.location.reload()
          return
        }

        if (row) {
          const remoteAt = new Date(row.updated_at).getTime()
          const localAt = stampRef.current
            ? new Date(stampRef.current).getTime()
            : 0

          // A device that has never synced may already hold its own
          // tasks/notes. Combine them with the cloud copy instead of
          // throwing either side away.
          if (!stampRef.current && hasLocalData()) {
            const merged = mergeSnapshot(
              readSnapshot(),
              row.data?.values ?? {}
            )
            applySnapshot(merged)
            await pushLocal(userId, { force: true })
            if (cancelled) return
            window.location.reload()
            return
          }

          if (remoteAt > localAt + CLOCK_SLACK_MS) {
            pullRemote(row, userId)
            return
          }
        }

        await pushLocal(userId, { force: !row })
        if (!cancelled) setLastSynced(stampRef.current)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setSyncing(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [userId, hold, fetchRemote, pullRemote, pushLocal])

  // Watch this device for edits and push them up shortly after.
  useEffect(() => {
    if (!userId || hold) return undefined
    const id = setInterval(() => {
      if (pullingRef.current) return
      const hash = snapshotHash(readSnapshot())
      if (hash === hashRef.current) return
      clearTimeout(pushTimerRef.current)
      pushTimerRef.current = setTimeout(() => {
        pushLocal(userId)
      }, PUSH_DEBOUNCE_MS)
    }, LOCAL_WATCH_MS)

    return () => {
      clearInterval(id)
      clearTimeout(pushTimerRef.current)
    }
  }, [userId, hold, pushLocal])

  // Watch the cloud for edits from the other device.
  useEffect(() => {
    if (!userId || hold) return undefined
    let cancelled = false

    async function check() {
      if (cancelled || pullingRef.current) return

      try {
        // Local edits made offline go up first, even while the tab is hidden.
        if (snapshotHash(readSnapshot()) !== hashRef.current) {
          await pushLocal(userId)
          return
        }

        if (document.visibilityState !== 'visible') return
        if (isUserEditing()) return

        const row = await fetchRemote(userId)
        if (!row || cancelled) return

        const remoteAt = new Date(row.updated_at).getTime()
        const localAt = stampRef.current
          ? new Date(stampRef.current).getTime()
          : 0

        if (remoteAt > localAt + CLOCK_SLACK_MS) {
          setSyncing(true)
          pullRemote(row, userId)
        }
      } catch (err) {
        if (!cancelled) setError(err.message)
      }
    }

    const id = setInterval(check, REMOTE_WATCH_MS)
    const onVisible = () => {
      if (document.visibilityState === 'visible') check()
    }
    const onOnline = () => {
      check()
    }
    window.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', onOnline)

    return () => {
      cancelled = true
      clearInterval(id)
      window.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', onOnline)
    }
  }, [userId, hold, fetchRemote, pullRemote, pushLocal])

  const signIn = useCallback(async (email, password) => {
    const supabase = await getSupabase()
    if (!supabase) return { error: 'Sync is not configured yet.' }
    setError(null)
    setSyncing(true)
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setSyncing(false)
    if (authError) {
      setError(authError.message)
      return { error: authError.message }
    }
    return { ok: true }
  }, [])

  const signUp = useCallback(async (email, password) => {
    const supabase = await getSupabase()
    if (!supabase) return { error: 'Sync is not configured yet.' }
    setError(null)
    setSyncing(true)
    const { data, error: authError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    })
    setSyncing(false)
    if (authError) {
      setError(authError.message)
      return { error: authError.message }
    }
    if (!data.session) return { needsConfirm: true }
    return { ok: true }
  }, [])

  const signOut = useCallback(async () => {
    const supabase = await getSupabase()
    if (!supabase) return

    // Flush any edit made in the last moments before wiping this device.
    clearTimeout(pushTimerRef.current)
    if (userId) {
      try {
        await pushLocal(userId)
      } catch {
        // still sign out even if the final push could not run
      }
      clearTimeout(pushTimerRef.current)
    }

    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) {
      await supabase.auth.signOut({ scope: 'local' })
    }

    clearSnapshot()
    hashRef.current = null
    stampRef.current = null
    ownerRef.current = null
    setSession(null)
    setLastSynced(null)
    setError(null)
    window.location.reload()
  }, [userId, pushLocal])

  const syncNow = useCallback(async () => {
    if (!userId || hold) return
    setSyncing(true)
    try {
      if (snapshotHash(readSnapshot()) !== hashRef.current) {
        await pushLocal(userId)
        return
      }
      const row = await fetchRemote(userId)
      if (!row) {
        await pushLocal(userId, { force: true })
        return
      }
      const remoteAt = new Date(row.updated_at).getTime()
      const localAt = stampRef.current
        ? new Date(stampRef.current).getTime()
        : 0
      if (remoteAt > localAt + CLOCK_SLACK_MS) {
        pullRemote(row, userId)
        return
      }
      await pushLocal(userId, { force: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSyncing(false)
    }
  }, [userId, hold, fetchRemote, pullRemote, pushLocal])

  const status = !isSyncConfigured
    ? 'off'
    : !authReady
      ? 'loading'
      : !session
        ? 'signedout'
        : error
          ? 'error'
          : syncing
            ? 'syncing'
            : 'synced'

  return {
    configured: isSyncConfigured,
    session,
    status,
    syncing,
    error,
    lastSynced,
    signIn,
    signUp,
    signOut,
    syncNow,
  }
}
