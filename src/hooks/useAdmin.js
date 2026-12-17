import { useCallback, useEffect, useRef, useState } from 'react'
import { getSupabase, isSyncConfigured } from '../lib/supabase'

const EMPTY = {
  forUser: null,
  isAdmin: false,
  users: [],
  loading: false,
  refreshing: false,
  error: null,
}

async function fetchOverview() {
  if (!isSyncConfigured) throw new Error('Cloud sync is not configured.')
  const supabase = await getSupabase()
  if (!supabase) throw new Error('Cloud sync is not configured.')
  const { data, error } = await supabase.rpc('admin_overview')
  if (error) throw new Error(error.message)
  return {
    isAdmin: Boolean(data?.is_admin),
    users: Array.isArray(data?.users) ? data.users : [],
  }
}

// Admin access is decided by the admin_overview() database function using
// the signed-in account, never by the browser. This hook only mirrors that
// answer so the Admin button can be shown to the right account.
export default function useAdmin(session) {
  const userId = session?.user?.id ?? null
  const [state, setState] = useState(EMPTY)
  const activeRef = useRef(null)

  useEffect(() => {
    activeRef.current = userId
    if (!userId) {
      setState(EMPTY)
      return undefined
    }

    let cancelled = false
    setState({ ...EMPTY, loading: true })

    ;(async () => {
      try {
        const overview = await fetchOverview()
        if (cancelled || activeRef.current !== userId) return
        setState({
          forUser: userId,
          isAdmin: overview.isAdmin,
          users: overview.isAdmin ? overview.users : [],
          loading: false,
          refreshing: false,
          error: null,
        })
      } catch (err) {
        if (cancelled || activeRef.current !== userId) return
        setState({
          forUser: userId,
          isAdmin: false,
          users: [],
          loading: false,
          refreshing: false,
          error: err.message,
        })
      }
    })()

    return () => {
      cancelled = true
    }
  }, [userId])

  const refresh = useCallback(async ({ silent = false } = {}) => {
    const uid = activeRef.current
    if (!uid) return
    setState((prev) =>
      prev.forUser === uid
        ? {
            ...prev,
            refreshing: silent ? prev.refreshing : true,
            loading: silent ? prev.loading : true,
            error: silent ? prev.error : null,
          }
        : { ...EMPTY, loading: true }
    )

    try {
      const overview = await fetchOverview()
      if (activeRef.current !== uid) return
      setState({
        forUser: uid,
        isAdmin: overview.isAdmin,
        users: overview.isAdmin ? overview.users : [],
        loading: false,
        refreshing: false,
        error: null,
      })
    } catch (err) {
      if (activeRef.current !== uid) return
      setState((prev) => ({
        ...(prev.forUser === uid ? prev : { ...EMPTY }),
        forUser: uid,
        loading: false,
        refreshing: false,
        error: err.message,
      }))
    }
  }, [])

  const belongs = Boolean(userId) && state.forUser === userId

  return {
    isAdmin: belongs && state.isAdmin,
    users: belongs ? state.users : [],
    checking: Boolean(userId) && state.forUser !== userId,
    loading: belongs ? state.loading : Boolean(userId),
    refreshing: belongs && state.refreshing,
    error: belongs ? state.error : null,
    refresh,
  }
}
