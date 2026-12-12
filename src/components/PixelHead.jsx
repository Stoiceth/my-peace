const HAIR = '#1c1319'
const HAIR_TOP = '#2b1f27'
const HAIR_SIDE = '#140d12'
const SKIN = '#d9a97d'
const SKIN_SHADOW = '#c08a5f'
const EYE = '#d8dbde'
const PUPIL = '#3b3b3f'
const MOUTH = '#8d5a3c'

function Face() {
  return (
    <g transform="matrix(44,22,0,48,16,34)">
      <rect width="1" height="1" fill={SKIN} />
      {/* Hair cap and fringe */}
      <rect width="1" height="0.375" fill={HAIR} />
      <rect x="0" y="0.375" width="0.1875" height="0.125" fill={HAIR} />
      <rect x="0.8125" y="0.375" width="0.1875" height="0.125" fill={HAIR} />
      <rect x="0" y="0.5" width="0.125" height="0.125" fill={HAIR} />
      <rect x="0.875" y="0.5" width="0.125" height="0.125" fill={HAIR} />
      <rect x="0" y="0.625" width="0.0625" height="0.0625" fill={HAIR} />
      <rect x="0.9375" y="0.625" width="0.0625" height="0.0625" fill={HAIR} />
      {/* Hair shine */}
      <rect x="0.125" y="0.0625" width="0.1875" height="0.0625" fill={HAIR_TOP} opacity="0.85" />
      <rect x="0.6875" y="0.125" width="0.125" height="0.0625" fill={HAIR_TOP} opacity="0.6" />
      {/* Eyes */}
      <rect x="0.1875" y="0.5625" width="0.1875" height="0.1875" fill={EYE} />
      <rect x="0.625" y="0.5625" width="0.1875" height="0.1875" fill={EYE} />
      <rect x="0.25" y="0.625" width="0.0625" height="0.0625" fill={PUPIL} />
      <rect x="0.6875" y="0.625" width="0.0625" height="0.0625" fill={PUPIL} />
      {/* Nose + mouth */}
      <rect x="0.46875" y="0.75" width="0.0625" height="0.0625" fill={SKIN_SHADOW} />
      <rect x="0.375" y="0.875" width="0.25" height="0.0625" fill={MOUTH} opacity="0.8" />
      {/* Cheek light */}
      <rect x="0.0625" y="0.5625" width="0.0625" height="0.25" fill="#e6bd92" opacity="0.45" />
      <rect x="0.875" y="0.625" width="0.0625" height="0.25" fill={SKIN_SHADOW} opacity="0.35" />
    </g>
  )
}

export default function PixelHead({
  size = 40,
  talking = false,
  className = '',
  bare = false,
}) {
  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex flex-shrink-0 items-center justify-center ${
        bare
          ? ''
          : `rounded-full bg-gradient-to-br from-wine-500/60 via-wine-700/60 to-wine-950/80 ring-1 ring-white/20 ${
              talking ? 'animate-head-bob' : ''
            }`
      } ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className="drop-shadow-[0_6px_8px_rgba(0,0,0,0.4)]"
      >
        {/* Top face */}
        <g transform="matrix(44,22,44,-22,16,34)">
          <rect width="1" height="1" fill={HAIR_TOP} />
          <rect x="0.125" y="0.0625" width="0.375" height="0.125" fill="#3b2a34" opacity="0.8" />
          <rect x="0.625" y="0.25" width="0.25" height="0.125" fill="#241a21" opacity="0.8" />
        </g>

        {/* Right face */}
        <g transform="matrix(44,-22,0,48,60,56)">
          <rect width="1" height="1" fill={HAIR_SIDE} />
          <rect x="0.0625" y="0.125" width="0.0625" height="0.5" fill="#241a21" opacity="0.9" />
        </g>

        {/* Front (left) face */}
        <Face />

        {/* Edges */}
        <polygon
          points="16,34 60,12 104,34 60,56"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="0.7"
        />
        <polygon
          points="16,34 60,56 60,104 16,82"
          fill="none"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth="0.7"
        />
        <polygon
          points="60,56 104,34 104,82 60,104"
          fill="none"
          stroke="rgba(0,0,0,0.3)"
          strokeWidth="0.7"
        />
      </svg>
    </span>
  )
}
