const WET = new Set(['Rain', 'Drizzle', 'Thunderstorm'])

// True if it's raining now, or a forecast slot in the next 12 h has ≥50% chance of rain.
export function isRainSoon({ current, forecast } = {}, now = new Date()) {
  if (WET.has(current?.weather?.[0]?.main)) return true
  const nowS = now.getTime() / 1000
  const list = Array.isArray(forecast?.list) ? forecast.list : []
  return list.some(s => s && s.dt >= nowS && s.dt <= nowS + 12 * 3600 && (s.pop ?? 0) >= 0.5)
}
