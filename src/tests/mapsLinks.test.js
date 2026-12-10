import { describe, it, expect } from 'vitest'
import { mapsLinks } from '../data/mapsLinks'

const tokyoPin = { name: 'Senso-ji', coords: [139.7966, 35.7148] }
const seoulPin = { name: 'Gwangjang Market', coords: [126.9997, 37.5701] }

describe('mapsLinks', () => {
  it('gives Google Maps transit directions in Japan', () => {
    const links = mapsLinks(tokyoPin, 'tokyo')
    expect(links).toHaveLength(1)
    expect(links[0].label).toBe('Directions')
    expect(links[0].url).toBe('https://www.google.com/maps/dir/?api=1&destination=35.7148,139.7966&travelmode=transit')
  })
  it('adds Naver Map in Korea', () => {
    for (const phase of ['jeju', 'seoul']) {
      const links = mapsLinks(seoulPin, phase)
      expect(links.map(l => l.label)).toEqual(['Directions', 'Naver Map'])
      expect(links[1].url).toBe('https://map.naver.com/p/search/Gwangjang%20Market')
    }
  })
  it('gives nothing for a stop without a location', () => {
    expect(mapsLinks({ name: 'x' }, 'tokyo')).toEqual([])
    expect(mapsLinks(null, 'tokyo')).toEqual([])
  })
})
