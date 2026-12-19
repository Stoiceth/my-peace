import { useCallback, useEffect, useState } from 'react'
import { SUBJECT_COLOR_IDS } from '../lib/study'

// Four arrays, all part of the cloud snapshot so Study Hub travels between
// devices with the rest of My Peace.
export const STUDY_STORAGE_KEYS = {
  subjects: 'agenda-study-subjects',
  tasks: 'agenda-study-tasks',
  cards: 'agenda-study-cards',
  notes: 'agenda-study-notes',
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function makeId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function text(value) {
  return typeof value === 'string' ? value.trim() : ''
}

function validDate(value) {
  return typeof value === 'string' && DATE_RE.test(value) ? value : null
}

function clampTarget(value) {
  const number = Number(value)
  if (!Number.isFinite(number)) return 3
  return Math.min(14, Math.max(1, Math.round(number)))
}

function normalizeSubject(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string') return null
  const name = text(raw.name)
  if (!name) return null
  return {
    id: raw.id,
    name,
    color: SUBJECT_COLOR_IDS.includes(raw.color) ? raw.color : SUBJECT_COLOR_IDS[0],
    targetSessions: clampTarget(raw.targetSessions),
    examDate: validDate(raw.examDate),
    examTitle: text(raw.examTitle),
    createdAt:
      typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  }
}

function normalizeTask(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string') return null
  const title = text(raw.title)
  if (!title) return null
  return {
    id: raw.id,
    subjectId: typeof raw.subjectId === 'string' ? raw.subjectId : '',
    title,
    dueDate: validDate(raw.dueDate),
    done: Boolean(raw.done),
    completedAt: typeof raw.completedAt === 'string' ? raw.completedAt : null,
    createdAt:
      typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  }
}

function normalizeCard(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string') return null
  const front = text(raw.front)
  const back = text(raw.back)
  if (!front || !back) return null
  return {
    id: raw.id,
    subjectId: typeof raw.subjectId === 'string' ? raw.subjectId : '',
    front,
    back,
    reviews: Number.isFinite(Number(raw.reviews))
      ? Math.max(0, Math.round(Number(raw.reviews)))
      : 0,
    knownCount: Number.isFinite(Number(raw.knownCount))
      ? Math.max(0, Math.round(Number(raw.knownCount)))
      : 0,
    lastReviewedAt:
      typeof raw.lastReviewedAt === 'string' ? raw.lastReviewedAt : null,
    createdAt:
      typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  }
}

function normalizeNote(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string') return null
  const body = text(raw.body)
  if (!body) return null
  return {
    id: raw.id,
    subjectId: typeof raw.subjectId === 'string' ? raw.subjectId : '',
    title: text(raw.title),
    body,
    createdAt:
      typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
  }
}

function readList(key, normalize) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalize).filter(Boolean)
  } catch {
    return []
  }
}

