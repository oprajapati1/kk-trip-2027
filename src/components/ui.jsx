import { useTheme } from '../theme/useTheme'

// Small friendly section heading: icon + sentence-case label.
export function SectionLabel({ icon: Icon, children }) {
  const theme = useTheme()
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: theme.muted, marginBottom: 8 }}>
      {Icon && <Icon size={15} stroke={2} aria-hidden="true" />}{children}
    </div>
  )
}

export function Section({ icon, label, children, style }) {
  return (
    <div style={{ marginBottom: 20, ...style }}>
      {label && <SectionLabel icon={icon}>{label}</SectionLabel>}
      {children}
    </div>
  )
}

// Soft pill button used for secondary actions.
export function SoftButton({ children, style, ...props }) {
  const theme = useTheme()
  return (
    <button {...props} style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
      padding: '10px 14px', borderRadius: 99, cursor: 'pointer',
      background: theme.card, border: `1px solid ${theme.border}`, color: theme.text,
      fontSize: 14, fontWeight: 600, ...style,
    }}>{children}</button>
  )
}
