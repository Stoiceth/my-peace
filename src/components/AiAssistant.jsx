import { useEffect, useRef, useState } from 'react'
import { isOverdue, todayStr } from '../hooks/useTasks'
import { getAssistantReply } from '../lib/agendaAI'
import { useBotName } from '../lib/profileContext'
import PixelHead from './PixelHead'

const QUICK_PROMPTS = [
  "What's due today?",
  'Plan my day',
  'Organize my notes',
  'Summarize my notes',
  'Read my notes',
  'What do you know about me?',
  'Motivate me',
]

let counter = 0
function nextId() {
  counter += 1
  return `msg-${Date.now()}-${counter}`
}

function welcome(tasks, today, name = '', botName = 'Stoiz') {
  const open = tasks.filter((task) => !task.completed)
  const due = open.filter((task) => task.dueDate === today).length
  const late = open.filter(isOverdue).length
  const hello = `Hi${name ? `, ${name}` : ''}, I'm ${botName}`

  if (!tasks.length) {
    return `${hello} — your agenda keeper. I can read your notes, organize them, and keep your day in view. What can I do for you?`
  }

  const bits = []
  if (due) bits.push(`${due} due today`)
  if (late) bits.push(`${late} overdue`)
  return `${hello} — your agenda keeper. ${
    bits.length ? `You have ${bits.join(' and ')}.` : 'Your agenda is clear.'
  } I can also read and organize your notes. Ask me anything.`
}

export default function AiAssistant({
  open,
  onClose,
  tasks,
  addTask,
  toggleTask,
  deleteTask,
  clearCompleted,
  notes = [],
  addNote,
  updateProfile,
  appContext = {},
  queued,
  onQueuedHandled,
}) {
  const today = todayStr()
  const botName = useBotName()
  const firstName = String(appContext.profile?.name ?? '')
    .trim()
    .split(/\s+/)[0] ?? ''
  const [messages, setMessages] = useState(() => [
    { id: 'welcome', role: 'ai', text: welcome(tasks, today, firstName, botName) },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const timers = useRef([])

  useEffect(() => {
    if (!open) return
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [
            {
              id: 'welcome',
              role: 'ai',
              text: welcome(tasks, today, firstName, botName),
            },
          ]
        : prev
    )
  }, [open, tasks, today, firstName, botName])

  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, typing, open])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    if (!open || !queued) return
    send(queued.text)
    onQueuedHandled?.()
  }, [open, queued])

  useEffect(() => {
    return () => timers.current.forEach((timer) => clearTimeout(timer))
  }, [])

  function applyAction(action) {
    if (!action) return
    if (action.type === 'add') addTask(action.task)
    else if (action.type === 'toggle') toggleTask(action.id)
    else if (action.type === 'delete') deleteTask(action.id)
    else if (action.type === 'clearCompleted') clearCompleted()
    else if (action.type === 'addNote') addNote?.(action.note)
    else if (action.type === 'addTasks')
      action.tasks.forEach((task) => addTask(task))
    else if (action.type === 'updateProfile') updateProfile?.(action.profile)
  }

  function send(raw) {
    const text = raw.trim()
    if (!text || typing) return

    setInput('')
    setMessages((prev) => [...prev, { id: nextId(), role: 'user', text }])

    const result = getAssistantReply(text, tasks, today, notes, appContext)
    applyAction(result.action)
    setTyping(true)

    const timer = setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: 'ai', text: result.message },
      ])
      setTyping(false)
    }, 520)
    timers.current.push(timer)
  }

  function handleSubmit(event) {
    event.preventDefault()
    send(input)
  }

  return (
    <aside
      aria-label={`${botName}, the agenda assistant`}
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-x-3 bottom-20 top-3 z-50 flex flex-col overflow-hidden rounded-[1.75rem] border border-white/25 bg-wine-950/85 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] backdrop-blur-2xl transition-all duration-300 md:inset-x-auto md:bottom-4 md:right-4 md:top-4 md:w-[23rem] ${
        open
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-4 opacity-0 md:translate-x-6 md:translate-y-0'
      }`}
    >
      <header className="flex items-start justify-between gap-3 border-b border-white/10 p-4">
        <div className="flex items-center gap-3">
          <PixelHead size={44} talking={typing} />
          <div>
            <p className="font-pixel text-[10px] leading-relaxed text-cream-100">
              {botName.toUpperCase()}
            </p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.22em] text-cream-200/50">
              Agenda keeper · local
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close assistant"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-cream-200/70 transition-colors hover:bg-white/10 hover:text-cream-100"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 14 14" fill="none">
            <path
              d="M3 3l8 8M11 3l-8 8"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </header>

      <div ref={scrollRef} className="scroll-wine flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-end gap-2 ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {message.role === 'ai' && <PixelHead size={26} />}
            <div
              className={`max-w-[84%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                message.role === 'user'
                  ? 'rounded-br-md bg-gradient-to-br from-wine-500 to-wine-700 text-cream-50 shadow-[0_10px_24px_-14px_rgba(0,0,0,0.9)]'
                  : 'rounded-bl-md border border-white/10 bg-cream-100/10 text-cream-100'
              }`}
            >
              {message.text}
            </div>
          </div>
        ))}

        {typing && (
          <div className="flex items-end gap-2">
            <PixelHead size={26} talking />
            <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-white/10 bg-cream-100/10 px-3 py-3">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cream-200/70" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cream-200/70 [animation-delay:120ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cream-200/70 [animation-delay:240ms]" />
            </div>
          </div>
        )}
      </div>

      <div className="scroll-wine flex flex-wrap gap-1.5 px-4 pb-3">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => send(prompt)}
            disabled={typing}
            className="whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] text-cream-200/80 transition-colors hover:bg-white/10 hover:text-cream-100 disabled:opacity-40"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1 pl-4 transition-colors focus-within:border-white/35">
          <input
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder={`Ask ${botName} about your day…`}
            aria-label={`Message ${botName}, the agenda assistant`}
            className="min-w-0 flex-1 bg-transparent text-sm text-cream-100 placeholder:text-cream-200/40 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || typing}
            aria-label="Send message"
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-wine-400 to-wine-600 text-cream-50 transition-all hover:from-wine-300 hover:to-wine-500 disabled:opacity-40"
          >
            <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
              <path
                d="M8 13V3M4 7l4-4 4 4"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
        <p className="mt-2 px-2 text-[9px] uppercase tracking-[0.16em] text-cream-200/35">
          Reads this browser&apos;s task list · nothing leaves it
        </p>
      </form>
    </aside>
  )
}
