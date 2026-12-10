export function getCriticalRef(dateStr) {
  const d = dateStr || new Date().toISOString().slice(0, 10)
  if (d < '2026-05-10') return { label: 'Hotel', value: 'BB26040820581707' }
  if (d === '2026-05-10') return { label: 'Flight', value: 'Aer Lingus · Corporate (Ellen)' }
  if (d <= '2026-05-12') return { label: 'Hotel', value: 'BB26040820581707' }
  if (d === '2026-05-13') return { label: 'Etihad', value: '7CUC95' }
  if (d <= '2026-05-15') return { label: 'Hostel', value: 'Lub d · Khao San Road' }
  if (d <= '2026-05-20') return { label: 'Ferry', value: '12go.asia · book on arrival' }
  if (d === '2026-05-21') return { label: 'Flights', value: 'Scoot/AirAsia · Book late April' }
  if (d <= '2026-05-23') return { label: 'Vipassana taxi', value: '+66 897010291' }
  if (d <= '2026-05-31') return { label: 'Retreat', value: '+66 933 181662' }
  return { label: 'Etihad return', value: 'Corporate (Ellen)' }
}

export function useCriticalRef() {
  return getCriticalRef(new Date().toISOString().slice(0, 10))
}
