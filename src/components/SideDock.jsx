import PixelHead from './PixelHead'
import { useBotName } from '../lib/profileContext'

function HomeIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="none">
      <path
        d="M3 8.6L10 3l7 5.6V16a1.4 1.4 0 01-1.4 1.4h-3.2v-4.5H8.6v4.5H4.4A1.4 1.4 0 013 16V8.6z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function GridIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="none">
      <rect
        x="2.5"
        y="3.5"
        width="15"
        height="14"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M2.5 7.8h15M6.9 2.2v3M13.1 2.2v3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function NotesIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="none">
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

function HeartIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="none">
      <path
        d="M10 16.6s-6.4-3.9-6.4-8.1a3.7 3.7 0 016.4-2.5 3.7 3.7 0 016.4 2.5c0 4.2-6.4 8.1-6.4 8.1z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function HourglassIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="none">
      <path
        d="M5 2.5h10M5 17.5h10M5.5 2.5v2.2c0 2 4.5 3.6 4.5 5.3s-4.5 3.3-4.5 5.3v2.2M14.5 2.5v2.2c0 2-4.5 3.6-4.5 5.3s4.5 3.3 4.5 5.3v2.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M7.6 4.6h4.8L10 7.4 7.6 4.6z" fill="currentColor" opacity="0.6" />
    </svg>
  )
}

function PersonIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="6.5" r="3.2" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M3.8 17.2c.6-3.3 3.1-5.2 6.2-5.2s5.6 1.9 6.2 5.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ChartIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="none">
      <path
        d="M3 17V3M3 17h14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M6.5 13.5v-3M10 13.5V7M13.5 13.5v-5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function AdminIcon() {
  return (
    <svg className="h-[18px] w-[18px]" viewBox="0 0 20 20" fill="none">
      <path
        d="M10 2.4l6.2 2.3v4.7c0 3.7-2.5 6.5-6.2 8.4-3.7-1.9-6.2-4.7-6.2-8.4V4.7L10 2.4z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="8.3" r="1.9" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M6.8 13.4c.5-1.5 1.7-2.4 3.2-2.4s2.7.9 3.2 2.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

const NAV = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'agenda', label: 'Agenda', icon: GridIcon },
  { id: 'notes', label: 'Notes', icon: NotesIcon },
  { id: 'motivation', label: 'Motivation', icon: HeartIcon },
  { id: 'focus', label: 'Focus timer', icon: HourglassIcon },
  { id: 'insights', label: 'Insights', icon: ChartIcon },
  { id: 'profile', label: 'Your profile', icon: PersonIcon },
]

function DockButton({ label, onClick, active, children, delay = 0, compact = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-current={active ? 'page' : undefined}
      style={{ animationDelay: `${delay}ms` }}
      className={`animate-dock-item flex items-center justify-center rounded-full transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/60 sm:h-11 sm:w-11 ${
        compact ? 'h-8 w-8' : 'h-9 w-9'
      } ${
        active
          ? 'bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_10px_22px_-10px_rgba(58,0,12,0.8),inset_0_1px_0_rgba(255,255,255,0.22)]'
          : 'text-wine-700 hover:bg-white/60'
      }`}
    >
      {children}
    </button>
  )
}

export default function SideDock({
  view,
  onNavigate,
  onAssistant,
  assistantOpen,
  showAdmin = false,
}) {
  const botName = useBotName()
  const buttonCount = NAV.length + (showAdmin ? 1 : 0)
  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-3 left-1/2 z-40 -translate-x-1/2 xl:bottom-auto xl:left-4 xl:top-1/2 xl:-translate-x-0 xl:-translate-y-1/2"
    >
      <div className="glass animate-dock-in flex flex-row items-center gap-0 rounded-full p-1 sm:gap-1 sm:p-1.5 xl:flex-col">
        {NAV.map(({ id, label, icon: Icon }, index) => (
          <DockButton
            key={id}
            label={label}
            onClick={() => onNavigate(id)}
            active={view === id}
            delay={80 + index * 55}
            compact={showAdmin}
          >
            <Icon />
          </DockButton>
        ))}
        {showAdmin && (
          <DockButton
            label="Admin"
            onClick={() => onNavigate('admin')}
            active={view === 'admin'}
            delay={80 + NAV.length * 55}
            compact
          >
            <AdminIcon />
          </DockButton>
        )}
        <span
          aria-hidden="true"
          className="mx-0.5 h-6 w-px bg-wine-600/15 xl:mx-0 xl:my-0.5 xl:h-px xl:w-6"
        />
        <DockButton
          label={`Chat with ${botName}`}
          onClick={onAssistant}
          active={assistantOpen}
          delay={80 + buttonCount * 55}
          compact={showAdmin}
        >
          <PixelHead size={24} />
        </DockButton>
      </div>
    </nav>
  )
}