export function useStudyHub() {
  const [subjects, setSubjects] = useState(() =>
    readList(STUDY_STORAGE_KEYS.subjects, normalizeSubject)
  )
  const [tasks, setTasks] = useState(() =>
    readList(STUDY_STORAGE_KEYS.tasks, normalizeTask)
  )
  const [cards, setCards] = useState(() =>
    readList(STUDY_STORAGE_KEYS.cards, normalizeCard)
  )
  const [notes, setNotes] = useState(() =>
    readList(STUDY_STORAGE_KEYS.notes, normalizeNote)
  )

  useEffect(() => {
    try {
      localStorage.setItem(STUDY_STORAGE_KEYS.subjects, JSON.stringify(subjects))
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [subjects])

  useEffect(() => {
    try {
      localStorage.setItem(STUDY_STORAGE_KEYS.tasks, JSON.stringify(tasks))
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [tasks])

  useEffect(() => {
    try {
      localStorage.setItem(STUDY_STORAGE_KEYS.cards, JSON.stringify(cards))
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [cards])

  useEffect(() => {
    try {
      localStorage.setItem(STUDY_STORAGE_KEYS.notes, JSON.stringify(notes))
    } catch {
      // keep working in memory if storage is unavailable
    }
  }, [notes])

  const addSubject = useCallback((data) => {
    const name = text(data?.name)
    if (!name) return null
    const subject = {
      id: makeId('subject'),
      name,
      color: SUBJECT_COLOR_IDS.includes(data?.color)
        ? data.color
        : SUBJECT_COLOR_IDS[0],
      targetSessions: clampTarget(data?.targetSessions),
      examDate: validDate(data?.examDate),
      examTitle: text(data?.examTitle),
      createdAt: new Date().toISOString(),
    }
    setSubjects((prev) => [...prev, subject])
    return subject
  }, [])

  const updateSubject = useCallback((id, updates = {}) => {
    setSubjects((prev) =>
      prev.map((subject) => {
        if (subject.id !== id) return subject
        const name =
          updates.name !== undefined ? text(updates.name) : subject.name
        if (!name) return subject
        return {
          ...subject,
          name,
          color:
            updates.color !== undefined && SUBJECT_COLOR_IDS.includes(updates.color)
              ? updates.color
              : subject.color,
          targetSessions:
            updates.targetSessions !== undefined
              ? clampTarget(updates.targetSessions)
              : subject.targetSessions,
          examDate:
            updates.examDate !== undefined
              ? validDate(updates.examDate)
              : subject.examDate,
          examTitle:
            updates.examTitle !== undefined
              ? text(updates.examTitle)
              : subject.examTitle,
        }
      })
    )
  }, [])

  const deleteSubject = useCallback((id) => {
    setSubjects((prev) => prev.filter((subject) => subject.id !== id))
    setTasks((prev) => prev.filter((task) => task.subjectId !== id))
    setCards((prev) => prev.filter((card) => card.subjectId !== id))
    setNotes((prev) => prev.filter((note) => note.subjectId !== id))
  }, [])

  const addTask = useCallback((data) => {
    const title = text(data?.title)
    if (!title) return null
    const task = {
      id: makeId('study-task'),
      subjectId: typeof data?.subjectId === 'string' ? data.subjectId : '',
      title,
      dueDate: validDate(data?.dueDate),
      done: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
    }
    setTasks((prev) => [task, ...prev])
    return task
  }, [])

  const updateTask = useCallback((id, updates = {}) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task
        const title =
          updates.title !== undefined ? text(updates.title) : task.title
        if (!title) return task
        return {
          ...task,
          title,
          subjectId:
            updates.subjectId !== undefined ? updates.subjectId : task.subjectId,
          dueDate:
            updates.dueDate !== undefined
              ? validDate(updates.dueDate)
              : task.dueDate,
        }
      })
    )
  }, [])

  const toggleTask = useCallback((id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id
          ? {
              ...task,
              done: !task.done,
              completedAt: !task.done ? new Date().toISOString() : null,
            }
          : task
      )
    )
  }, [])

  const deleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id))
  }, [])

  const addCard = useCallback((data) => {
    const front = text(data?.front)
    const back = text(data?.back)
    if (!front || !back) return null
    const card = {
      id: makeId('card'),
      subjectId: typeof data?.subjectId === 'string' ? data.subjectId : '',
      front,
      back,
      reviews: 0,
      knownCount: 0,
      lastReviewedAt: null,
      createdAt: new Date().toISOString(),
    }
    setCards((prev) => [card, ...prev])
    return card
  }, [])

  const updateCard = useCallback((id, updates = {}) => {
    setCards((prev) =>
      prev.map((card) => {
        if (card.id !== id) return card
        const front =
          updates.front !== undefined ? text(updates.front) : card.front
        const back = updates.back !== undefined ? text(updates.back) : card.back
        if (!front || !back) return card
        return {
          ...card,
          front,
          back,
          subjectId:
            updates.subjectId !== undefined ? updates.subjectId : card.subjectId,
        }
      })
    )
  }, [])

  const deleteCard = useCallback((id) => {
    setCards((prev) => prev.filter((card) => card.id !== id))
  }, [])

  const reviewCard = useCallback((id, known) => {
    setCards((prev) =>
      prev.map((card) =>
        card.id === id
          ? {
              ...card,
              reviews: card.reviews + 1,
              knownCount: card.knownCount + (known ? 1 : 0),
              lastReviewedAt: new Date().toISOString(),
            }
          : card
      )
    )
  }, [])

  const addNote = useCallback((data) => {
    const body = text(data?.body)
    if (!body) return null
    const note = {
      id: makeId('study-note'),
      subjectId: typeof data?.subjectId === 'string' ? data.subjectId : '',
      title: text(data?.title),
      body,
      createdAt: new Date().toISOString(),
      updatedAt: null,
    }
    setNotes((prev) => [note, ...prev])
    return note
  }, [])

  const updateNote = useCallback((id, updates = {}) => {
    setNotes((prev) =>
      prev.map((note) => {
        if (note.id !== id) return note
        const body = updates.body !== undefined ? text(updates.body) : note.body
        if (!body) return note
        return {
          ...note,
          title: updates.title !== undefined ? text(updates.title) : note.title,
          body,
          subjectId:
            updates.subjectId !== undefined ? updates.subjectId : note.subjectId,
          updatedAt: new Date().toISOString(),
        }
      })
    )
  }, [])

  const deleteNote = useCallback((id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id))
  }, [])

  return {
    subjects,
    tasks,
    cards,
    notes,
    addSubject,
    updateSubject,
    deleteSubject,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    addCard,
    updateCard,
    deleteCard,
    reviewCard,
    addNote,
    updateNote,
    deleteNote,
  }
}
