import { useCurrentPhase } from '../hooks/useCurrentPhase'
import { PHASE_TOKENS } from './tokens'

export function useTheme() {
  const phase = useCurrentPhase()
  return { phase, ...PHASE_TOKENS[phase] }
}
