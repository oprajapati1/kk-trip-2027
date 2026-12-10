// Writes 02-itinerary.md and 03-bookings-todos-packing.md for KK's Claude project.
// Usage: npm run export-claude-project [-- <output folder>]  (default ../japan-korea/claude-project)
import { writeFileSync, mkdirSync } from 'fs'
import { resolve } from 'path'
import { buildItinerary, buildBookings } from '../src/export/claudeProject.js'

const out = resolve(process.argv[2] || '../japan-korea/claude-project')
const today = new Date().toISOString().slice(0, 10)
mkdirSync(out, { recursive: true })
writeFileSync(`${out}/02-itinerary.md`, buildItinerary(today))
writeFileSync(`${out}/03-bookings-todos-packing.md`, buildBookings(today))
console.log(`Wrote 02-itinerary.md and 03-bookings-todos-packing.md to ${out}`)
