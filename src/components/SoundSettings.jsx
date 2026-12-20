import { useRef } from 'react'
import { TONES } from '../lib/sound'

function SpeakerIcon({ muted = false }) {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 6v4h2.5l3.5 3V3L5 6H2.5z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {muted ? (
        <path
          d="M11 6l3 4M14 6l-3 4"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M11 5.5a3.5 3.5 0 010 5M12.8 3.8a6 6 0 010 8.4"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

// Shared sound controls for the focus timer and the alarm clock. The inline
// variant is the compact chip row under the hourglass; the rows variant is
// the alarm settings panel with the volume slider.
export default function SoundSettings({
  variant = 'inline',
  prefs,
  customSound,
  error,
  onToggle,
  onTone,
  onPick,
  onRemove,
  onTest,
  onVolume,
}) {
  const fileRef = useRef(null)

  if (variant === 'rows') {
    const volumePct = Math.round(
      (Number.isFinite(prefs.volume) ? prefs.volume : 1) * 100
    )
    const toneLabel =
      prefs.tone === 'custom'
        ? 'My sound'
        : (TONES.find((tone) => tone.id === prefs.tone)?.label ?? 'Warm chime')

    return (
      <div className="rounded-2xl border border-white/60 bg-white/35 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-wine-900">Alarm sound</p>
            <p className="mt-0.5 truncate text-[11px] text-wine-600">
              {prefs.enabled ? toneLabel : 'Muted — visual alarm only'}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggle}
            aria-pressed={prefs.enabled}
            className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-full border border-white/70 bg-white/50 px-3.5 py-2 text-xs font-medium text-wine-700 transition-colors hover:bg-white/75"
          >
            <SpeakerIcon muted={!prefs.enabled} />
            {prefs.enabled ? 'Sound on' : 'Muted'}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
          <select
            value={prefs.tone}
            onChange={(event) => onTone(event.target.value)}
            disabled={!prefs.enabled}
            aria-label="Alarm sound"
            className="min-w-0 rounded-full border border-white/70 bg-white/50 px-3 py-2 font-medium text-wine-700 transition-colors hover:bg-white/75 disabled:opacity-40"
          >
            {TONES.map((tone) => (
              <option key={tone.id} value={tone.id}>
                {tone.label}
              </option>
            ))}
            {customSound && <option value="custom">My sound</option>}
          </select>

          <input
            ref={fileRef}
            type="file"
            accept="audio/*"
            onChange={onPick}
            className="hidden"
            aria-label="Upload a ringtone"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-full border border-white/70 bg-white/50 px-3 py-2 font-medium text-wine-700 transition-colors hover:bg-white/75"
          >
            {customSound ? 'Replace sound' : 'Upload sound'}
          </button>
          {customSound && (
            <button
              type="button"
              onClick={onRemove}
              className="rounded-full px-2.5 py-2 font-medium text-wine-500 transition-colors hover:bg-red-100/70 hover:text-red-700"
            >
              Remove
            </button>
          )}
          <button
            type="button"
            onClick={onTest}
            disabled={!prefs.enabled}
            className="rounded-full px-2.5 py-2 font-medium text-wine-600 transition-colors hover:bg-white/60 hover:text-wine-900 disabled:opacity-40"
          >
            Test
          </button>
        </div>

        <label className="mt-3 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-600">
          <span className="flex-shrink-0">Volume</span>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={volumePct}
            onChange={(event) => onVolume(Number(event.target.value) / 100)}
            disabled={!prefs.enabled}
            aria-label="Alarm volume"
            className="h-1.5 min-w-0 flex-1 cursor-pointer accent-wine-700 disabled:cursor-not-allowed disabled:opacity-40"
          />
          <span className="w-8 flex-shrink-0 text-right text-[11px] normal-case tracking-normal text-wine-700 tabular-nums">
            {volumePct}%
          </span>
        </label>

        {error && (
          <p role="alert" className="mt-2 text-[11px] font-medium text-red-700">
            {error}
          </p>
        )}
      </div>
    )
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 text-[11px]">
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={prefs.enabled}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/35 px-3 py-1.5 font-medium text-wine-700 transition-colors hover:bg-white/60"
        >
          <SpeakerIcon muted={!prefs.enabled} />
          {prefs.enabled ? 'Sound on' : 'Muted'}
        </button>

        <select
          value={prefs.tone}
          onChange={(event) => onTone(event.target.value)}
          disabled={!prefs.enabled}
          aria-label="Alarm sound"
          className="rounded-full border border-white/60 bg-white/35 px-2.5 py-1.5 font-medium text-wine-700 transition-colors hover:bg-white/60 disabled:opacity-40"
        >
          {TONES.map((tone) => (
            <option key={tone.id} value={tone.id}>
              {tone.label}
            </option>
          ))}
          {customSound && <option value="custom">My sound</option>}
        </select>

        <input
          ref={fileRef}
          type="file"
          accept="audio/*"
          onChange={onPick}
          className="hidden"
          aria-label="Upload a ringtone"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-full border border-white/60 bg-white/35 px-2.5 py-1.5 font-medium text-wine-700 transition-colors hover:bg-white/60"
        >
          {customSound ? 'Replace sound' : 'Upload sound'}
        </button>
        {customSound && (
          <button
            type="button"
            onClick={onRemove}
            className="rounded-full px-2 py-1.5 font-medium text-wine-500 transition-colors hover:bg-red-100/70 hover:text-red-700"
          >
            Remove
          </button>
        )}

        <button
          type="button"
          onClick={onTest}
          disabled={!prefs.enabled}
          className="rounded-full px-2.5 py-1.5 font-medium text-wine-600 transition-colors hover:bg-white/60 hover:text-wine-900 disabled:opacity-40"
        >
          Test
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-center text-[11px] font-medium text-red-700">
          {error}
        </p>
      )}
    </>
  )
}
