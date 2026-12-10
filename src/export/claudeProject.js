// Builds the Markdown files for KK's Claude project from the app's own data, so the project and
// the app always describe the same plan. Run with `npm run export-claude-project`.
import { DAILY_LOCATIONS } from '../data/dailyLocations.js'
import { PHASES, TRIP } from '../data/trip.js'
import { BOOKING_SEED, flightSummary } from '../data/bookings.js'
import { PACKING } from '../data/packing.js'
import { TODO_SEED } from '../data/todos.js'
import { mapsLinks } from '../data/mapsLinks.js'

const label = k => PHASES.find(p => p.key === k)?.label || k
const long = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
const short = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
const LOAD = ['travel / rest day', 'light day', 'medium day', 'full day']
const cell = s => String(s || '').replace(/\|/g, '/')

export function buildItinerary(today) {
  let md = `# KK's itinerary: ${TRIP.name}, day by day\n\nExported from KK's trip app on ${today}. ${TRIP.dayCount} days, Thu May 27 – Sat Jun 12, 2027. Leaves Boston after work (~5 PM) on May 27; Korean Air KE91 home from Seoul on the morning of Jun 12 (or Jun 13).\n\nTimes are local to the city she is in. "(check before going)" means the fact wasn't confirmed against an official source.\n\n## Route at a glance\n\n| Dates | Where | Plan |\n|---|---|---|\n`
  let run = null
  for (const d of DAILY_LOCATIONS) {
    if (!run || run.phase !== d.phase) { run && (md += `| ${run.from === run.to ? short(run.from) : `${short(run.from)} – ${short(run.to)}`} | ${label(run.phase)} | ${run.labels.join('; ')} |\n`); run = { phase: d.phase, from: d.date, to: d.date, labels: [] } }
    run.to = d.date; run.labels.push(d.label)
  }
  md += `| ${run.from === run.to ? short(run.from) : `${short(run.from)} – ${short(run.to)}`} | ${label(run.phase)} | ${run.labels.join('; ')} |\n\n`
  for (const d of DAILY_LOCATIONS) {
    md += `---\n\n## Day ${d.dayNum} · ${long(d.date)} · ${label(d.phase)}\n\n**${d.label}** (${LOAD[d.load] ?? ''})\n\n`
    for (const s of ['morning', 'afternoon', 'evening']) if (d.blocks?.[s]) md += `- **${s[0].toUpperCase() + s.slice(1)}:** ${d.blocks[s]}\n`
    if (d.rainPlan) md += `\n**If it rains:** ${d.rainPlan}\n`
    if (d.pins.length) {
      md += `\n### Places\n`
      for (const p of d.pins) {
        md += `\n#### ${p.name} (${p.type})\n`
        if (p.note) md += `${p.note}\n`
        const facts = []
        if (p.hours) facts.push(`Hours: ${p.hours}`)
        if (p.cost) facts.push(`Cost: ${p.cost}`)
        if (p.practical) facts.push(`Getting there: ${p.practical}`)
        if (p.tips) facts.push(`Tip: ${p.tips}`)
        if (p.bookingId) facts.push(`Needs booking: ${BOOKING_SEED.find(b => b.id === p.bookingId)?.title || p.bookingId}`)
        const links = mapsLinks(p, d.phase).map(l => `[${l.label}](${l.url})`).join(' · ')
        if (links) facts.push(`Maps: ${links}`)
        md += facts.map(f => `- ${f}`).join('\n') + '\n'
      }
    }
    md += '\n'
  }
  return md
}

export function buildBookings(today) {
  const dates = x => !x ? '' : typeof x === 'string' ? short(x) : `${short(x.start)} → ${short(x.end)}`
  let md = `# KK's bookings, to-dos and packing list\n\nExported from the trip app on ${today}. This is the plan's list; KK ticks things off and adds confirmation numbers in the app itself, so the app has the latest status.\n\n## Bookings\n\n| Booking | Dates | Details | Notes |\n|---|---|---|---|\n`
  for (const x of BOOKING_SEED) {
    const det = [flightSummary(x), x.details?.airline, x.details?.address, x.details?.phone].filter(Boolean).join('; ')
    md += `| ${cell(x.title)} | ${dates(x.date)} | ${cell(det)} | ${cell(x.details?.notes)} |\n`
  }
  md += `\n## To-do list (with due dates)\n\n`
  for (const t of [...TODO_SEED].sort((a, c) => (a.dueDate || '9').localeCompare(c.dueDate || '9'))) md += `- [ ] ${t.text}${t.dueDate ? ` — due ${short(t.dueDate)}` : ''}${t.urgent ? ' (important)' : ''}\n`
  md += `\n## Packing list\n`
  for (const cat of [...new Set(PACKING.map(p => p.category))]) md += `\n**${cat}**\n` + PACKING.filter(p => p.category === cat).map(p => `- [ ] ${p.text}`).join('\n') + '\n'
  return md
}
