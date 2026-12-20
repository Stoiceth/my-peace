import { useEffect, useState } from 'react'
import PocketWatch from './PocketWatch'

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])
  return now
}

// A vintage pocket watch hanging from the top of the app on every view. From
// xl up it hangs from the viewport in the reserved right margin; on narrower
// screens it rides in-flow as a compact masthead so it never covers controls.
export default function HangingClock() {
  const now = useNow()
  const label = `Hanging pocket watch showing ${now.toLocaleTimeString(
    undefined,
    { hour: 'numeric', minute: '2-digit' }
  )}`

  return (
    <>
      <div className="pointer-events-none select-none xl:hidden">
        <div className="mx-auto flex max-w-6xl justify-end px-4">
          <div
            role="img"
            aria-label={label}
            className="pocket-watch-sway w-[84px] sm:w-[100px]"
          >
            <PocketWatch
              compact
              now={now}
              className="block h-auto w-full drop-shadow-[0_16px_14px_rgba(43,0,8,0.45)]"
            />
          </div>
        </div>
      </div>

      <div
        role="img"
        aria-label={label}
        className="pocket-watch-sway pointer-events-none fixed right-4 top-0 z-20 hidden w-[150px] select-none xl:block"
      >
        <PocketWatch
          now={now}
          className="block h-auto w-full drop-shadow-[0_22px_18px_rgba(43,0,8,0.48)]"
        />
      </div>
    </>
  )
}
