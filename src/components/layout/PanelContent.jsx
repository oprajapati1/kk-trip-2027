import { useAppStore } from '../../store/useAppStore'
import Today from '../../features/today/Today'
import Overview from '../../features/overview/Overview'
import Checklist from '../../features/checklist/Checklist'
import Budget from '../../features/budget/Budget'
import Journal from '../../features/journal/Journal'

const PANELS = { today: Today, overview: Overview, checklist: Checklist, budget: Budget, journal: Journal }

export default function PanelContent() {
  const activePanel = useAppStore(s => s.activePanel)
  const View = PANELS[activePanel] || Today
  return <View />
}
