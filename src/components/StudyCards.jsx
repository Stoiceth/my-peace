import { useMemo, useState } from 'react'
import { subjectColor } from '../lib/study'
import { PencilIcon, TrashIcon } from './StudyHubIcons'
import {
  ConfirmButtons,
  DANGER_ICON_BTN,
  EmptyState,
  ICON_BTN,
  ProgressBar,
  SubjectChip,
  SubjectSelect,
} from './StudyBits'

export default function StudyCards({
  cards,
  subjects,
  addCard,
  updateCard,
  deleteCard,
  reviewCard,
}) {
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [subjectId, setSubjectId] = useState('')

  const [deckId, setDeckId] = useState('all')
  const [editingCardId, setEditingCardId] = useState(null)
  const [editCard, setEditCard] = useState(null)
  const [confirmCardId, setConfirmCardId] = useState(null)

  const [review, setReview] = useState(null)

  const subjectById = useMemo(
    () => new Map(subjects.map((subject) => [subject.id, subject])),
    [subjects]
  )

  const decks = useMemo(() => {
    const bySubject = subjects
      .map((subject) => ({
        id: subject.id,
        label: subject.name,
        color: subjectColor(subject.color).hex,
        count: cards.filter((card) => card.subjectId === subject.id).length,
      }))
      .filter((deck) => deck.count > 0)
    const generalCount = cards.filter(
      (card) => !subjectById.has(card.subjectId)
    ).length
    return [
      { id: 'all', label: 'All cards', color: null, count: cards.length },
      ...bySubject,
      ...(generalCount > 0
        ? [{ id: 'none', label: 'General', color: null, count: generalCount }]
        : []),
    ]
  }, [cards, subjects, subjectById])

  const activeDeckId = decks.some((deck) => deck.id === deckId)
    ? deckId
    : 'all'
  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0]

  const filtered = useMemo(() => {
    if (activeDeckId === 'all') return cards
    if (activeDeckId === 'none') {
      return cards.filter((card) => !subjectById.has(card.subjectId))
    }
    return cards.filter((card) => card.subjectId === activeDeckId)
  }, [cards, activeDeckId, subjectById])

  const sortedFiltered = useMemo(
    () =>
      [...filtered].sort((a, b) =>
        String(b.createdAt).localeCompare(String(a.createdAt))
      ),
    [filtered]
  )

  function submitCard(event) {
    event.preventDefault()
    const trimmedFront = front.trim()
    const trimmedBack = back.trim()
    if (!trimmedFront || !trimmedBack) return
    addCard({
      front: trimmedFront,
      back: trimmedBack,
      subjectId: subjectById.has(subjectId) ? subjectId : '',
    })
    setFront('')
    setBack('')
    setSubjectId('')
  }

  function startEditCard(card) {
    setEditingCardId(card.id)
    setEditCard({
      front: card.front,
      back: card.back,
      subjectId: subjectById.has(card.subjectId) ? card.subjectId : '',
    })
    setConfirmCardId(null)
  }

  function cancelEditCard() {
    setEditingCardId(null)
    setEditCard(null)
  }

  function saveEditCard(event, id) {
    event.preventDefault()
    if (!editCard || !editCard.front.trim() || !editCard.back.trim()) return
    updateCard(id, {
      front: editCard.front,
      back: editCard.back,
      subjectId: subjectById.has(editCard.subjectId)
        ? editCard.subjectId
        : '',
    })
    cancelEditCard()
  }

  function startReview() {
    const list = [...filtered].sort((a, b) => {
      const aRate = a.reviews > 0 ? a.knownCount / a.reviews : -1
      const bRate = b.reviews > 0 ? b.knownCount / b.reviews : -1
      if (aRate !== bRate) return aRate - bRate
      return String(a.createdAt).localeCompare(String(b.createdAt))
    })
    if (!list.length) return
    setReview({
      ids: list.map((card) => card.id),
      index: 0,
      flipped: false,
      known: 0,
      done: false,
      deckLabel: activeDeck.label,
    })
  }

  function flipCard() {
    setReview((prev) =>
      prev && !prev.done ? { ...prev, flipped: !prev.flipped } : prev
    )
  }

  function answerCard(known) {
    if (!review || review.done) return
    const cardId = review.ids[review.index]
    if (!cardId) return
    reviewCard(cardId, known)
    const nextIndex = review.index + 1
    setReview({
      ...review,
      index: nextIndex,
      flipped: false,
      known: review.known + (known ? 1 : 0),
      done: nextIndex >= review.ids.length,
    })
  }

  if (review) {
    const card =
      !review.done && cards.find((entry) => entry.id === review.ids[review.index])
    return (
      <section className="glass fx-stagger rounded-[1.75rem] p-5 sm:p-7">
        {review.done ? (
          <div className="px-2 py-8 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-wine-600">
              Review complete
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-wine-900">
              Deck reviewed
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-wine-700">
              You marked {review.known} of {review.ids.length} card
              {review.ids.length === 1 ? '' : 's'} as known.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={startReview}
                className="btn-wine px-5 py-2.5 text-sm font-semibold"
              >
                Review again
              </button>
              <button
                type="button"
                onClick={() => setReview(null)}
                className="rounded-full border border-white/60 bg-white/40 px-4 py-2.5 text-sm font-medium text-wine-700 transition-colors hover:bg-white/65"
              >
                Back to cards
              </button>
            </div>
          </div>
        ) : card ? (
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-wine-600">
                  Review · {review.deckLabel}
                </p>
                <p className="mt-1.5 text-xs text-wine-600">
                  Card {review.index + 1} of {review.ids.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReview(null)}
                className="rounded-full border border-white/60 bg-white/40 px-3.5 py-2 text-xs font-semibold text-wine-700 transition-colors hover:bg-white/65"
              >
                Close review
              </button>
            </div>

            <ProgressBar
              className="mt-3"
              value={review.index}
              max={review.ids.length}
            />

            <div
              className="flip-card mx-auto mt-5 w-full max-w-2xl"
              data-flipped={review.flipped ? 'true' : 'false'}
            >
              <button
                type="button"
                onClick={flipCard}
                aria-label={review.flipped ? 'Show question' : 'Show answer'}
                className="flip-inner relative block h-[17rem] w-full rounded-[1.5rem] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-wine-600/50 sm:h-[19rem]"
              >
                <span className="flip-face scroll-wine absolute inset-0 flex overflow-y-auto rounded-[1.5rem] border border-white/70 bg-gradient-to-br from-cream-50 to-cream-200 px-6 py-8 text-center text-wine-900 shadow-[0_26px_50px_-30px_rgba(58,0,12,0.65)]">
                  <span className="m-auto flex max-w-full flex-col items-center gap-3">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-wine-500">
                      Question
                    </span>
                    <span className="break-words font-serif text-2xl font-semibold leading-snug sm:text-3xl">
                      {card.front}
                    </span>
                    <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-wine-400">
                      Tap to flip
                    </span>
                  </span>
                </span>
                <span className="flip-face flip-back scroll-wine absolute inset-0 flex overflow-y-auto rounded-[1.5rem] border border-white/20 bg-gradient-to-br from-wine-600 to-wine-800 px-6 py-8 text-center text-cream-100 shadow-[0_26px_50px_-26px_rgba(43,0,8,0.9)]">
                  <span className="m-auto flex max-w-full flex-col items-center gap-3">
                    <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-cream-200/70">
                      Answer
                    </span>
                    <span className="break-words text-base font-medium leading-relaxed sm:text-lg">
                      {card.back}
                    </span>
                  </span>
                </span>
              </button>
            </div>

            <p className="mt-3 text-center text-[11px] text-wine-500">
              {review.flipped
                ? 'How did it feel?'
                : 'Try to answer before you flip.'}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {!review.flipped ? (
                <button
                  type="button"
                  onClick={flipCard}
                  className="btn-wine px-6 py-2.5 text-sm font-semibold"
                >
                  Reveal answer
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => answerCard(false)}
                    className="rounded-full border border-wine-600/25 bg-white/50 px-5 py-2.5 text-sm font-semibold text-wine-800 transition-colors hover:bg-white/75"
                  >
                    Still learning
                  </button>
                  <button
                    type="button"
                    onClick={() => answerCard(true)}
                    className="btn-wine px-6 py-2.5 text-sm font-semibold"
                  >
                    Got it
                  </button>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="py-8 text-center">
            <p className="text-sm text-wine-700">
              This card is no longer in your deck.
            </p>
            <button
              type="button"
              onClick={() => setReview(null)}
              className="btn-wine mt-4 px-5 py-2.5 text-sm font-semibold"
            >
              Back to cards
            </button>
          </div>
        )}
      </section>
    )
  }

  return (
    <div>
      <form
        onSubmit={submitCard}
        className="glass fx-stagger mb-5 rounded-[1.75rem] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-wine-900">
            New card
          </h2>
          <span className="text-[10px] uppercase tracking-[0.14em] text-wine-500">
            Ask · answer
          </span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-600">
            Front · question
            <textarea
              value={front}
              onChange={(event) => setFront(event.target.value)}
              placeholder="What do you want to remember?"
              aria-label="Card front"
              rows={2}
              maxLength={400}
              className="field resize-y py-2 font-sans text-sm normal-case leading-relaxed tracking-normal"
            />
          </label>
          <label className="flex flex-col gap-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-wine-600">
            Back · answer
            <textarea
              value={back}
              onChange={(event) => setBack(event.target.value)}
              placeholder="The answer in your own words."
              aria-label="Card back"
              rows={2}
              maxLength={800}
              className="field resize-y py-2 font-sans text-sm normal-case leading-relaxed tracking-normal"
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <SubjectSelect
            subjects={subjects}
            value={subjectId}
            onChange={setSubjectId}
            ariaLabel="Card subject"
            placeholder="No subject"
            className="min-w-[8rem] flex-1 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={!front.trim() || !back.trim()}
            className="btn-wine px-5 py-2 text-xs font-semibold"
          >
            Add card
          </button>
        </div>
      </form>

      <section className="glass fx-stagger rounded-[1.75rem] p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold leading-none text-wine-900">
              Your decks
            </h2>
            <p className="mt-1.5 text-xs text-wine-700">
              {filtered.length} card{filtered.length === 1 ? '' : 's'} ready to
              review
            </p>
          </div>
          <button
            type="button"
            onClick={startReview}
            disabled={!filtered.length}
            className="btn-wine px-5 py-2 text-xs font-semibold"
          >
            Review deck
          </button>
        </div>

        {cards.length > 0 && (
          <div
            className="fx-stagger mt-3 flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filter cards by subject"
          >
            {decks.map((deck) => {
              const active = activeDeckId === deck.id
              return (
                <button
                  key={deck.id}
                  type="button"
                  onClick={() => {
                    setDeckId(deck.id)
                    cancelEditCard()
                    setConfirmCardId(null)
                  }}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${
                    active
                      ? 'bg-gradient-to-b from-wine-600 to-wine-800 text-cream-100 shadow-[0_8px_18px_-8px_rgba(58,0,12,0.8),inset_0_1px_0_rgba(255,255,255,0.2)]'
                      : 'border border-white/60 bg-white/35 text-wine-700 hover:bg-white/60'
                  }`}
                >
                  {deck.color && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: deck.color }}
                    />
                  )}
                  {deck.label}
                  <span
                    className={`text-[10px] ${
                      active ? 'text-cream-200/80' : 'text-wine-500/70'
                    }`}
                  >
                    {deck.count}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {sortedFiltered.length === 0 ? (
          <EmptyState
            className="mt-4"
            title={
              cards.length ? 'No cards in this deck yet.' : 'No cards yet.'
            }
            hint={
              cards.length
                ? 'Add one above with this subject.'
                : 'Write the first question above.'
            }
          />
        ) : (
          <ul className="fx-stagger mt-4 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {sortedFiltered.map((card) => {
              const subject = subjectById.get(card.subjectId)
              const editing = editingCardId === card.id
              const preview = card.front.slice(0, 40)
              return (
                <li
                  key={card.id}
                  className="min-w-0 rounded-2xl border border-white/60 bg-white/35 p-3.5"
                >
                  {editing && editCard ? (
                    <form
                      onSubmit={(event) => saveEditCard(event, card.id)}
                      className="space-y-2"
                    >
                      <textarea
                        value={editCard.front}
                        onChange={(event) =>
                          setEditCard((prev) => ({
                            ...prev,
                            front: event.target.value,
                          }))
                        }
                        aria-label="Edit card front"
                        rows={2}
                        maxLength={400}
                        className="field resize-y py-1.5 text-sm"
                      />
                      <textarea
                        value={editCard.back}
                        onChange={(event) =>
                          setEditCard((prev) => ({
                            ...prev,
                            back: event.target.value,
                          }))
                        }
                        aria-label="Edit card back"
                        rows={3}
                        maxLength={800}
                        className="field resize-y py-1.5 text-sm leading-relaxed"
                      />
                      <SubjectSelect
                        subjects={subjects}
                        value={editCard.subjectId}
                        onChange={(next) =>
                          setEditCard((prev) => ({
                            ...prev,
                            subjectId: next,
                          }))
                        }
                        ariaLabel="Edit card subject"
                        placeholder="No subject"
                        className="py-1.5 text-sm"
                      />
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={cancelEditCard}
                          className="rounded-full px-3 py-1.5 text-[11px] font-medium text-wine-600 transition-colors hover:bg-white/60"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={
                            !editCard.front.trim() || !editCard.back.trim()
                          }
                          className="btn-wine px-4 py-1.5 text-[11px] font-semibold"
                        >
                          Save card
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 flex-1 break-words text-xs font-semibold leading-relaxed text-wine-900">
                          {card.front}
                        </p>
                        <div className="flex flex-shrink-0 items-center gap-0.5">
                          {confirmCardId === card.id ? (
                            <ConfirmButtons
                              onCancel={() => setConfirmCardId(null)}
                              onConfirm={() => {
                                deleteCard(card.id)
                                setConfirmCardId(null)
                                if (editingCardId === card.id) {
                                  cancelEditCard()
                                }
                              }}
                            />
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditCard(card)}
                                aria-label={`Edit card ${preview}`}
                                title="Edit card"
                                className={ICON_BTN}
                              >
                                <PencilIcon />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCardId(card.id)}
                                aria-label={`Delete card ${preview}`}
                                title="Delete card"
                                className={DANGER_ICON_BTN}
                              >
                                <TrashIcon />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <p className="mt-2 whitespace-pre-line break-words rounded-xl bg-white/35 px-3 py-2 text-[11px] leading-relaxed text-wine-700">
                        {card.back}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                          {subject ? (
                            <SubjectChip subject={subject} />
                          ) : (
                            <span className="text-[10px] uppercase tracking-[0.12em] text-wine-400">
                              General
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] font-medium text-wine-500">
                          {card.reviews
                            ? `${card.knownCount} / ${card.reviews} known`
                            : 'New'}
                        </span>
                      </div>
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
