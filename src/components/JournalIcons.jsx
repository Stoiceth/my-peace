// Icons shared by the Notes & Motivation dock entry and its in-section switch.

export function NotesIcon({ className = 'h-[18px] w-[18px]' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M4.5 2.5h8L16.5 6.5v11H4.5a1.5 1.5 0 01-1.5-1.5v-12a1.5 1.5 0 011.5-1.5z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 2.5v4h4M6.5 10.5h7M6.5 13.5h4.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function HeartIcon({ className = 'h-[18px] w-[18px]' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 16.6s-6.4-3.9-6.4-8.1a3.7 3.7 0 016.4-2.5 3.7 3.7 0 016.4 2.5c0 4.2-6.4 8.1-6.4 8.1z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function JournalIcon({ className = 'h-[18px] w-[18px]' }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M4.7 2.5h7.2l3.6 3.6v9.8a1.6 1.6 0 01-1.6 1.6H4.7A1.6 1.6 0 013.1 15.9V4.1a1.6 1.6 0 011.6-1.6z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M11.7 2.6v3.7h3.8"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 14.1s-2.35-1.45-2.35-3a1.38 1.38 0 012.35-.9 1.38 1.38 0 012.35.9c0 1.55-2.35 3-2.35 3z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </svg>
  )
}
