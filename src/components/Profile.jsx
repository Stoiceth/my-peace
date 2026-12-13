import { useEffect, useRef, useState } from 'react'
import { prepareImage } from '../hooks/useGallery'

function initials(name) {
  return (
    String(name ?? '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0])
      .join('')
      .toUpperCase() || 'ME'
  )
}

export default function Profile({ profile, onSave, onClear, error = '' }) {
  const [name, setName] = useState(profile.name ?? '')
  const [about, setAbout] = useState(profile.about ?? '')
  const [image, setImage] = useState(profile.image ?? '')
  const [notice, setNotice] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const fileRef = useRef(null)
  const noticeTimer = useRef(null)

  useEffect(() => {
    setName(profile.name ?? '')
    setAbout(profile.about ?? '')
    setImage(profile.image ?? '')
  }, [profile])

  useEffect(() => () => clearTimeout(noticeTimer.current), [])

  const dirty =
    name.trim() !== (profile.name ?? '') ||
    about.trim() !== (profile.about ?? '') ||
    image !== (profile.image ?? '')

  function flash(message) {
    setNotice(message)
    clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(''), 2400)
  }

  function save() {
    onSave({ name: name.trim(), about: about.trim(), image })
    flash('Saved. Stoiz will remember this about you.')
  }

  async function pickPhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const src = await prepareImage(file, 320, 0.8)
      setImage(src)
      flash('Photo ready. Press save to keep it.')
    } catch (err) {
      flash(err.message || 'That photo could not be read.')
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
            You
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
            Your profile
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream-200/80">
            A little about you, kept on this device. Stoiz reads it so its
            answers sound like they know you.
          </p>
        </div>
        {profile.updatedAt && (
          <p className="text-[11px] text-cream-200/60">
            Last saved{' '}
            {new Date(profile.updatedAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
            })}
          </p>
        )}
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <section className="glass rounded-[1.75rem] p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-5">
            <div className="relative">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label="Add or change your photo"
                className="group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-white/60 bg-white/40 text-wine-700 shadow-[0_18px_36px_-24px_rgba(58,0,12,0.8)] backdrop-blur-md transition-transform hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/60"
              >
                {image ? (
                  <img
                    src={image}
                    alt="Your profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-serif text-2xl font-semibold tracking-wide">
                    {initials(name)}
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 hidden bg-wine-900/60 py-1 text-center text-[9px] font-semibold uppercase tracking-[0.14em] text-cream-100 group-hover:block">
                  Change
                </span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={pickPhoto}
                className="hidden"
                aria-label="Profile photo"
              />
            </div>

            <div className="min-w-0 flex-1">
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
                Your name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="What should Stoiz call you?"
                  className="field mt-1.5 w-full font-sans text-sm tracking-normal"
                />
              </label>
              {image && (
                <button
                  type="button"
                  onClick={() => setImage('')}
                  className="mt-2 text-[11px] font-medium text-wine-500 transition-colors hover:text-red-700"
                >
                  Remove photo
                </button>
              )}
            </div>
          </div>

          <label className="mt-5 block text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
            About you
            <textarea
              value={about}
              onChange={(event) => setAbout(event.target.value)}
              rows={6}
              maxLength={2000}
              placeholder="Tell Stoiz who you are: what you do, what you're studying, what you care about, how you like to be helped…"
              className="field mt-1.5 w-full resize-y font-sans text-sm leading-relaxed tracking-normal"
            />
          </label>
          <p className="mt-1 text-right text-[10px] tabular-nums text-wine-400">
            {about.length}/2000
          </p>

          {(notice || error) && (
            <p
              className={`mt-3 rounded-xl px-3 py-2 text-xs ${
                error
                  ? 'bg-red-100/70 text-red-800'
                  : 'bg-wine-600/10 text-wine-700'
              }`}
            >
              {error || notice}
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={save}
              disabled={!dirty}
              className="btn-wine px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              Save profile
            </button>
            {(profile.name || profile.about || profile.image) &&
              (confirmClear ? (
                <span className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-full px-3 py-2 text-xs font-medium text-wine-600 transition-colors hover:bg-white/60"
                  >
                    Keep
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClear()
                      setConfirmClear(false)
                      flash('Profile cleared.')
                    }}
                    className="rounded-full bg-red-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-800"
                  >
                    Clear profile
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="rounded-full px-3 py-2 text-xs font-medium text-wine-500 transition-colors hover:bg-red-100/70 hover:text-red-700"
                >
                  Clear
                </button>
              ))}
          </div>
        </section>

        <aside className="glass h-fit rounded-[1.75rem] p-5">
          <h2 className="font-serif text-lg font-semibold text-wine-900">
            What Stoiz reads
          </h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-wine-700">
            {[
              'Your profile: name, photo and about you',
              'Tasks, with dates, times and priorities',
              'Notes, including the full text',
              'Quotes on the motivation wall',
              'Focus sessions and photo count',
              'Archive and trash',
            ].map((line) => (
              <li key={line} className="flex items-start gap-2">
                <span className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-wine-500" />
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl border border-wine-600/10 bg-white/30 px-3 py-2.5 text-[11px] leading-relaxed text-wine-600">
            Everything stays in this browser. Nothing is sent anywhere unless
            you turn on cloud sync.
          </p>
        </aside>
      </div>
    </div>
  )
}
