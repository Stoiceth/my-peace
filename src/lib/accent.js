// The wine palette lives in index.css as CSS variables, so the whole app can
// be recolored at runtime by overriding them. We keep each shade's original
// saturation and lightness (that is the theme's character) and only swap the
// hue for the one the person picked.

const WINE = {
  50: '#fdf3f5',
  100: '#f3dde2',
  200: '#e3bcc6',
  300: '#c98b9c',
  400: '#ad5c72',
  500: '#8d2b47',
  600: '#75162e',
  700: '#550b18',
  800: '#47010f',
  900: '#3a000c',
  950: '#2b0008',
}

export const ACCENT_PRESETS = [
  { label: 'Wine', color: '#75162e' },
  { label: 'Rose', color: '#a03a62' },
  { label: 'Plum', color: '#6d2b74' },
  { label: 'Forest', color: '#2f5d3a' },
  { label: 'Ocean', color: '#1f4e63' },
  { label: 'Amber', color: '#8a5a12' },
]

function hexToRgb(hex) {
  const value = String(hex).replace('#', '')
  const full =
    value.length === 3
      ? value
          .split('')
          .map((char) => char + char)
          .join('')
      : value
  const number = Number.parseInt(full, 16)
  if (!Number.isFinite(number) || full.length !== 6) return null
  return {
    r: (number >> 16) & 255,
    g: (number >> 8) & 255,
    b: number & 255,
  }
}

function rgbToHex({ r, g, b }) {
  const to = (value) => Math.round(value).toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`
}

export function hexToHsl(hex) {
  const rgb = hexToRgb(hex)
  if (!rgb) return { h: 0, s: 0, l: 0 }
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return { h: 0, s: 0, l }
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6
  else if (max === g) h = ((b - r) / d + 2) / 6
  else h = ((r - g) / d + 4) / 6
  return { h: h * 360, s, l }
}

function hslToHex(h, s, l) {
  const hue = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = l - c / 2
  let rgb
  if (hue < 60) rgb = [c, x, 0]
  else if (hue < 120) rgb = [x, c, 0]
  else if (hue < 180) rgb = [0, c, x]
  else if (hue < 240) rgb = [0, x, c]
  else if (hue < 300) rgb = [x, 0, c]
  else rgb = [c, 0, x]
  return rgbToHex({
    r: (rgb[0] + m) * 255,
    g: (rgb[1] + m) * 255,
    b: (rgb[2] + m) * 255,
  })
}

export function applyAccent(color) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const meta = document.querySelector('meta[name="theme-color"]')
  if (!color) {
    Object.keys(WINE).forEach((shade) =>
      root.style.removeProperty(`--color-wine-${shade}`)
    )
    if (meta) meta.setAttribute('content', WINE[900])
    return
  }
  const { h } = hexToHsl(color)
  Object.entries(WINE).forEach(([shade, original]) => {
    const { s, l } = hexToHsl(original)
    root.style.setProperty(`--color-wine-${shade}`, hslToHex(h, s, l))
  })
  if (meta) meta.setAttribute('content', accentShade(color, 900))
}

// Preview a shade of the accent without touching the page.
export function accentShade(color, shade = 600) {
  if (!color) return WINE[shade]
  const { h } = hexToHsl(color)
  const { s, l } = hexToHsl(WINE[shade])
  return hslToHex(h, s, l)
}
