import { useId } from 'react'

const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']

function polar(cx, cy, radius, degrees) {
  const radians = ((degrees - 90) * Math.PI) / 180
  return [cx + radius * Math.cos(radians), cy + radius * Math.sin(radians)]
}

function cubicPoint(p0, p1, p2, p3, t) {
  const u = 1 - t
  return {
    x:
      u * u * u * p0.x +
      3 * u * u * t * p1.x +
      3 * u * t * t * p2.x +
      t * t * t * p3.x,
    y:
      u * u * u * p0.y +
      3 * u * u * t * p1.y +
      3 * u * t * t * p2.y +
      t * t * t * p3.y,
  }
}

// Lay chain links along a curved cubic path (anchored to the top right) and
// turn each link to follow the tangent. This keeps the chain from running
// straight through the page text.
function curveLinks(points) {
  const samples = 120
  const along = [0]
  let previous = cubicPoint(...points, 0)
  let total = 0
  for (let i = 1; i <= samples; i += 1) {
    const point = cubicPoint(...points, i / samples)
    total += Math.hypot(point.x - previous.x, point.y - previous.y)
    along.push(total)
    previous = point
  }

  return {
    length: total,
    at(distance) {
      const target = Math.max(0, Math.min(total, distance))
      let index = 1
      while (index < along.length - 1 && along[index] < target) index += 1
      const segment = Math.max(along[index] - along[index - 1], 0.0001)
      const t = (index - 1 + (target - along[index - 1]) / segment) / samples
      const point = cubicPoint(...points, t)
      const before = cubicPoint(...points, Math.max(0, t - 0.004))
      const after = cubicPoint(...points, Math.min(1, t + 0.004))
      return {
        ...point,
        angle: (Math.atan2(after.y - before.y, after.x - before.x) * 180) / Math.PI,
      }
    },
  }
}

