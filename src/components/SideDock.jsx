import PixelHead from './PixelHead'
import { useBotName } from '../lib/profileContext'
import { JournalIcon } from './JournalIcons'
import {
  CardsIcon,
  FocusIcon,
  PlanIcon,
  StudyIcon,
  StudyNotesIcon,
} from './StudyHubIcons'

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
  // Notes and Motivation share one dock entry; the section itself switches
  // between the two boards with a glass toolbar.
  {
    id: 'journal',
    label: 'Notes & Motivation',
    icon: JournalIcon,
    views: ['notes', 'motivation'],
  },
  { id: 'insights', label: 'Insights', icon: ChartIcon },
  { id: 'profile', label: 'Your profile', icon: PersonIcon },
]

// Study Hub is its own universe with its own dock, so the main dock keeps a
// single entry for it, tucked under Home on the vertical layout.
const STUDY_ENTRY = { id: 'study', label: 'Study Hub', icon: StudyIcon }
const HOME_ENTRY = NAV[0]

const STUDY_TABS = [
  { id: 'plan', label: 'Plan', icon: PlanIcon },
  { id: 'focus', label: 'Focus', icon: FocusIcon },
  { id: 'cards', label: 'Cards', icon: CardsIcon },
  { id: 'notes', label: 'Notes', icon: StudyNotesIcon },
]

// Home and Study Hub travel as a horizontal pair. The active universe sits
// first, so the two exchange places on every switch between dimensions. On
// the vertical dock the second one floats beside the pill in its own glass
// capsule, revealed on hover; the dock itself never changes width.
function HomeStudyPair({ view, onNavigate, compact = false }) {
  const entries =
    view === 'study'
      ? [STUDY_ENTRY, HOME_ENTRY]
      : [HOME_ENTRY, STUDY_ENTRY]
  const [primary, secondary] = entries
  const PrimaryIcon = primary.icon
  const SecondaryIcon = secondary.icon
  return (
    <div className="group/pair relative flex items-center">
      <DockButton
        label={primary.label}
        onClick={() => onNavigate(primary.id)}
        active
        compact={compact}
      >
        <PrimaryIcon />
      </DockButton>
      <div className="max-w-12 overflow-hidden opacity-100 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none xl:pointer-events-none xl:absolute xl:left-full xl:top-1/2 xl:ml-2 xl:max-w-none xl:-translate-x-2 xl:-translate-y-1/2 xl:scale-75 xl:overflow-visible xl:opacity-0 xl:group-hover/pair:pointer-events-auto xl:group-hover/pair:translate-x-0 xl:group-hover/pair:scale-100 xl:group-hover/pair:opacity-100 xl:group-focus-within/pair:pointer-events-auto xl:group-focus-within/pair:translate-x-0 xl:group-focus-within/pair:scale-100 xl:group-focus-within/pair:opacity-100">
        <div className="study-satellite flex pl-1">
          <DockButton
            label={secondary.label}
            onClick={() => onNavigate(secondary.id)}
            delay={120}
            compact={compact}
          >
            <SecondaryIcon />
          </DockButton>
        </div>
      </div>
    </div>
  )
}

const DOCK_POSITION =
  'fixed bottom-3 left-1/2 z-40 -translate-x-1/2 xl:bottom-auto xl:left-4 xl:top-1/2 xl:-translate-x-0 xl:-translate-y-1/2'
const DOCK_SHELL =
  'glass animate-dock-in flex flex-row items-center gap-0 rounded-full p-1 sm:gap-1 sm:p-1.5 xl:flex-col'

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

function DockDivider() {
  return (
    <span
      aria-hidden="true"
      className="mx-0.5 h-6 w-px bg-wine-600/15 xl:mx-0 xl:my-0.5 xl:h-px xl:w-6"
    />
  )
}

export default function SideDock({
  view,
  onNavigate,
  onAssistant,
  assistantOpen,
  showAdmin = false,
  studyTab = 'plan',
  onStudyTab,
}) {
  const botName = useBotName()

  // Study Hub is a separate universe: same dock language, its own entries.
  if (view === 'study') {
    return (
      <nav aria-label="Study Hub navigation" className={DOCK_POSITION}>
        <div className={DOCK_SHELL}>
          <HomeStudyPair view={view} onNavigate={onNavigate} />
          {STUDY_TABS.map(({ id, label, icon: Icon }, index) => (
            <DockButton
              key={id}
              label={label}
              onClick={() => onStudyTab?.(id)}
              active={studyTab === id}
              delay={135 + index * 55}
            >
              <Icon />
            </DockButton>
          ))}
          <DockDivider />
          <DockButton
            label={`Chat with ${botName}`}
            onClick={onAssistant}
            active={assistantOpen}
            delay={135 + STUDY_TABS.length * 55}
          >
            <PixelHead size={24} />
          </DockButton>
        </div>
      </nav>
    )
  }

  const buttonCount = NAV.length + 1 + (showAdmin ? 1 : 0)
  return (
    <nav aria-label="Main navigation" className={DOCK_POSITION}>
      <div className={DOCK_SHELL}>
        {NAV.map(({ id, label, icon: Icon, views }, index) => {
          if (id === 'home') {
            return (
              <HomeStudyPair
                key="home-study"
                view={view}
                onNavigate={onNavigate}
                compact={showAdmin}
              />
            )
          }
          return (
            <DockButton
              key={id}
              label={label}
              onClick={() => onNavigate(id)}
              active={views ? views.includes(view) : view === id}
              delay={80 + index * 55}
              compact={showAdmin}
            >
              <Icon />
            </DockButton>
          )
        })}
        {showAdmin && (
          <DockButton
            label="Admin"
            onClick={() => onNavigate('admin')}
            active={view === 'admin'}
            delay={80 + (NAV.length + 1) * 55}
            compact
          >
            <AdminIcon />
          </DockButton>
        )}
        <DockDivider />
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
