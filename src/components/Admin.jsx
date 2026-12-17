import { useEffect } from 'react'

const DAY_MS = 86_400_000

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatFull(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

function formatRelative(value) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  const diff = Math.max(0, Date.now() - date.getTime())
  if (diff < 60_000) return 'just now'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} min ago`
  if (diff < DAY_MS) return `${Math.floor(diff / 3_600_000)} hr ago`
  const days = Math.floor(diff / DAY_MS)
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`
  return formatDate(value)
}

function initialOf(user) {
  const source = (user.name || user.email || '?').trim()
  return source ? source[0].toUpperCase() : '?'
}

function Meta({ label, value, title }) {
  return (
    <div className="min-w-0">
      <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-wine-500">
        {label}
      </p>
      <p
        className="mt-0.5 text-xs font-medium leading-snug text-wine-800"
        title={title || undefined}
      >
        {value}
      </p>
    </div>
  )
}

function CountChip({ label, value }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/35 px-2.5 py-1 text-[10px] font-medium text-wine-700">
      <span className="font-serif text-xs font-semibold tabular-nums text-wine-900">
        {value}
      </span>
      {label}
    </span>
  )
}

export default function Admin({
  users,
  currentEmail,
  loading,
  refreshing,
  error,
  onRefresh,
}) {
  // Pull a fresh list whenever the page opens, then quietly every 30s while
  // it stays visible. These updates never replay the section animation.
  useEffect(() => {
    onRefresh?.({ silent: true })
  }, [onRefresh])

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') onRefresh?.({ silent: true })
    }, 30000)
    return () => window.clearInterval(id)
  }, [onRefresh])

  const me = (currentEmail || '').toLowerCase()
  const total = users.length
  const synced = users.filter((user) => user.last_synced).length
  const confirmed = users.filter((user) => user.email_confirmed).length
  const active = users.filter((user) => {
    if (!user.last_sign_in_at) return false
    const time = new Date(user.last_sign_in_at).getTime()
    return Number.isFinite(time) && Date.now() - time <= 7 * DAY_MS
  }).length

  const stats = [
    { label: 'Accounts', value: total, hint: `${confirmed} confirmed` },
    {
      label: 'Cloud copies',
      value: synced,
      hint: synced === 1 ? '1 snapshot saved' : `${synced} snapshots saved`,
    },
    { label: 'Signed in · 7 days', value: active, hint: 'latest sign-in' },
  ]

  return (
    <div>
      <header className="fx-stagger mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
            Admin
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
            People &amp; sync
          </h1>
          <p className="mt-3 max-w-xl text-sm text-cream-200/80">
            A private list of everyone who turned on cloud sync. Only admin
            accounts can open this page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onRefresh?.()}
          disabled={refreshing || loading}
          className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-cream-100/90 px-4 py-2 text-xs font-semibold text-wine-800 shadow-[0_12px_30px_-16px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-md transition-colors hover:bg-cream-50 disabled:opacity-60"
        >
          <svg
            className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M13.2 6.2A5.4 5.4 0 1 0 13.3 9"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M13.4 2.8v3.6H9.8"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </header>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="glass fx-stagger rounded-2xl px-4 py-3.5">
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-wine-600">
              {stat.label}
            </p>
            <p className="mt-1.5 font-serif text-2xl font-semibold leading-none tabular-nums text-wine-900">
              {stat.value}
            </p>
            <p className="mt-1.5 text-[10px] text-wine-500">{stat.hint}</p>
          </div>
        ))}
      </div>

      {error && (
        <div
          className="fx-rise mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-red-300/60 bg-red-100/70 px-4 py-3 text-xs text-red-800"
          style={{ '--fx-delay': '80ms' }}
        >
          <span>Couldn’t refresh the list: {error}</span>
          <button
            type="button"
            onClick={() => onRefresh?.()}
            className="rounded-full bg-red-700 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-red-800"
          >
            Try again
          </button>
        </div>
      )}

      <section className="glass rounded-[1.75rem] p-4 sm:p-5">
        <div
          className="fx-rise flex flex-wrap items-baseline justify-between gap-2 px-1"
          style={{ '--fx-delay': '60ms' }}
        >
          <h2 className="font-serif text-xl font-semibold text-wine-900">
            Accounts
          </h2>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-500">
            {total} account{total === 1 ? '' : 's'}
          </p>
        </div>

        {users.length === 0 ? (
          <p
            className="fx-rise mt-4 rounded-2xl border border-dashed border-wine-400/30 bg-white/15 px-4 py-10 text-center text-sm text-wine-600"
            style={{ '--fx-delay': '120ms' }}
          >
            No cloud accounts yet. When someone creates an account from the
            cloud icon, they will show up here.
          </p>
        ) : (
          <ul className="fx-stagger mt-4 space-y-3">
            {users.map((user) => {
              const isMe = Boolean(me) && user.email?.toLowerCase() === me
              const counts = user.counts || {}
              const hasSnapshot = Boolean(user.last_synced)
              const signedIn = formatRelative(user.last_sign_in_at)
              const syncedAt = formatRelative(user.last_synced)

              return (
                <li
                  key={user.user_id}
                  className="rounded-2xl border border-white/60 bg-white/35 p-4 shadow-[0_16px_30px_-26px_rgba(58,0,12,0.6)]"
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-wine-600 to-wine-800 font-serif text-base font-semibold text-cream-100 shadow-[0_8px_16px_-10px_rgba(58,0,12,0.8)]"
                    >
                      {initialOf(user)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="min-w-0 break-all text-sm font-semibold leading-snug text-wine-900">
                          {user.email}
                        </p>
                        {isMe && (
                          <span className="rounded-full bg-wine-600/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-wine-700">
                            You
                          </span>
                        )}
                        {user.is_admin && (
                          <span className="rounded-full bg-cream-50/80 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-wine-700 ring-1 ring-wine-600/15">
                            Admin
                          </span>
                        )}
                        {!user.email_confirmed && (
                          <span className="rounded-full bg-amber-100/80 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-800">
                            Unconfirmed
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-wine-600">
                        {user.name ? user.name : 'No profile name yet'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/50 pt-3 sm:grid-cols-4">
                    <Meta label="Joined" value={formatDate(user.account_created)} />
                    <Meta
                      label="Last sign-in"
                      value={signedIn ?? 'Never'}
                      title={formatFull(user.last_sign_in_at)}
                    />
                    <Meta
                      label="Last sync"
                      value={syncedAt ?? 'Not synced yet'}
                      title={formatFull(user.last_synced)}
                    />
                    <Meta
                      label="Role"
                      value={user.is_admin ? 'Admin' : 'Member'}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {hasSnapshot ? (
                      <>
                        <CountChip label="tasks" value={counts.tasks ?? 0} />
                        <CountChip label="notes" value={counts.notes ?? 0} />
                        <CountChip label="photos" value={counts.photos ?? 0} />
                        <CountChip label="focus" value={counts.focus ?? 0} />
                        <CountChip label="quotes" value={counts.quotes ?? 0} />
                      </>
                    ) : (
                      <span className="rounded-full border border-dashed border-wine-400/30 px-2.5 py-1 text-[10px] text-wine-600">
                        Hasn’t synced any data yet
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <p
        className="fx-rise mt-5 px-1 text-[11px] leading-relaxed text-cream-200/70"
        style={{ '--fx-delay': '160ms' }}
      >
        “Last sign-in” is when the account last signed in, and “last sync” is
        when its data last changed. Neither means the person is online right
        now. Local-only use without an account never appears here.
      </p>
    </div>
  )
}
