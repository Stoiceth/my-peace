import { useEffect, useRef, useState } from 'react'
import { prepareImage } from '../hooks/useGallery'
import { ACCENT_PRESETS, accentShade } from '../lib/accent'
import { HAIR_COLORS, HAIR_STYLES, SKIN_TONES } from '../lib/profileContext'
import PixelHead from './PixelHead'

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

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-10 flex-shrink-0 items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-100 ${
        checked
          ? 'border-wine-700/40 bg-gradient-to-b from-wine-600 to-wine-800'
          : 'border-white/70 bg-white/50'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-[0_2px_5px_rgba(58,0,12,0.35)] transition-transform duration-200 motion-reduce:transition-none ${
          checked ? 'translate-x-[1.125rem]' : 'translate-x-[0.25rem]'
        }`}
      />
    </button>
  )
}

export default function Profile({
  profile,
  onSave,
  onClear,
  error = '',
  idleClockEnabled = true,
  onToggleIdleClock,
}) {
  const [name, setName] = useState(profile.name ?? '')
  const [about, setAbout] = useState(profile.about ?? '')
  const [image, setImage] = useState(profile.image ?? '')
  const [notice, setNotice] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const fileRef = useRef(null)
  const noticeTimer = useRef(null)

  useEffect(() => {
    setName(profile.name ?? '')
  }, [profile.name])

  useEffect(() => {
    setAbout(profile.about ?? '')
  }, [profile.about])

  useEffect(() => {
    setImage(profile.image ?? '')
  }, [profile.image])

  useEffect(() => () => clearTimeout(noticeTimer.current), [])

  const botName = String(profile.botName ?? '').trim() || 'Stoiz'
  const head = profile.head ?? {}
  const headStyle = head.style ?? 'short'
  const headHair = HAIR_COLORS.find((entry) => entry.id === head.hair) ?? HAIR_COLORS[0]
  const headSkin = SKIN_TONES.find((entry) => entry.id === head.skin) ?? SKIN_TONES[0]

  function setHead(patch) {
    onSave({ head: { ...head, ...patch } })
  }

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
    flash(`Saved. ${botName} will remember.`)
  }

  async function pickPhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const src = await prepareImage(file, 320, 0.8)
      setImage(src)
      flash('Photo ready. Save to keep it.')
    } catch (err) {
      flash(err.message || 'That photo could not be read.')
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <header className="fx-stagger mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
            You
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
            Your profile
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream-200/80">
            Kept on this device. {botName} uses it to know you.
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
        <section className="glass fx-stagger rounded-[1.75rem] p-5 sm:p-6">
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
                  placeholder={`What should ${botName} call you?`}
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
              placeholder={`Tell ${botName} about you: work, studies, what you care about…`}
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

        <aside className="glass fx-stagger h-fit rounded-[1.75rem] p-5">
          <h2 className="font-serif text-lg font-semibold text-wine-900">
            What {botName} reads
          </h2>
          <ul className="fx-stagger mt-3 space-y-2 text-xs leading-relaxed text-wine-700">
            {[
              'Your name, photo and about you',
              'Tasks, dates, times and priorities',
              'Notes, full text',
              'Motivation quotes',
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
            Stays in this browser unless you turn on cloud sync.
          </p>
        </aside>
      </div>

      <section className="glass fx-stagger mt-5 rounded-[1.75rem] p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-wine-900">
            Your space
          </h2>
          <p className="text-[11px] text-wine-500">
            Applies instantly.
          </p>
        </div>

        <div className="fx-stagger mt-4 grid gap-6 lg:grid-cols-3">
          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
              Accent color
            </h3>
            <p className="mt-1 text-[11px] leading-relaxed text-wine-500">
              Recolors the app. Cream and glass stay.
            </p>
            <div className="fx-stagger mt-3 flex flex-wrap items-center gap-2">
              <label
                className="relative h-11 w-11 cursor-pointer overflow-hidden rounded-full ring-1 ring-wine-600/20 transition-transform hover:scale-105"
                style={{ backgroundColor: accentShade(profile.accent) }}
                title="Pick any color"
              >
                <input
                  type="color"
                  value={profile.accent || '#75162e'}
                  onChange={(event) => onSave({ accent: event.target.value })}
                  aria-label="Accent color"
                  className="absolute -inset-2 h-[calc(100%+1rem)] w-[calc(100%+1rem)] cursor-pointer opacity-0"
                />
              </label>
              {ACCENT_PRESETS.map((preset) => {
                const active =
                  (profile.accent || '#75162e').toLowerCase() ===
                  preset.color.toLowerCase()
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onSave({ accent: preset.color })}
                    aria-label={`${preset.label} accent`}
                    aria-pressed={active}
                    title={preset.label}
                    className={`h-7 w-7 rounded-full transition-transform hover:scale-110 ${
                      active
                        ? 'ring-2 ring-wine-700 ring-offset-2 ring-offset-[#f3e6d3]'
                        : ''
                    }`}
                    style={{ backgroundColor: preset.color }}
                  />
                )
              })}
              <button
                type="button"
                onClick={() => onSave({ accent: '' })}
                disabled={!profile.accent}
                className="rounded-full border border-wine-600/20 px-2.5 py-1.5 text-[11px] font-medium text-wine-600 transition-colors hover:bg-white/60 hover:text-wine-900 disabled:cursor-default disabled:opacity-40"
              >
                Reset
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
              {botName}'s look
            </h3>
            <p className="mt-1 text-[11px] leading-relaxed text-wine-500">
              Make the keeper your own.
            </p>
            <div className="mt-3 flex items-start gap-3">
              <span className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-wine-600/10">
                <PixelHead size={58} />
              </span>
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap gap-1">
                  {HAIR_STYLES.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setHead({ style: option.id })}
                      aria-pressed={headStyle === option.id}
                      className={`rounded-full px-2 py-1 text-[10px] font-medium transition-colors ${
                        headStyle === option.id
                          ? 'bg-wine-700 text-cream-100'
                          : 'bg-white/40 text-wine-700 hover:bg-white/70'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-500">
                    Hair
                  </span>
                  <div className="flex gap-1.5">
                    {HAIR_COLORS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setHead({ hair: option.id })}
                        aria-label={`${option.label} hair`}
                        aria-pressed={headHair.id === option.id}
                        className={`h-5 w-5 rounded-full transition-transform hover:scale-110 ${
                          headHair.id === option.id
                            ? 'ring-2 ring-wine-700 ring-offset-1'
                            : ''
                        }`}
                        style={{ backgroundColor: option.base }}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-500">
                    Skin
                  </span>
                  <div className="flex gap-1.5">
                    {SKIN_TONES.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setHead({ skin: option.id })}
                        aria-label={`${option.label} skin tone`}
                        aria-pressed={headSkin.id === option.id}
                        className={`h-5 w-5 rounded-full transition-transform hover:scale-110 ${
                          headSkin.id === option.id
                            ? 'ring-2 ring-wine-700 ring-offset-1'
                            : ''
                        }`}
                        style={{ backgroundColor: option.skin }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
              Assistant name
            </h3>
            <p className="mt-1 text-[11px] leading-relaxed text-wine-500">
              What you call the keeper. Defaults to Stoiz.
            </p>
            <input
              value={profile.botName ?? ''}
              onChange={(event) => onSave({ botName: event.target.value })}
              placeholder="Stoiz"
              maxLength={24}
              aria-label="Assistant name"
              className="field mt-3 w-full font-sans text-sm tracking-normal"
            />
            <p className="mt-2 text-[11px] text-wine-500">
              Right now: <span className="font-semibold text-wine-800">{botName}</span>
            </p>
          </div>
        </div>

        <div
          data-idle-clock-setting="true"
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-wine-600/15 bg-wine-600/[0.06] p-4"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold text-wine-900">
                Big clock when idle
              </h3>
              <span
                className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] ${
                  idleClockEnabled
                    ? 'bg-emerald-600/15 text-emerald-800'
                    : 'bg-wine-600/10 text-wine-600'
                }`}
              >
                {idleClockEnabled ? 'On' : 'Off'}
              </span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-wine-600">
              Covers the screen with a large clock after 2 minutes without
              activity. Move, click, or press any key to return. Kept on this
              device.
            </p>
          </div>
          <Toggle
            checked={idleClockEnabled}
            onChange={(next) => onToggleIdleClock?.(next)}
            label="Big clock when idle"
          />
        </div>
      </section>
    </div>
  )
}
