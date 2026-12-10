// Phase color/style tokens, one entry per PHASES key (src/data/trip.js).
// Shared dark base; each city only changes its accent colour.
//
// Color rules:
// - text:  primary body text, near-white (≥ #E0E0E0)
// - muted: secondary text, must stay readable on dark bg (≥ #B0B0B0; never below #999)
import { PHASES } from '../data/trip'

const NAV_FULL = ['today', 'overview', 'checklist', 'budget', 'journal']

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`
}

function tokensFor(color) {
  const rgb = hexToRgb(color)
  return {
    primary: color,
    background: '#0A0A0F',
    surface: `rgba(${rgb},0.06)`,
    border: `rgba(${rgb},0.18)`,
    text: '#F2EFEA',
    muted: '#B5B5B0',
    animations: true,
    navItems: NAV_FULL,
    fontWeight: 400,
    letterSpacing: '0.01em',
    glassBackground: 'rgba(10,10,15,0.82)',
    mapStyle: 'mapbox://styles/mapbox/dark-v11',
  }
}

export const PHASE_TOKENS = Object.fromEntries(PHASES.map(p => [p.key, tokensFor(p.color)]))
