export default function ReminderBell({ enabled, open = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-reminders-open="true"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-label="Deadline reminder settings"
      title="Deadline reminders"
      className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3.5 py-2 text-xs font-medium text-cream-100 backdrop-blur-md transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-cream-200/60"
    >
      <svg
        className="h-3.5 w-3.5"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M8 2.1a3.6 3.6 0 0 0-3.6 3.6v2.5L3.1 10.4h9.8L11.6 8.2V5.7A3.6 3.6 0 0 0 8 2.1Z"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M6.5 12.2a1.7 1.7 0 0 0 3 0"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
      <span>{enabled ? 'Reminders on' : 'Reminders off'}</span>
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          enabled ? 'bg-emerald-300' : 'bg-cream-200/50'
        }`}
      />
    </button>
  )
}
