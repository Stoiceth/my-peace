const TOP_BULB =
  'M34 24 H166 C166 78 120 116 104 138 L104 146 H96 L96 138 C80 116 34 78 34 24 Z'
const BOTTOM_BULB =
  'M96 154 H104 L104 162 C120 184 166 222 166 276 H34 C34 222 80 184 96 162 Z'

/**
 * progress: 1 = full top bulb, 0 = empty top / full bottom.
 */
export default function Hourglass({ progress = 1, running = false, className = '' }) {
  const clamped = Math.min(1, Math.max(0, progress))
  const sandTop = clamped * 122
  const sandBottom = (1 - clamped) * 122
  const streamLength = Math.max(0, 276 - sandBottom - 150)

  return (
    <svg
      viewBox="0 0 200 300"
      className={className}
      role="img"
      aria-label="Hourglass"
    >
      <defs>
        <linearGradient id="hg-frame" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3c1b16" />
          <stop offset="34%" stopColor="#7a4632" />
          <stop offset="58%" stopColor="#5a2f24" />
          <stop offset="100%" stopColor="#2b120f" />
        </linearGradient>
        <linearGradient id="hg-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(255,252,244,0.34)" />
          <stop offset="45%" stopColor="rgba(255,252,244,0.12)" />
          <stop offset="100%" stopColor="rgba(255,252,244,0.05)" />
        </linearGradient>
        <linearGradient id="hg-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6e6c4" />
          <stop offset="100%" stopColor="#c8a672" />
        </linearGradient>
        <clipPath id="hg-top-clip">
          <path d={TOP_BULB} />
        </clipPath>
        <clipPath id="hg-bottom-clip">
          <path d={BOTTOM_BULB} />
        </clipPath>
      </defs>

      {/* Wooden frame */}
      <rect x="8" y="0" width="184" height="20" rx="6" fill="url(#hg-frame)" />
      <rect x="8" y="280" width="184" height="20" rx="6" fill="url(#hg-frame)" />
      <rect x="14" y="16" width="11" height="270" rx="5" fill="url(#hg-frame)" />
      <rect x="175" y="16" width="11" height="270" rx="5" fill="url(#hg-frame)" />
      <rect x="8" y="2" width="184" height="5" rx="2.5" fill="rgba(255,246,226,0.28)" />
      <rect x="8" y="282" width="184" height="4" rx="2" fill="rgba(255,246,226,0.14)" />

      {/* Glass */}
      <path d={TOP_BULB} fill="url(#hg-glass)" stroke="rgba(255,252,244,0.4)" strokeWidth="1.4" />
      <path d={BOTTOM_BULB} fill="url(#hg-glass)" stroke="rgba(255,252,244,0.4)" strokeWidth="1.4" />

      {/* Sand */}
      <g clipPath="url(#hg-top-clip)">
        <rect
          x="30"
          y={146 - sandTop}
          width="140"
          height={sandTop}
          fill="url(#hg-sand)"
          opacity="0.95"
        />
      </g>
      <g clipPath="url(#hg-bottom-clip)">
        <rect
          x="30"
          y={276 - sandBottom}
          width="140"
          height={sandBottom}
          fill="url(#hg-sand)"
          opacity="0.95"
        />
        {running && (
          <rect
            x="90"
            y="150"
            width="20"
            height={Math.max(0, streamLength - 10)}
            fill="url(#hg-sand)"
            opacity="0.3"
          />
        )}
      </g>

      {/* Falling grains */}
      {running && (
        <g fill="#f2e5c5">
          <circle cx="100" cy="142" r="1.6" opacity="0.9">
            <animate attributeName="cy" values="142;270" dur="1.1s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0.1" dur="1.1s" repeatCount="indefinite" />
          </circle>
          <circle cx="100" cy="150" r="1.3" opacity="0.7">
            <animate attributeName="cy" values="150;272" dur="1.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.7;0.05" dur="1.5s" repeatCount="indefinite" />
          </circle>
          <circle cx="100" cy="146" r="1.1" opacity="0.6">
            <animate attributeName="cy" values="146;268" dur="0.85s" repeatCount="indefinite" />
          </circle>
        </g>
      )}

      {/* Specular highlights */}
      <path
        d="M52 32 C52 74 82 106 96 128"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
      <path
        d="M52 268 C52 226 82 194 96 172"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.5"
      />
    </svg>
  )
}
