import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'

const FLOAT_CLASSES = ['animate-float-a', 'animate-float-b', 'animate-float-c']

export default function Motivation({
  images,
  addImage,
  updateCaption,
  deleteImage,
  error,
  quotes,
  addQuote,
  removeQuote,
  resetQuotes,
  hiddenCount,
  embedded = false,
}) {
  const [draft, setDraft] = useState('')
  const [lightboxId, setLightboxId] = useState(null)
  const [captionDraft, setCaptionDraft] = useState('')
  const fileRef = useRef(null)

  const active = images.find((image) => image.id === lightboxId) ?? null

  function submitQuote(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    addQuote(text)
    setDraft('')
  }

  async function handleFiles(event) {
    const files = Array.from(event.target.files ?? [])
    for (const file of files) {
      await addImage({ file })
    }
    event.target.value = ''
  }

  function openImage(image) {
    setLightboxId(image.id)
    setCaptionDraft(image.caption)
  }

  return (
    <div>
      {!embedded && (
        <header className="fx-stagger mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.4em] text-cream-200/70">
              Motivation
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold leading-none tracking-tight text-cream-100 sm:text-5xl">
              Reasons to keep going
            </h1>
            <p className="mt-3 max-w-xl text-sm text-cream-200/80">
              A wall of small reminders and the faces behind them. Add your own
              words, or a photo of the people who make the work worth it.
            </p>
          </div>
        </header>
      )}

      <section className="glass fx-stagger mb-6 rounded-[1.75rem] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-wine-900">
            Floating words
          </h2>
          <div className="flex items-center gap-3">
            {hiddenCount > 0 && (
              <button
                type="button"
                onClick={resetQuotes}
                className="text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-500 transition-colors hover:text-wine-900"
              >
                Restore {hiddenCount}
              </button>
            )}
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-600">
              {quotes.length} notes
            </span>
          </div>
        </div>

        <div className="relative mt-4 flex flex-wrap gap-3">
          {quotes.map((quote, index) => (
            <figure
              key={quote.id}
              className={`group relative w-full rounded-2xl border px-4 py-3 shadow-[0_18px_30px_-24px_rgba(58,0,12,0.6)] sm:w-[calc(50%-0.375rem)] lg:w-[calc(33.333%-0.5rem)] ${
                index % 3 === 0
                  ? 'border-white/70 bg-[#fbf3de]/90'
                  : index % 3 === 1
                    ? 'border-white/60 bg-[#f7e3dd]/85'
                    : 'border-white/60 bg-[#f0e6cf]/85'
              } ${FLOAT_CLASSES[index % FLOAT_CLASSES.length]}`}
              style={{
                transform: `rotate(${((index % 3) - 1) * 1.1}deg)`,
                animationDelay: `${(index % 4) * 700}ms`,
              }}
            >
              <blockquote
                className="fx-rise font-serif text-[15px] italic leading-snug text-wine-900"
                style={{ '--fx-delay': `${Math.min(index, 6) * 60}ms` }}
              >
                “{quote.text}”
              </blockquote>
              <figcaption
                className="fx-rise mt-2 flex items-center justify-between gap-2"
                style={{ '--fx-delay': `${Math.min(index, 6) * 60 + 60}ms` }}
              >
                <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-wine-500">
                  {quote.author}
                </span>
                <button
                  type="button"
                  onClick={() => removeQuote(quote.id)}
                  aria-label="Remove quote"
                  title="Remove quote"
                  className="rounded-full p-1 text-wine-400 opacity-60 transition-all hover:bg-white/50 hover:text-red-700 group-hover:opacity-100"
                >
                  <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M2.5 2.5l7 7M9.5 2.5l-7 7"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </figcaption>
            </figure>
          ))}
        </div>

        <form onSubmit={submitQuote} className="mt-4 flex gap-2">
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Add a line that keeps you going…"
            aria-label="New quote"
            className="field min-w-0 flex-1 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="btn-wine flex-shrink-0 px-4 py-2 text-xs font-semibold"
          >
            Float it
          </button>
        </form>
      </section>

      <section className="glass fx-stagger rounded-[1.75rem] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-semibold text-wine-900">
              Our people
            </h2>
            <p className="mt-1 text-xs text-wine-700">
              The class, the team, the ones who cheer you on.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="rounded-full border border-wine-600/25 bg-wine-600/10 px-4 py-2 text-xs font-semibold text-wine-800 transition-colors hover:bg-wine-600/20"
          >
            Add photo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFiles}
            className="hidden"
            aria-label="Upload photos"
          />
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-xl border border-red-300/60 bg-red-100/70 px-3 py-2 text-xs text-red-800">
            {error}
          </p>
        )}

        {images.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-wine-400/30 bg-white/20 px-4 py-12 text-center">
            <p className="font-serif text-lg italic text-wine-800">
              No photos yet.
            </p>
            <p className="mt-1 text-xs text-wine-600">
              Add your class picture, a team photo, or a place that reminds you
              why you are working.
            </p>
          </div>
        ) : (
          <div className="fx-stagger mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((image) => (
              <button
                key={image.id}
                type="button"
                onClick={() => openImage(image)}
                className="group relative overflow-hidden rounded-2xl border border-white/60 text-left shadow-[0_16px_30px_-22px_rgba(58,0,12,0.7)]"
              >
                <img
                  src={image.src}
                  alt={image.caption || 'Motivation photo'}
                  className="h-32 w-full object-cover transition-transform duration-500 sm:h-40 group-hover:scale-105"
                />
                {image.caption && (
                  <span className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-wine-950/80 to-transparent px-2.5 pb-2 pt-6 text-[11px] font-medium text-cream-100">
                    {image.caption}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </section>

      {active &&
        createPortal(
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Photo"
          >
          <button
            type="button"
            aria-label="Close photo"
            onClick={() => setLightboxId(null)}
            className="absolute inset-0 bg-wine-950/75 backdrop-blur-md"
          />
          <div className="glass animate-day-zoom relative w-full max-w-lg overflow-hidden rounded-[1.75rem]">
            <img
              src={active.src}
              alt={active.caption || 'Motivation photo'}
              className="max-h-[60vh] w-full object-contain bg-wine-950/20"
            />
            <div className="p-4">
              <label className="flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-wine-700">
                Caption
                <input
                  value={captionDraft}
                  onChange={(event) => setCaptionDraft(event.target.value)}
                  placeholder="Why this picture matters"
                  className="field py-2 text-sm tracking-normal"
                />
              </label>
              <div className="mt-3 flex flex-wrap justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    deleteImage(active.id)
                    setLightboxId(null)
                  }}
                  className="rounded-full px-3 py-2 text-xs font-medium text-red-700 transition-colors hover:bg-red-100/60"
                >
                  Remove photo
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLightboxId(null)}
                    className="rounded-full px-3 py-2 text-xs font-medium text-wine-600 hover:bg-white/50"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateCaption(active.id, captionDraft)
                      setLightboxId(null)
                    }}
                    className="btn-wine px-4 py-2 text-xs font-semibold"
                  >
                    Save caption
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </div>
  )
}