// A vintage brass pocket watch hanging from a curved linked chain. It keeps
// live time with hour, minute and second hands. The watch hangs outside the
// alarm panel, while the round alarm dial stays inside the box.
export default function PocketWatch({
  now = new Date(),
  compact = false,
  className = '',
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const id = (name) => `pw-${uid}-${name}`

  const s = compact ? 0.75 : 1
  const cx = compact ? 56 : 74
  const cy = compact ? 110 : 216
  const R = 64 * s
  const dialR = 52 * s
  const vbW = compact ? 128 : 170
  const vbH = Math.ceil(cy + R + 6)

  const caseTop = cy - R
  const crownTop = caseTop - 22 * s
  const crownW = 28 * s
  const crownH = 13 * s
  const neckW = 16 * s
  const bowR = 11.5 * s
  const bowY = crownTop - bowR + 1.6 * s
  const bowTop = bowY - bowR

  // Chain links follow a right-hand arc from the page edge down into the bow.
  // The start sits above the top edge so the chain appears to enter the page
  // from outside.
  const anchorX = cx + 86 * s
  const chainStart = compact ? -3 : -4
  const chainEnd = bowTop + 1 * s
  const span = chainEnd - chainStart
  const chain = curveLinks([
    { x: anchorX, y: chainStart },
    { x: anchorX + 2 * s, y: chainStart + span * 0.42 },
    { x: cx, y: chainStart + span * 0.55 },
    { x: cx, y: chainEnd },
  ])
  const spacing = 12.4 * s
  const chainCount = Math.max(3, Math.round(chain.length / spacing) + 1)
  const links = Array.from({ length: chainCount }, (_, index) => {
    const link = chain.at((chain.length * index) / (chainCount - 1))
    return {
      ...link,
      rotation: link.angle - 90,
      front: index % 2 === 0,
    }
  })

  const numR = 38.5 * s
  const numFont = 12 * s
  const hourLen = 25.5 * s
  const minuteLen = 37.5 * s
  const secondLen = 43.5 * s

  const hours = now.getHours() % 12
  const minutes = now.getMinutes()
  const seconds = now.getSeconds()
  const hourDeg = hours * 30 + minutes * 0.5
  const minuteDeg = minutes * 6 + seconds * 0.1
  const secondDeg = seconds * 6

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      className={className}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id('gold')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe7a8" />
          <stop offset="0.28" stopColor="#d9a94d" />
          <stop offset="0.54" stopColor="#96652a" />
          <stop offset="0.75" stopColor="#e8c477" />
          <stop offset="1" stopColor="#a9782f" />
        </linearGradient>
        <linearGradient id={id('goldLight')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3c8" />
          <stop offset="0.5" stopColor="#e6bf6d" />
          <stop offset="1" stopColor="#a1722c" />
        </linearGradient>
        <linearGradient id={id('bezel')} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#7e531c" />
          <stop offset="0.35" stopColor="#d5a64a" />
          <stop offset="0.62" stopColor="#f7e1a1" />
          <stop offset="0.82" stopColor="#b07f33" />
          <stop offset="1" stopColor="#6d4516" />
        </linearGradient>
        <radialGradient id={id('dial')} cx="42%" cy="36%" r="78%">
          <stop offset="0" stopColor="#fffef9" />
          <stop offset="0.52" stopColor="#fbf4e2" />
          <stop offset="0.84" stopColor="#f0e3c6" />
          <stop offset="1" stopColor="#dfcba2" />
        </radialGradient>
        <linearGradient id={id('chain')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7a501b" />
          <stop offset="0.35" stopColor="#f3d88f" />
          <stop offset="0.65" stopColor="#c4933f" />
          <stop offset="1" stopColor="#684112" />
        </linearGradient>
        <linearGradient id={id('bow')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0bd" />
          <stop offset="0.45" stopColor="#ca993f" />
          <stop offset="1" stopColor="#7a501b" />
        </linearGradient>
        <radialGradient id={id('glass')} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.62" />
          <stop offset="0.65" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Curved chain: alternating face-on and edge-on links follow the curve */}
      <g>
        {links.map((link, index) => {
          const rx = (link.front ? 4.9 * s : 2.5 * s)
          const ry = 8.7 * s
          const turn = `rotate(${link.rotation.toFixed(2)} ${link.x.toFixed(2)} ${link.y.toFixed(2)})`
          return (
            <g key={index} data-chain-link="true">
              <ellipse
                cx={link.x}
                cy={link.y}
                rx={rx}
                ry={ry}
                transform={turn}
                fill="none"
                stroke="#57370e"
                strokeWidth={3.2 * s}
              />
              <ellipse
                cx={link.x}
                cy={link.y}
                rx={rx}
                ry={ry}
                transform={turn}
                fill="none"
                stroke={`url(#${id('chain')})`}
                strokeWidth={2 * s}
              />
            </g>
          )
        })}
      </g>

      {/* Bow (ring at the top of the watch) */}
      <circle
        cx={cx}
        cy={bowY}
        r={bowR}
        fill="none"
        stroke="#5c3a10"
        strokeWidth={6.4 * s}
      />
      <circle
        cx={cx}
        cy={bowY}
        r={bowR}
        fill="none"
        stroke={`url(#${id('bow')})`}
        strokeWidth={4.2 * s}
      />

      {/* Neck + crown */}
      <rect
        x={cx - neckW / 2}
        y={caseTop - 9 * s}
        width={neckW}
        height={12 * s}
        rx={3 * s}
        fill={`url(#${id('gold')})`}
        stroke="#5f3c10"
        strokeWidth={0.8 * s}
      />
      <rect
        x={cx - crownW / 2}
        y={crownTop}
        width={crownW}
        height={crownH}
        rx={5 * s}
        fill={`url(#${id('goldLight')})`}
        stroke="#5f3c10"
        strokeWidth={0.9 * s}
      />
      {[-1.05, -0.35, 0.35, 1.05].map((offset) => (
        <line
          key={offset}
          x1={cx + offset * 8 * s}
          y1={crownTop + 2.4 * s}
          x2={cx + offset * 8 * s}
          y2={crownTop + crownH - 2.4 * s}
          stroke="#7d531d"
          strokeWidth={0.9 * s}
          strokeLinecap="round"
          opacity="0.6"
        />
      ))}

      {/* Case and bezel */}
      <circle
        cx={cx}
        cy={cy}
        r={R}
        fill={`url(#${id('gold')})`}
        stroke="#5c390f"
        strokeWidth={1.1 * s}
      />
      <circle
        cx={cx}
        cy={cy}
        r={R - 2.6 * s}
        fill="none"
        stroke={`url(#${id('goldLight')})`}
        strokeWidth={2.6 * s}
        opacity="0.92"
      />
      <circle
        cx={cx}
        cy={cy}
        r={R - 5.2 * s}
        fill={`url(#${id('bezel')})`}
        stroke="#7b501c"
        strokeWidth={0.9 * s}
      />
      <circle
        cx={cx}
        cy={cy}
        r={R - 7.6 * s}
        fill="none"
        stroke="#5f3a0e"
        strokeWidth={0.7 * s}
        strokeDasharray={`${0.9 * s} ${2.3 * s}`}
        opacity="0.55"
      />

      {/* Dial face */}
      <circle
        cx={cx}
        cy={cy}
        r={dialR}
        fill={`url(#${id('dial')})`}
        stroke="#5b3910"
        strokeWidth={1.2 * s}
      />
      <circle
        cx={cx}
        cy={cy}
        r={dialR - 1.5 * s}
        fill="none"
        stroke="#b6873f"
        strokeWidth={0.8 * s}
        opacity="0.6"
      />

      {/* Minute track */}
      <g>
        {Array.from({ length: 60 }, (_, index) => {
          const major = index % 5 === 0
          const [x1, y1] = polar(
            cx,
            cy,
            dialR - (major ? 2.6 * s : 2.2 * s),
            index * 6
          )
          const [x2, y2] = polar(
            cx,
            cy,
            dialR - (major ? 7 * s : 4.6 * s),
            index * 6
          )
          return (
            <line
              key={index}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={major ? '#54101f' : '#7b2a3c'}
              strokeWidth={(major ? 1.25 : 0.6) * s}
              strokeLinecap="round"
              opacity={major ? 0.82 : 0.42}
            />
          )
        })}
      </g>

      {/* Roman numerals */}
      <g>
        {ROMAN.map((label, index) => {
          const [x, y] = polar(cx, cy, numR, index * 30)
          return (
            <text
              key={label}
              x={x}
              y={y + numFont * 0.36}
              textAnchor="middle"
              fontFamily='"Cormorant Garamond", "Playfair Display", Georgia, serif'
              fontSize={numFont}
              fontWeight="600"
              fill="#40101a"
              opacity="0.88"
            >
              {label}
            </text>
          )
        })}
      </g>

      {/* Tiny maker's mark under XII */}
      <text
        x={cx}
        y={cy - dialR * 0.47}
        textAnchor="middle"
        fontFamily='"Cormorant Garamond", Georgia, serif'
        fontSize={3.8 * s}
        fontWeight="600"
        letterSpacing={1.1 * s}
        fill="#6f3a2a"
        opacity="0.72"
      >
        MY PEACE
      </text>

      {/* Hour hand */}
      <g transform={`rotate(${hourDeg} ${cx} ${cy})`}>
        <path
          d={`M ${cx} ${cy - hourLen}
              L ${cx + 4.5 * s} ${cy - hourLen * 0.56}
              L ${cx + 1.7 * s} ${cy + 7 * s}
              L ${cx - 1.7 * s} ${cy + 7 * s}
              L ${cx - 4.5 * s} ${cy - hourLen * 0.56} Z`}
          fill="#2d1017"
          stroke="#180509"
          strokeWidth={0.6 * s}
          strokeLinejoin="round"
        />
      </g>

      {/* Minute hand */}
      <g transform={`rotate(${minuteDeg} ${cx} ${cy})`}>
        <path
          d={`M ${cx} ${cy - minuteLen}
              L ${cx + 3.3 * s} ${cy - minuteLen * 0.58}
              L ${cx + 1.2 * s} ${cy + 8 * s}
              L ${cx - 1.2 * s} ${cy + 8 * s}
              L ${cx - 3.3 * s} ${cy - minuteLen * 0.58} Z`}
          fill="#2d1017"
          stroke="#180509"
          strokeWidth={0.55 * s}
          strokeLinejoin="round"
        />
      </g>

      {/* Second hand */}
      <g transform={`rotate(${secondDeg} ${cx} ${cy})`}>
        <line
          x1={cx}
          y1={cy + 10.5 * s}
          x2={cx}
          y2={cy - secondLen}
          stroke="#8d2b47"
          strokeWidth={1.2 * s}
          strokeLinecap="round"
        />
        <circle cx={cx} cy={cy + 10.5 * s} r={2.2 * s} fill="#8d2b47" />
        <circle
          cx={cx}
          cy={cy - secondLen + 2.8 * s}
          r={1.5 * s}
          fill="none"
          stroke="#8d2b47"
          strokeWidth={0.9 * s}
        />
      </g>

      {/* Center pin */}
      <circle
        cx={cx}
        cy={cy}
        r={4.4 * s}
        fill={`url(#${id('goldLight')})`}
        stroke="#5b3910"
        strokeWidth={0.9 * s}
      />
      <circle cx={cx} cy={cy} r={1.7 * s} fill="#5b1a24" />

      {/* Subtle glass reflection above the hands */}
      <ellipse
        cx={cx - dialR * 0.22}
        cy={cy - dialR * 0.4}
        rx={dialR * 0.62}
        ry={dialR * 0.3}
        fill={`url(#${id('glass')})`}
        transform={`rotate(-24 ${cx} ${cy})`}
        opacity="0.55"
      />
    </svg>
  )
}
