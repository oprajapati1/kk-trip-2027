// Colour tokens for KK's app: a muted pastel look in light (warm cream) and dark (deep plum) mode.
// `primary` is the soft rose accent for the current mode; each city's own colour is `cityColor`.
// Text rules: `text` for headings, `body` for descriptions, `muted` for small supporting text
// (all ≥ 4.5:1 on `background` and `card`).
import { PHASES } from '../data/trip'

const NAV_FULL = ['today', 'overview', 'checklist', 'budget', 'journal']

const PALETTES = {
  light: {
    background: '#F3EEE8', card: '#FBF8F4', border: '#E6DCD3',
    text: '#3E2A31', body: '#4F3F44', muted: '#6E5A60',
    chipBg: '#EDE4DC', chipText: '#5E4A50', tipBg: '#F2E9DD', tipText: '#6B4E2A',
    primary: '#9B4F66', onPrimary: '#FFFFFF', accentBg: '#EEDDE2',
    danger: '#A8423F', success: '#4E7A45', warning: '#8F6420', info: '#3F6585',
    glassBackground: 'rgba(243,238,232,0.94)', scrim: 'rgba(62,42,49,0.35)',
    mapStyle: 'mapbox://styles/mapbox/light-v11',
  },
  dark: {
    background: '#221C21', card: '#2E262C', border: '#3D3339',
    text: '#F1E7EA', body: '#D8CCD0', muted: '#B3A3A8',
    chipBg: '#3A3036', chipText: '#D2C3C8', tipBg: '#3B3127', tipText: '#E8CFA6',
    primary: '#E3A6B8', onPrimary: '#221C21', accentBg: '#4D3039',
    danger: '#EBA09C', success: '#A8D39B', warning: '#E8C27A', info: '#A9C6E3',
    glassBackground: 'rgba(34,28,33,0.94)', scrim: 'rgba(0,0,0,0.55)',
    mapStyle: 'mapbox://styles/mapbox/dark-v11',
  },
}

// Icon circle colours per stop type: [light bg, light fg, dark bg, dark fg]
const HUES = {
  amber: ['#EFE2CF', '#7A5A2E', '#4A3C2C', '#E8CFA6'],
  rose:  ['#EEDDE2', '#7D4456', '#4D3039', '#EDBFCC'],
  peach: ['#F2DFD3', '#874A2B', '#4A3328', '#EFC2A6'],
  sage:  ['#DDE7D6', '#3F5E32', '#2F3D2A', '#BFD9AF'],
  lilac: ['#E3DFF0', '#4F4580', '#35304A', '#CBC3EE'],
  sky:   ['#DCE4EC', '#34506B', '#2A3440', '#B8CCE0'],
  taupe: ['#E8E1DA', '#5E4A50', '#3A3036', '#D2C3C8'],
  teal:  ['#D7E8E4', '#2D5F55', '#263B37', '#AEDCD2'],
}
const TYPE_HUE = {
  temple: 'amber', shopping: 'rose', beauty: 'rose', food: 'peach', cafe: 'peach', nature: 'sage',
  party: 'lilac', arrival: 'sky', departure: 'sky', transport: 'sky', rain: 'sky',
  accommodation: 'taupe', activity: 'teal',
}

export function themeFor(phaseKey, mode = 'light') {
  const m = mode === 'dark' ? 'dark' : 'light'
  const phase = PHASES.find(p => p.key === phaseKey) || PHASES[0]
  const p = PALETTES[m]
  return {
    mode: m,
    ...p,
    surface: p.card,
    cityColor: phase.color,
    typeColor(type) {
      const h = HUES[TYPE_HUE[type] || 'teal']
      return m === 'dark' ? { bg: h[2], fg: h[3] } : { bg: h[0], fg: h[1] }
    },
    animations: true,
    navItems: NAV_FULL,
    fontWeight: 400,
    letterSpacing: 'normal',
  }
}

// Light-mode tokens per phase, for code that needs a city's tokens outside React.
export const PHASE_TOKENS = Object.fromEntries(PHASES.map(p => [p.key, themeFor(p.key, 'light')]))
