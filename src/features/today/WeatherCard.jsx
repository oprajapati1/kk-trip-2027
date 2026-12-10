import Card from '../../components/Card'
import { useTheme } from '../../theme/useTheme'
import { useWeather } from '../../hooks/useWeather'

export default function WeatherCard() {
  const theme = useTheme()
  const weather = useWeather(theme.phase)
  const mono = { fontFamily: 'Courier New, monospace' }

  if (!weather) return (
    <Card>
      <div style={{ ...mono, fontSize: 11, color: theme.muted }}>Loading weather...</div>
    </Card>
  )

  return (
    <Card accent>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 28, fontWeight: 300, color: theme.primary }}>{weather.temp}°C</div>
          <div style={{ fontSize: 13, color: theme.muted, textTransform: 'capitalize' }}>{weather.desc}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ ...mono, fontSize: 11, color: theme.muted }}>Feels {weather.feels}°</div>
          <div style={{ ...mono, fontSize: 11, color: theme.primary, marginTop: 4 }}>{weather.city.toUpperCase()}</div>
        </div>
      </div>
    </Card>
  )
}
