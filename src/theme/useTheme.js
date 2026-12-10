import { useSyncExternalStore } from 'react'
import { useCurrentPhase } from '../hooks/useCurrentPhase'
import { useAppStore } from '../store/useAppStore'
import { themeFor } from './tokens'

const QUERY = '(prefers-color-scheme: dark)'

function subscribe(cb) {
  const mq = window.matchMedia?.(QUERY)
  mq?.addEventListener?.('change', cb)
  return () => mq?.removeEventListener?.('change', cb)
}
const systemDark = () => !!window.matchMedia?.(QUERY)?.matches

// Light/dark follows the phone unless KK picked one with the sun/moon button.
export function useTheme() {
  const phase = useCurrentPhase()
  const themeMode = useAppStore(s => s.themeMode)
  const isSystemDark = useSyncExternalStore(subscribe, systemDark, () => false)
  const mode = themeMode === 'light' || themeMode === 'dark' ? themeMode : (isSystemDark ? 'dark' : 'light')
  return { phase, ...themeFor(phase, mode) }
}
