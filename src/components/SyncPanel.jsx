import { useEffect, useState } from 'react'

function formatWhen(value) {
  if (!value) return 'not yet'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'not yet'
  const diff = Date.now() - date.getTime()
  if (diff < 60_000) return 'just now'
  if (diff < 3_600_000) return `${Math.round(diff / 60_000)} min ago`
  if (diff < 86_400_000) return `${Math.round(diff / 3_600_000)} hr ago`
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export default function SyncPanel({
  open,
  onClose,
  configured,
  session,
  syncing,
  error,
  lastSynced,
  onSignIn,
  onSignUp,
  onSignOut,
  onSyncNow,
}) {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  )

  useEffect(() => {
    if (open) {
      setMode('signin')
      setPassword('')
      setMessage(null)
      setBusy(false)
    }
  }, [open])

  useEffect(() => {
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  if (!open) return null

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage(null)
    const result =
      mode === 'signin'
        ? await onSignIn(email, password)
        : await onSignUp(email, password)
    if (result?.needsConfirm) {
      setMessage({
        tone: 'info',
        text: 'Check your inbox to confirm, then sign in.',
      })
    } else if (result?.error) {
      setMessage({ tone: 'error', text: result.error })
    } else if (result?.ok) {
      setPassword('')
    }
    setBusy(false)
  }

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cloud sync"
    >
      <button
        type="button"
        aria-label="Close cloud sync"
        onClick={onClose}
        className="absolute inset-0 bg-wine-950/75 backdrop-blur-md"
      />
      <div className="glass animate-day-zoom relative flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-[1.75rem]">
        <div className="flex items-start justify-between gap-3 border-b border-white/50 p-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-wine-600">
              Sync
            </p>
            <h2 className="mt-1 font-serif text-2xl font-semibold leading-none text-wine-900">
              Phone &amp; PC
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full border border-white/70 bg-white/40 p-2 text-wine-600 transition-colors hover:bg-white/70 hover:text-wine-900"
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
              <path
                d="M3.5 3.5l9 9M12.5 3.5l-9 9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {!configured && (
            <div className="space-y-4 text-sm text-wine-700">
              <p className="font-serif text-lg text-wine-900">
                Sync is almost ready.
              </p>
              <p>
                Add these to your environment and redeploy:
              </p>
              <ul className="space-y-1.5 rounded-2xl border border-white/60 bg-white/35 p-4 font-mono text-[11px] text-wine-800">
                <li>VITE_SUPABASE_URL</li>
                <li>VITE_SUPABASE_ANON_KEY</li>
              </ul>
              <p className="text-xs text-wine-600">
                Run <code className="rounded bg-white/60 px-1">supabase/schema.sql</code>{' '}
                in Supabase first to create the snapshots table.
              </p>
            </div>
          )}

          {configured && !session && (
            <form onSubmit={submit} className="space-y-4">
              <p className="text-sm leading-relaxed text-wine-700">
                Sign in on your phone and this PC to sync tasks, notes, quotes,
                photos, study data, focus sessions and trash.
              </p>

              <div className="flex gap-1.5">
                {[
                  { id: 'signin', label: 'Sign in' },
                  { id: 'signup', label: 'Create account' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id)
                      setMessage(null)
                    }}
                    aria-pressed={mode === tab.id}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      mode === tab.id
                        ? 'bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_8px_18px_-8px_rgba(58,0,12,0.8)]'
                        : 'border border-white/60 bg-white/30 text-wine-700 hover:bg-white/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <label className="block">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-wine-600">
                  Email
                </span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-white/70 bg-white/55 px-3.5 py-2.5 text-sm text-wine-900 placeholder:text-wine-500/60 focus:border-wine-500/60 focus:outline-none focus:ring-2 focus:ring-wine-500/20"
                />
              </label>

              <label className="block">
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-wine-600">
                  Password
                </span>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={
                    mode === 'signin' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  className="mt-1.5 w-full rounded-xl border border-white/70 bg-white/55 px-3.5 py-2.5 text-sm text-wine-900 placeholder:text-wine-500/60 focus:border-wine-500/60 focus:outline-none focus:ring-2 focus:ring-wine-500/20"
                />
              </label>

              {message && (
                <p
                  className={`rounded-xl px-3.5 py-2.5 text-xs ${
                    message.tone === 'error'
                      ? 'bg-red-100/70 text-red-800'
                      : 'bg-cream-100/70 text-wine-700'
                  }`}
                >
                  {message.text}
                </p>
              )}

              {error && !message && (
                <p className="rounded-xl bg-red-100/70 px-3.5 py-2.5 text-xs text-red-800">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy || syncing}
                className="w-full rounded-full bg-gradient-to-b from-wine-600 to-wine-800 px-5 py-3 text-sm font-semibold text-cream-100 shadow-[0_14px_26px_-14px_rgba(58,0,12,0.9)] transition-transform hover:-translate-y-0.5 disabled:opacity-60"
              >
                {busy || syncing
                  ? 'Working…'
                  : mode === 'signin'
                    ? 'Sign in'
                    : 'Create account'}
              </button>

              <p className="text-[11px] leading-relaxed text-wine-600">
                On first sign-in, local data merges with your cloud copy. Nothing
                is lost.
              </p>
            </form>
          )}

          {configured && session && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/40 p-3.5">
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-emerald-600/15 text-emerald-700">
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none">
                    <path
                      d="M5.5 10.5l3 3 6-6.5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-wine-900">
                    {session.user.email}
                  </p>
                  <p className="text-[11px] text-wine-600">
                    {syncing
                      ? 'Syncing…'
                      : !online
                        ? 'Offline — changes saved on this device'
                        : `Last synced ${formatWhen(lastSynced)}`}
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-wine-600">
                Changes sync within seconds. Anything you add offline stays saved
                here and syncs when you&apos;re back online. Signing out clears
                this device; your data stays in the cloud.
              </p>

              {error && online && (
                <p className="rounded-xl bg-red-100/70 px-3.5 py-2.5 text-xs text-red-800">
                  {error}
                </p>
              )}

              {!online && (
                <p className="rounded-xl bg-amber-100/70 px-3.5 py-2.5 text-xs text-amber-900">
                  You&apos;re offline. New tasks and notes are saved on this
                  device and will sync once you reconnect.
                </p>
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onSyncNow}
                  disabled={syncing}
                  className="flex-1 rounded-full bg-gradient-to-b from-wine-600 to-wine-800 px-4 py-2.5 text-xs font-semibold text-cream-100 transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                >
                  {syncing ? 'Syncing…' : 'Sync now'}
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="rounded-full border border-white/70 bg-white/40 px-4 py-2.5 text-xs font-semibold text-wine-700 transition-colors hover:bg-white/70"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
