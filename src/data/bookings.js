// Seed bookings with contextWindow logic — Today view surfaces bookings whose window
// brackets `now`. Edit/add/delete via Bookings drawer; user changes overlay seed by id.

export const BOOKING_TYPES = ['flight', 'hotel', 'activity', 'contact', 'transport', 'visa', 'insurance']

export const BOOKING_SEED = [
  // ── Pre-trip ──────────────────────────────────────────
  {
    id: 'aer-lingus-ord-fra',
    type: 'flight',
    title: 'ORD → FRA',
    date: '2026-05-10',
    reference: 'TBD (Ellen booked)',
    details: {
      airline: 'Aer Lingus',
      cost: 'Corporate',
      notes: 'Departs 3:45 PM CDT. Arrives Frankfurt morning May 11.',
    },
    contextWindow: { start: '2026-05-09T00:00', end: '2026-05-10T23:00' },
    status: 'confirmed',
  },
  {
    id: 'arivo-forchheim',
    type: 'hotel',
    title: 'ARIVO Hotel Forchheim',
    date: { start: '2026-05-11', end: '2026-05-13' },
    reference: 'BB26040820581707',
    details: {
      address: 'Forchheim, Germany',
      phone: '+49 9191 3530080',
      notes: 'Visiting Philipp. Check-out morning of May 13 before train to Frankfurt.',
    },
    contextWindow: { start: '2026-05-11T00:00', end: '2026-05-13T12:00' },
    status: 'confirmed',
  },
  {
    id: 'etihad-fra-bkk',
    type: 'flight',
    title: 'FRA → AUH → BKK',
    date: '2026-05-13',
    reference: '7CUC95',
    details: {
      airline: 'Etihad',
      secondaryRef: 'Ticket 607 2415568306',
      cost: 'EUR 314',
      notes: 'Evening departure FRA. Connects through Abu Dhabi. Lands BKK ~7 PM May 14.',
    },
    contextWindow: { start: '2026-05-13T00:00', end: '2026-05-14T20:00' },
    status: 'confirmed',
  },
  {
    id: 'vietnam-evisa',
    type: 'visa',
    title: 'Vietnam e-Visa',
    date: '2026-05-15',
    reference: 'Submitted, valid 15/05/2026 - 20/07/2026',
    details: {
      cost: '$25',
      notes: 'Single-entry. Processing 3-5 business days.',
    },
    contextWindow: { start: '2026-05-04T00:00', end: '2026-05-15T18:00' },
    status: 'confirmed',
  },
  {
    id: 'safetywing',
    type: 'insurance',
    title: 'SafetyWing Nomad Insurance Essential',
    date: { start: '2026-05-10', end: '2026-06-03' },
    reference: 'NI-0071602100',
    details: {
      cost: '$56',
    },
    contextWindow: { start: '2026-05-10T00:00', end: '2026-06-03T23:59' },
    status: 'confirmed',
  },

  // ── Bangkok arrival ───────────────────────────────────
  {
    id: 'bed-station-bangkok',
    type: 'hotel',
    title: 'Bed Station Hostel Khaosan',
    date: { start: '2026-05-14', end: '2026-05-15' },
    reference: '292188-577393782',
    details: {
      address: '80 Tanee Road, Bangkok',
      cost: '$22.96',
      notes: '12-bed dorm w/ breakfast.',
    },
    contextWindow: { start: '2026-05-14T19:00', end: '2026-05-15T12:00' },
    status: 'confirmed',
  },

  // ── Vietnam ───────────────────────────────────────────
  {
    id: 'airasia-bkk-han',
    type: 'flight',
    title: 'BKK → HAN (AirAsia FD644)',
    date: '2026-05-15',
    reference: 'FD644',
    details: {
      airline: 'AirAsia',
      departure: '18:25 DMK',
      arrival: '20:20 HAN',
      cost: '$220 round trip',
      notes: 'Checked bag included both legs.',
    },
    contextWindow: { start: '2026-05-15T00:00', end: '2026-05-15T23:00' },
    status: 'confirmed',
  },
  {
    id: 'mad-monkey-hanoi',
    type: 'hotel',
    title: 'Mad Monkey Hanoi',
    date: { start: '2026-05-15', end: '2026-05-17' },
    reference: '316827-577284098',
    details: {
      address: '9-11 P. Ma May, Hang Buom, Hoan Kiem, Hanoi',
      cost: '$19.94 (12-bed mixed dorm)',
    },
    contextWindow: { start: '2026-05-15T20:00', end: '2026-05-17T12:00' },
    status: 'confirmed',
  },
  {
    id: 'airasia-han-bkk',
    type: 'flight',
    title: 'HAN → BKK (AirAsia)',
    date: '2026-05-17',
    reference: 'FD644 return',
    details: {
      airline: 'AirAsia',
      departure: '20:55 HAN',
      arrival: '22:40 DMK',
    },
    contextWindow: { start: '2026-05-17T00:00', end: '2026-05-18T01:00' },
    status: 'confirmed',
  },

  // ── Khao Sok ──────────────────────────────────────────
  {
    id: 'nok-air-bkk-urt',
    type: 'flight',
    title: 'BKK → Surat Thani (Nok DD572)',
    date: '2026-05-18',
    reference: 'M3GLDW / 49460144',
    details: {
      airline: 'Nok Air',
      departure: '09:20 DMK',
      arrival: '10:30 URT',
      seat: '7K',
      bag: '15kg',
      cost: '$61',
    },
    contextWindow: { start: '2026-05-18T00:00', end: '2026-05-18T12:00' },
    status: 'confirmed',
  },
  {
    id: 'smiley-khao-sok',
    type: 'activity',
    title: 'Smiley Khao Sok 3D2N Lake Tour',
    date: { start: '2026-05-18', end: '2026-05-20' },
    reference: 'deposit paid',
    details: {
      cost: '$43 paid + 2,009 THB cash on arrival',
      notes: 'Land bungalow night 1, lake house night 2, jungle trek + waterfall day 3, transfer to Krabi May 20 15:00.',
    },
    contextWindow: { start: '2026-05-18T08:00', end: '2026-05-20T18:00' },
    status: 'confirmed',
  },
  {
    id: 'pakup-krabi',
    type: 'hotel',
    title: 'Pak-Up Hostel Krabi',
    date: { start: '2026-05-20', end: '2026-05-21' },
    reference: '46929-577326361',
    details: {
      address: '87 Utarakit Road, Krabi Town',
      cost: '$30.65 + 780 THB cash',
      notes: 'Private double room (decompress).',
    },
    contextWindow: { start: '2026-05-20T17:00', end: '2026-05-21T11:00' },
    status: 'confirmed',
  },

  // ── Chiang Mai ────────────────────────────────────────
  {
    id: 'nok-kbv-cnx',
    type: 'flight',
    title: 'KBV → DMK → CNX (Nok Air)',
    date: '2026-05-21',
    reference: 'B6KW8F / 78807745',
    details: {
      airline: 'Nok Air',
      departure: '11:55 KBV (DD543) / 14:35 DMK (DD132)',
      arrival: '13:20 DMK / 15:50 CNX',
      seat: '8K + 8A',
      bag: '15kg Nok X-tra both',
      cost: '4,543 THB ($130)',
    },
    contextWindow: { start: '2026-05-21T08:00', end: '2026-05-21T17:00' },
    status: 'confirmed',
  },
  {
    id: 'stamps-chiangmai',
    type: 'hotel',
    title: 'Stamps Backpackers Chiang Mai',
    date: { start: '2026-05-21', end: '2026-05-22' },
    reference: '265137-577393894',
    details: {
      address: '1/11 Chaiyapoom Road Soi 1, Old City',
      cost: '~$15 (1 night, modified down from 2)',
      notes: '5-bed mixed dorm ensuite, 1 night only — Vipassana arrival May 22 1 PM. Confirm bag storage during 10-day retreat.',
    },
    contextWindow: { start: '2026-05-21T16:00', end: '2026-05-22T11:00' },
    status: 'confirmed',
  },

  // ── Vipassana ─────────────────────────────────────────
  {
    id: 'vipassana-taxi-in',
    type: 'transport',
    title: 'Vipassana taxi (inbound)',
    date: '2026-05-22',
    reference: null,
    details: {
      phone: '+66 89 701 0291',
      notes: 'WhatsApp by 11:30 AM May 22. Pickup at Stamps. ~800–1000 THB, 90 min. ARRIVE BY 1 PM.',
    },
    contextWindow: { start: '2026-05-21T18:00', end: '2026-05-22T13:00' },
    status: 'pending',
  },
  {
    id: 'vipassana-retreat',
    type: 'contact',
    title: 'Wat Phradat Sri Chom Tong Voravihara',
    date: { start: '2026-05-22', end: '2026-05-31' },
    reference: 'Confirmed w/ Hannah',
    details: {
      phone: '+66 93 318 1662',
      email: 'reservationchomtong@yahoo.com',
      address: '199/19 Moo 2, Baan Luang, Chomtong, Chiang Mai 50160',
      notes: 'Mahasi Sayadaw method, 8 precepts, donation-based. 9 nights / 10 days inclusive. White clothing provided. Bring flashlight, repellent, water bottle, toiletries, prescription meds.',
    },
    contextWindow: { start: '2026-05-21T18:00', end: '2026-05-31T12:00' },
    status: 'confirmed',
  },
  {
    id: 'vipassana-taxi-out',
    type: 'transport',
    title: 'Vipassana taxi (outbound)',
    date: '2026-05-31',
    reference: null,
    details: {
      phone: '+66 89 701 0291',
      notes: 'WhatsApp evening of May 30 to arrange pickup at 10 AM checkout.',
    },
    contextWindow: { start: '2026-05-30T18:00', end: '2026-05-31T11:00' },
    status: 'pending',
  },
  {
    id: 'airasia-cnx-bkk',
    type: 'flight',
    title: 'CNX → BKK (AirAsia FD4109)',
    date: '2026-05-31',
    reference: 'U8757Y',
    details: {
      airline: 'AirAsia',
      departure: '18:25 CNX',
      arrival: '19:45 BKK Suvarnabhumi',
      bag: '20kg checked + 7kg carry-on',
      cost: '$56',
    },
    contextWindow: { start: '2026-05-31T12:00', end: '2026-05-31T22:00' },
    status: 'confirmed',
  },

  // ── Buffer ────────────────────────────────────────────
  {
    id: 'sak-yant',
    type: 'activity',
    title: 'Sak Yant Ceremony at Wat Bang Phra',
    date: '2026-06-01',
    reference: null,
    details: {
      address: 'Wat Bang Phra, Nakhon Pathom (~1 hr from Bangkok)',
      notes: 'Guided service via sakyantbangphra.com OR walk-in fallback. Bring offering: cigarettes, flowers, $20 token.',
    },
    contextWindow: { start: '2026-06-01T06:00', end: '2026-06-01T18:00' },
    status: 'tbd',
  },
  {
    id: 'etihad-bkk-bos',
    type: 'flight',
    title: 'BKK → AUH → BOS',
    date: '2026-06-02',
    reference: 'TBD (Ellen booked)',
    details: {
      airline: 'Etihad',
      cost: 'Corporate',
      notes: 'Departs BKK 9 PM June 2. Arrives Boston 2:40 PM June 3 via Abu Dhabi.',
    },
    contextWindow: { start: '2026-06-02T00:00', end: '2026-06-03T16:00' },
    status: 'confirmed',
  },
]
