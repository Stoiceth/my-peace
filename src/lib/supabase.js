const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSyncConfigured = Boolean(url && anonKey)

let clientPromise = null

// Loaded on demand so people who never sign in don't download the SDK.
export function getSupabase() {
  if (!isSyncConfigured) return Promise.resolve(null)
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js').then(({ createClient }) =>
      createClient(url, anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      })
    )
  }
  return clientPromise
}
