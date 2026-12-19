import { subjectColor } from '../lib/study'

// Small shared pieces for the Study Hub so the plan, cards and notes tabs
// speak the same visual language.

export const ICON_BTN =
  'rounded-full p-1.5 text-wine-500 transition-colors hover:bg-white/60 hover:text-wine-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50'

export const DANGER_ICON_BTN =
  'rounded-full p-1.5 text-wine-500 transition-colors hover:bg-red-100/70 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50'

export function SubjectDot({ color, className = 'h-2 w-2' }) {
  const entry = typeof color === 'string' ? subjectColor(color) : color
  return (
    <span
      aria-hidden="true"
      className={`flex-shrink-0 rounded-full ${className}`}
      style={{ backgroundColor: entry.hex }}
    />
  )
}

export function SubjectChip({ subject, className = '' }) {
  if (!subject) return null
  const color = subjectColor(subject.color)
  return (
    <span
      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold text-wine-800 ${className}`}
      style={{
        borderColor: `${color.hex}33`,
        backgroundColor: `${color.hex}14`,
      }}
    >
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
        style={{ backgroundColor: color.hex }}
      />
      <span className="truncate">{subject.name}</span>
    </span>
  )
}

export function SubjectSelect({
  subjects,
  value,
  onChange,
  ariaLabel = 'Subject',
  placeholder = 'No subject',
  className = '',
}) {
  const selected = subjects.some((subject) => subject.id === value) ? value : ''
  return (
    <select
      value={selected}
      onChange={(event) => onChange(event.target.value)}
      aria-label={ariaLabel}
      className={`field ${className}`}
    >
      <option value="">{placeholder}</option>
      {subjects.map((subject) => (
        <option key={subject.id} value={subject.id}>
          {subject.name}
        </option>
      ))}
    </select>
  )
}

export function ProgressBar({ value, max, color, className = '', delay = 0 }) {
  const safeMax = Math.max(1, Number(max) || 0)
  const pct = Math.max(0, Math.min(100, ((Number(value) || 0) / safeMax) * 100))
  return (
    <div
      className={`h-1.5 w-full overflow-hidden rounded-full bg-wine-600/10 ${className}`}
    >
      <div
        className={`fx-seg h-full rounded-full ${color ? '' : 'bg-wine-600/75'}`}
        style={{
          width: `${pct}%`,
          ...(color ? { backgroundColor: color } : {}),
          '--fx-delay': `${delay}ms`,
        }}
      />
    </div>
  )
}

export function ConfirmButtons({
  onCancel,
  onConfirm,
  cancelLabel = 'Keep',
  confirmLabel = 'Delete',
}) {
  return (
    <span className="inline-flex items-center gap-1">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-full px-2.5 py-1.5 text-[11px] font-medium text-wine-600 transition-colors hover:bg-white/60"
      >
        {cancelLabel}
      </button>
      <button
        type="button"
        onClick={onConfirm}
        className="rounded-full bg-red-700 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-red-800"
      >
        {confirmLabel}
      </button>
    </span>
  )
}

export function EmptyState({ title, hint, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-dashed border-wine-400/30 bg-white/20 px-4 py-7 text-center ${className}`}
    >
      <p className="font-serif text-lg italic leading-snug text-wine-800/80">
        {title}
      </p>
      {hint && <p className="mt-1.5 text-xs text-wine-600">{hint}</p>}
    </div>
  )
}
