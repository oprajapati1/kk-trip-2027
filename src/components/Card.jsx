import { useTheme } from '../theme/useTheme'

export default function Card({ children, style = {}, accent = false }) {
  const theme = useTheme()
  return (
    <div style={{
      background: theme.surface,
      border: `1px solid ${accent ? theme.primary + '33' : theme.border}`,
      borderRadius: 12,
      padding: 20,
      ...style,
    }}>
      {children}
    </div>
  )
}
