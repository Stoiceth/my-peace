import { useHead } from '../lib/profileContext'

const EYE = '#d8dbde'
const PUPIL = '#3b3b3f'
const MOUTH = '#8d5a3c'

function Face({ hair, skin, style }) {
  const cap = style === 'buzz' ? 0.3125 : 0.375
  return (
    <g transform="matrix(44,22,0,48,16,34)">
      <rect width="1" height="1" fill={skin.skin} />
      {/* Hair cap and fringe */}
      <rect width="1" height={cap} fill={hair.base} />
      <rect x="0" y={cap} width="0.1875" height="0.125" fill={hair.base} />
      <rect x="0.8125" y={cap} width="0.1875" height="0.125" fill={hair.base} />
      <rect x="0" y="0.5" width="0.125" height="0.125" fill={hair.base} />
      <rect x="0.875" y="0.5" width="0.125" height="0.125" fill={hair.base} />
      {style !== 'buzz' && (
        <>
          <rect x="0" y="0.625" width="0.0625" height="0.0625" fill={hair.base} />
          <rect x="0.9375" y="0.625" width="0.0625" height="0.0625" fill={hair.base} />
        </>
      )}

      {style === 'bob' && (
        <>
          <rect x="0" y="0.625" width="0.1875" height="0.25" fill={hair.base} />
          <rect x="0.8125" y="0.625" width="0.1875" height="0.25" fill={hair.base} />
          <rect x="0.0625" y="0.4375" width="0.125" height="0.0625" fill={hair.top} opacity="0.9" />
        </>
      )}

      {style === 'long' && (
        <>
          <rect x="0" y="0.625" width="0.125" height="0.3125" fill={hair.base} />
          <rect x="0.875" y="0.625" width="0.125" height="0.3125" fill={hair.base} />
          <rect x="0.125" y="0.625" width="0.0625" height="0.25" fill={hair.side} />
          <rect x="0.8125" y="0.625" width="0.0625" height="0.25" fill={hair.side} />
        </>
      )}

      {style === 'curly' && (
        <>
          <rect x="0.1875" y="0.375" width="0.0625" height="0.0625" fill={hair.top} />
          <rect x="0.3125" y="0.3125" width="0.0625" height="0.0625" fill={hair.top} />
          <rect x="0.4375" y="0.375" width="0.0625" height="0.0625" fill={hair.top} />
          <rect x="0.5625" y="0.3125" width="0.0625" height="0.0625" fill={hair.top} />
          <rect x="0.6875" y="0.375" width="0.0625" height="0.0625" fill={hair.top} />
          <rect x="0.0625" y="0.5625" width="0.0625" height="0.0625" fill={hair.base} />
          <rect x="0.875" y="0.5625" width="0.0625" height="0.0625" fill={hair.base} />
        </>
      )}

      {/* Hair shine */}
      <rect x="0.125" y="0.0625" width="0.1875" height="0.0625" fill={hair.top} opacity="0.85" />
      <rect x="0.6875" y="0.125" width="0.125" height="0.0625" fill={hair.top} opacity="0.6" />
      {/* Eyes */}
      <rect x="0.1875" y="0.5625" width="0.1875" height="0.1875" fill={EYE} />
      <rect x="0.625" y="0.5625" width="0.1875" height="0.1875" fill={EYE} />
      <rect x="0.25" y="0.625" width="0.0625" height="0.0625" fill={PUPIL} />
      <rect x="0.6875" y="0.625" width="0.0625" height="0.0625" fill={PUPIL} />
      {/* Nose + mouth */}
      <rect x="0.46875" y="0.75" width="0.0625" height="0.0625" fill={skin.shadow} />
      <rect x="0.375" y="0.875" width="0.25" height="0.0625" fill={MOUTH} opacity="0.8" />
      {/* Cheek light */}
      <rect x="0.0625" y="0.5625" width="0.0625" height="0.25" fill={skin.light} opacity="0.45" />
      <rect x="0.875" y="0.625" width="0.0625" height="0.25" fill={skin.shadow} opacity="0.35" />
    </g>
  )
}

export default function PixelHead({
  size = 40,
  talking = false,
  className = '',
  bare = false,
  style: styleProp,
  hair: hairProp,
  skin: skinProp,
}) {
  const head = useHead()
  const style = styleProp ?? head.style
  const hair = hairProp ?? head.hair
  const skin = skinProp ?? head.skin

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
          <rect width="1" height="1" fill={hair.top} />
          <rect x="0.125" y="0.0625" width="0.375" height="0.125" fill={hair.base} opacity="0.8" />
          <rect x="0.625" y="0.25" width="0.25" height="0.125" fill={hair.side} opacity="0.8" />
          {style === 'bun' && (
            <>
              <rect x="0.3125" y="0.25" width="0.375" height="0.375" fill={hair.base} />
              <rect x="0.375" y="0.3125" width="0.125" height="0.125" fill={hair.top} />
            </>
          )}
        </g>

        {/* Right face */}
        <g transform="matrix(44,-22,0,48,60,56)">
          <rect width="1" height="1" fill={hair.side} />
          {style === 'long' ? (
            <rect x="0" y="0.125" width="0.25" height="0.875" fill={hair.base} opacity="0.9" />
          ) : style === 'bob' ? (
            <rect x="0.0625" y="0.125" width="0.125" height="0.625" fill={hair.base} opacity="0.9" />
          ) : (
            <rect x="0.0625" y="0.125" width="0.0625" height="0.5" fill={hair.base} opacity="0.9" />
          )}
        </g>

        {/* Front (left) face */}
        <Face hair={hair} skin={skin} style={style} />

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
