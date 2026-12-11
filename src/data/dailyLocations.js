// KK's day-by-day plan (May 27 – Jun 12, 2027). Single source of truth for the map
// (selectedDay drives camera + pins), the Today view and Overview.
//
// Day:  { date, dayNum, label, phase, load: 0–3, camera, blocks: { morning, afternoon, evening }, rainPlan?, pins }
// Pin:  { id, name, coords: [lon, lat], type, note, cost, practical, hours, tips, bookingId? }
// Facts from docs/research-notes.md (checked 2026-12-09). Anything not verified says "(check before going)".

export const PIN_TYPES = [
  'arrival', 'departure', 'accommodation', 'activity', 'food', 'cafe', 'shopping',
  'beauty', 'temple', 'nature', 'party', 'transport', 'rain',
]

function pin(id, name, coords, type, { note = '', cost = null, practical, hours = null, tips = null, bookingId } = {}) {
  const p = { id, name, coords, type, note, cost, practical, hours, tips }
  if (bookingId) p.bookingId = bookingId
  return p
}

// Centre the camera on a day's pins; zoom out as the spread grows.
function cameraFor(pins, fallback) {
  if (!pins.length) return fallback
  const xs = pins.map(p => p.coords[0]), ys = pins.map(p => p.coords[1])
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
  const zoom = span < 0.02 ? 14.5 : span < 0.05 ? 13 : span < 0.12 ? 12 : span < 0.3 ? 11 : span < 0.8 ? 9.5 : 7
  return { center: [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], zoom }
}

const JAPAN_VIEW = { center: [137.5, 36.0], zoom: 4.5 }

// ── Shared stops ────────────────────────────────────────────────────
const HOTEL_TOKYO = pin('hotel-tokyo', 'Hotel base: Shibuya', [139.7016, 35.6580], 'accommodation', {
  note: '5 nights. Central for shopping and nightlife, one train to almost everything.',
  practical: 'From Haneda: Keikyu line + JR, or the limousine bus straight to Shibuya (~45–60 min).',
  tips: 'Pick a hotel within 10 min walk of Shibuya Station; it makes late nights easy.',
  bookingId: 'hotel-tokyo',
})
const HOTEL_OSAKA = pin('hotel-osaka', 'Hotel base: Namba', [135.5013, 34.6667], 'accommodation', {
  note: '3 nights. Walkable to Dotonbori, Kuromon and the Rapi:t airport train.',
  practical: 'Shin-Osaka → Midosuji subway to Namba (~15 min).',
  tips: 'Your big bag arrives here from the Tokyo hotel (sent Jun 2 by takkyubin, next-day delivery). Check it’s at the desk when you drop your day bag.',
  bookingId: 'hotel-osaka',
})
const HOTEL_SEOUL = pin('hotel-seoul', 'Hotel base: Myeongdong', [126.9850, 37.5636], 'accommodation', {
  note: '5 nights. Central, airport limousine bus stop, Olive Young on every corner.',
  practical: 'From Gimpo: subway Line 5 → Line 4, or taxi (~40 min).',
  tips: 'Get a T-money card at any convenience store for subway and buses.',
  bookingId: 'hotel-seoul',
})

export const DAILY_LOCATIONS = [
  // ── Getting there ─────────────────────────────────────────────────
  {
    date: '2027-05-27', dayNum: 1, label: 'Fly out after work', phase: 'transit-out', load: 0,
    blocks: {
      morning: 'Work day. Bag packed the night before; passport, cards and phone charger in your personal item.',
      afternoon: 'Leave work ~5 PM for the evening flight from Boston Logan (most likely one stop).',
      evening: 'On the plane. Set your watch to Japan time and sleep when it’s night there.',
    },
    pins: [],
  },
  {
    date: '2027-05-28', dayNum: 2, label: 'In the air, land in Tokyo', phase: 'transit-out', load: 0,
    blocks: {
      morning: 'Crossing the date line, so Friday mostly disappears.',
      afternoon: 'Connection. Fill in Visit Japan Web before landing if you haven’t.',
      evening: 'Land at Haneda (or Narita). If you land tonight, the Tokyo hotel starts tonight.',
    },
    pins: [
      pin('hnd', 'Haneda Airport', [139.7798, 35.5494], 'arrival', {
        note: 'Where most flights from Boston land. Narita is further out.',
        practical: 'Limousine bus to Shibuya (~45–60 min), or Keikyu + JR. Add Suica to your phone wallet first.',
        tips: 'Show the Visit Japan Web QR codes at immigration and customs.',
        bookingId: 'flight-bos-tyo',
      }),
    ],
  },

  // ── Tokyo ─────────────────────────────────────────────────────────
  {
    date: '2027-05-29', dayNum: 3, label: 'Settle into Tokyo', phase: 'tokyo', load: 1,
    blocks: {
      morning: 'Sleep in. Set up the eSIM and check Suica works.',
      afternoon: 'Gentle walk around Shibuya and the Scramble, first konbini haul.',
      evening: 'Shibuya Sky at sunset, then a drink in Nonbei Yokocho. Early night.',
    },
    rainPlan: 'Shibuya Sky’s rooftop closes in bad weather, so move the slot (free change until the day before on Klook). Stay dry in Shibuya Scramble Square and Miyashita Park’s shops, then dinner in the Shibuya Stream food hall.',
    pins: [
      HOTEL_TOKYO,
      pin('sky', 'Shibuya Sky', [139.7022, 35.6585], 'activity', {
        note: 'Open-air rooftop on Shibuya Scramble Square. The sunset view is the best in Tokyo.',
        cost: '~¥2,500–3,000',
        practical: '14F entrance of Shibuya Scramble Square, directly above Shibuya Station. Arrive within 20 min of your slot.',
        hours: '10:00–22:30, last entry 21:20',
        tips: 'Tickets open 14 days ahead (Japan time) and sunset slots go in minutes. Book a slot 45–60 min before sunset. Bring your passport.',
        bookingId: 'shibuya-sky',
      }),
      pin('nonbei', 'Nonbei Yokocho', [139.7036, 35.6595], 'party', {
        note: 'Tiny lantern-lit bar alley along the tracks.',
        cost: '¥800–1,500 a drink',
        practical: '3 min walk north of Shibuya Station Hachiko exit, along the JR tracks.',
        hours: 'Most bars from ~6 PM',
        tips: 'Bars seat 5–8 people. Some have a small seat charge; it’s normal.',
      }),
    ],
  },
  {
    date: '2027-05-30', dayNum: 4, label: 'Shimokitazawa vintage + Nakameguro', phase: 'tokyo', load: 2,
    blocks: {
      morning: 'Slow breakfast. Head to Shimokitazawa around noon when the shops open.',
      afternoon: 'Thrift and cafes, then the Nakameguro canal walk and Daikanyama T-Site.',
      evening: 'Dinner and drinks at Ebisu Yokocho, an easy place to eat solo.',
    },
    rainPlan: 'Shimokitazawa is mostly indoor shops and Reload’s covered walkways. Skip the Nakameguro canal walk and go straight to Daikanyama T-Site (books, magazines, Anjin lounge), then Ebisu Yokocho as planned.',
    pins: [
      pin('shimo', 'Shimokitazawa', [139.6681, 35.6617], 'shopping', {
        note: 'Tokyo’s favourite vintage neighbourhood: thrift, records, small cafes.',
        cost: '¥1,000–5,000 per piece',
        practical: 'Keio Inokashira line from Shibuya, 3 stops (~5 min).',
        hours: 'Most shops ~12:00–20:00',
        tips: 'Start at Reload and the streets south of the station; the ¥1,000 bins are worth a dig.',
      }),
      pin('nakame', 'Nakameguro canal', [139.6988, 35.6440], 'cafe', {
        note: 'Canal-side walk, boutiques and coffee.',
        practical: 'From Shimokitazawa: Inokashira line to Shibuya, Tokyu Toyoko line to Naka-Meguro (~20 min).',
        tips: 'Onibus Coffee and the Starbucks Reserve Roastery are both here.',
      }),
      pin('daikan', 'Daikanyama T-Site', [139.6995, 35.6490], 'shopping', {
        note: 'Gorgeous bookstore and cafe in a calm, design-y neighbourhood.',
        practical: '10 min walk uphill from Nakameguro.',
        hours: '~9:00–22:00 (check before going)',
        tips: 'Great for Japanese stationery and magazines.',
      }),
      pin('ebisu', 'Ebisu Yokocho', [139.7133, 35.6475], 'food', {
        note: 'Indoor alley of small food stalls. Lively and easy solo.',
        cost: '¥2,000–4,000',
        practical: '15 min walk from Daikanyama, or 1 stop on JR to Ebisu then 3 min walk.',
        hours: 'From ~17:00',
        tips: 'Shared tables, so it’s easy to chat. Order skewers and a highball.',
      }),
    ],
  },
  {
    date: '2027-05-31', dayNum: 5, label: 'Senso-ji, chopstick class, Kappabashi', phase: 'tokyo', load: 3,
    blocks: {
      morning: 'Senso-ji early, around 8:00, while it’s calm (Ginza line from Shibuya, ~30 min). Then make your own chopsticks at a class nearby (a slot after ~10:00).',
      afternoon: 'Walk to Kappabashi kitchen street (Monday, so shops are open), then coffee in Kuramae.',
      evening: 'Back to Shibuya for an easy night. Ginza moved to Wed Jun 2.',
    },
    rainPlan: 'Senso-ji is fine with an umbrella and Nakamise is half covered. The chopstick class is indoors, Kappabashi is shop-to-shop, and Kuramae’s cafes make a good place to wait out a downpour.',
    pins: [
      pin('sensoji', 'Senso-ji', [139.7967, 35.7148], 'temple', {
        note: 'Tokyo’s oldest temple, with the huge red Kaminarimon gate.',
        cost: 'Free',
        practical: 'Ginza line from Shibuya to Asakusa, exit 1 (~30 min).',
        hours: 'Grounds always open; main hall 6:00–17:00',
        tips: 'Draw an omikuji fortune (¥100). If it’s bad, tie it to the rack and leave it there.',
      }),
      pin('chopsticks', 'Chopstick-making class, Asakusa', [139.7945, 35.7120], 'activity', {
        note: 'Make your own pair of chopsticks with an English-speaking teacher. Engraving or nicer wood costs extra.',
        cost: '~¥1,000–2,500, extras more (check before going)',
        practical: 'Several studios are a few minutes’ walk from Senso-ji; studio not picked yet.',
        hours: 'Slot times vary; pick one after ~10:00 (check before going)',
        tips: 'Many listings have free cancellation, so booking early is low risk.',
        bookingId: 'chopstick-class',
      }),
      pin('kappa', 'Kappabashi kitchen street', [139.7880, 35.7130], 'shopping', {
        note: 'Knives, ceramics, chopsticks and the famous fake food.',
        cost: 'Bowls from ¥500, knives ¥5,000+',
        practical: '10 min walk west of Senso-ji.',
        hours: 'Most shops ~10:00–17:00; many close Sundays',
        tips: 'Kama-Asa and Kamata for knives; they can engrave your name. Tax-free over ¥5,000 with passport.',
      }),
      pin('kuramae', 'Kuramae cafes', [139.7905, 35.7035], 'cafe', {
        note: 'Quiet, design-y cafes, small roasters and stationery shops.',
        practical: '15 min walk south from Kappabashi, or Toei Asakusa line one stop.',
        tips: 'Kakimori lets you build your own notebook (check before going).',
      }),
    ],
  },
  {
    date: '2027-06-01', dayNum: 6, label: 'Shinjuku resale, Koenji thrift, Shinjuku night', phase: 'tokyo', load: 3,
    blocks: {
      morning: 'Slow morning, recharge. Late morning, browse the designer resale shops around Shinjuku 3-chome once they open (~11:00).',
      afternoon: 'JR Chuo line to Koenji (~15 min from Shinjuku). Vintage crawl from 1 PM.',
      evening: 'Back to Shinjuku: Omoide Yokocho yakitori, then bar-hop in Golden Gai.',
    },
    rainPlan: 'The resale shops are indoors and Koenji’s main streets are covered arcades (Pal and Look), so keep the plan. In Shinjuku, Omoide Yokocho is covered too; if it’s pouring, swap Golden Gai for a hotel bar or the Isetan food hall.',
    pins: [
      pin('shinjuku-resale', 'Shinjuku designer resale', [139.7046, 35.6915], 'shopping', {
        note: 'An area to wander for pre-owned designer bags: big resale stores and smaller dealers around Shinjuku 3-chome and the east exit.',
        cost: 'Bags from ~¥30,000; prices vary a lot by condition',
        practical: 'Shinjuku Station east exit or Shinjuku-sanchome Station, 5 min walk.',
        hours: 'Most open ~11:00 (check before going)',
        tips: 'Look at the condition rank (S/A/B) on the tag, ask to see the bag out of the case, and bring your passport for tax-free. Komehyo and Daikokuya are big names here (check before going).',
      }),
      pin('koenji', 'Koenji', [139.6496, 35.7054], 'shopping', {
        note: 'Tokyo’s best vintage and thrift, cheaper than Shimokitazawa.',
        cost: '¥500–5,000 per piece',
        practical: 'JR Chuo/Sobu line to Koenji. Walk south through the Pal and Look arcades.',
        hours: 'Shops open ~13:00',
        tips: 'Don’t come before 1 PM; most shutters are still down.',
      }),
      pin('omoide', 'Omoide Yokocho', [139.6994, 35.6929], 'food', {
        note: 'Smoky yakitori alley right by Shinjuku Station.',
        cost: '¥2,000–3,500',
        practical: 'Shinjuku Station west exit, 2 min walk.',
        hours: 'From ~17:00',
        tips: 'Tiny counters; point at what others are eating.',
      }),
      pin('golden', 'Golden Gai', [139.7046, 35.6940], 'party', {
        note: '200 tiny bars across six alleys.',
        cost: '¥500–1,000 seat fee + drinks',
        practical: '10 min walk east from Omoide Yokocho.',
        hours: 'From ~20:00',
        tips: 'Foreigner-friendly bars say so on the door. Want company? A small-group Shinjuku bar-hopping tour is an easy way in.',
      }),
    ],
  },
  {
    date: '2027-06-02', dayNum: 7, label: 'Harajuku, Omotesando denim, Ginza night', phase: 'tokyo', load: 3,
    blocks: {
      morning: 'Before heading out, ask the front desk to send your big bag to the Osaka hotel (it should arrive Jun 3). Then @cosme Tokyo and the designer resale shops around Harajuku.',
      afternoon: 'Omotesando and Aoyama for Japanese denim, cafes in between. Buy the extra bag for the trip home today.',
      evening: 'Ginza line to Ginza: resale and vintage-designer shops, Loft for cute stuff, then a rooftop or cocktail bar. Don Quijote late if you still have energy.',
    },
    rainPlan: 'Today is already mostly indoors. Use the covered Harajuku–Omotesando passages and taxis between stores; in Ginza, Itoya (stationery, 12 floors), Mitsukoshi’s food hall and Ginza Six are all indoors.',
    pins: [
      pin('cosme', '@cosme Tokyo', [139.7029, 35.6705], 'beauty', {
        note: 'The big Japanese beauty flagship, ranked by real reviews.',
        practical: 'Opposite JR Harajuku Station. One stop from Shibuya on the Yamanote line.',
        hours: '~11:00–21:00 (check before going)',
        tips: 'Tax-free over ¥5,000 with passport. The ranking shelves are the best shortcut.',
      }),
      pin('harajuku-resale', 'Harajuku designer resale', [139.7065, 35.6690], 'shopping', {
        note: 'An area to wander for vintage designer bags and curated resale, around Cat Street and the Jingumae back streets.',
        practical: '5–10 min walk from @cosme into the back streets of Jingumae.',
        hours: 'Most open ~11:00–12:00 (check before going)',
        tips: 'Curated boutiques cost more than the big chains but pick better pieces. Compare with what you saw in Shinjuku before buying.',
      }),
      pin('denim', 'Omotesando + Aoyama denim', [139.7125, 35.6655], 'shopping', {
        note: 'Japanese denim brands cluster around Aoyama and Omotesando. Ask for women’s cuts; several brands do flattering high-rise fits.',
        cost: 'Jeans ¥20,000+',
        practical: '10 min walk down Omotesando from Harajuku.',
        tips: 'Ask for free hemming; many shops do it the same day.',
      }),
      pin('ginza', 'Ginza resale, Loft + rooftops', [139.7671, 35.6717], 'shopping', {
        note: 'Resale and vintage-designer shops, Loft for stationery and cute stuff, then a rooftop drink.',
        practical: 'Ginza line from Omotesando to Ginza (~15 min).',
        hours: 'Loft ~11:00–21:00',
        tips: 'Ginza Six’s rooftop garden is free and open until late (check before going). Don Quijote Ginza is open late for a last haul.',
      }),
    ],
  },

  // ── Osaka (+ Uji, Kyoto) ──────────────────────────────────────────
  {
    date: '2027-06-03', dayNum: 8, label: 'Bullet train to Osaka, Kuromon, Dotonbori', phase: 'osaka', load: 3,
    blocks: {
      morning: 'Check out in Shibuya. Yamanote line to Shinagawa (~12 min), bullet train to Shin-Osaka (~2.5 h), Midosuji subway to Namba (~15 min). Drop bags at the hotel.',
      afternoon: 'Graze Kuromon Market before the stalls wind down (~17:00), then wander Shinsaibashi and Minamihorie for vintage and resale.',
      evening: 'Dotonbori street food and Hozenji Yokocho.',
    },
    rainPlan: 'Kuromon is a covered market. After it, walk the covered Shinsaibashi-suji arcade or explore Namba Parks, then Dotonbori under an umbrella; Hozenji Yokocho is at its moodiest in rain.',
    pins: [
      pin('shinagawa', 'Shinagawa → Shin-Osaka bullet train', [139.7387, 35.6285], 'transport', {
        note: 'Tokaido Shinkansen. Every Nozomi stops at Shinagawa, which is closer to Shibuya than Tokyo Station.',
        cost: '~¥14,000–15,000 reserved seat (check before going)',
        practical: 'Yamanote line from Shibuya to Shinagawa (~12 min). From Shin-Osaka, Midosuji subway to Namba (~15 min).',
        tips: 'Your big bag was sent ahead, so you only carry a day bag. Grab an ekiben (train bento) at the station.',
        bookingId: 'shinkansen',
      }),
      HOTEL_OSAKA,
      pin('kuromon', 'Kuromon Market', [135.5063, 34.6655], 'food', {
        note: 'Covered market: wagyu skewers, fruit, tamagoyaki.',
        cost: '¥500–3,000 a bite',
        practical: '5 min walk from Nippombashi Station, or 10 min from Namba.',
        hours: 'Stalls wind down by ~17:00',
        tips: 'Lots of seafood stalls; stick to wagyu, fruit and tamagoyaki.',
      }),
      pin('minamihorie', 'Shinsaibashi + Minamihorie', [135.4955, 34.6735], 'shopping', {
        note: 'An area to wander: the covered Shinsaibashi-suji arcade, then the calmer Minamihorie and Orange Street side streets for vintage, resale and small boutiques.',
        practical: '10–15 min walk north-west from Kuromon or Namba.',
        hours: 'Most shops ~11:00–20:00 (check before going)',
        tips: 'Osaka resale prices can be lower than Tokyo’s, so this is a good place to compare purses.',
      }),
      pin('doton', 'Dotonbori', [135.5023, 34.6687], 'food', {
        note: 'Neon canal and street food. The Glico sign is here.',
        cost: '¥500–1,500 a dish',
        practical: '5 min walk north of Namba.',
        hours: 'Best after dark',
        tips: 'Takoyaki contains octopus. Okonomiyaki and kushikatsu are safe bets. Evening food tours here are a fun way to meet other travellers.',
      }),
      pin('hozenji', 'Hozenji Yokocho', [135.5030, 34.6680], 'food', {
        note: 'Lantern alley with tiny restaurants and a moss-covered temple statue.',
        practical: '2 min walk south of the Dotonbori canal.',
        tips: 'Splash water on the mossy Fudo statue for luck.',
      }),
    ],
  },
  {
    date: '2027-06-04', dayNum: 9, label: 'Uji: hydrangeas and matcha', phase: 'osaka', load: 3,
    blocks: {
      morning: 'Train to Uji (~70–80 min). Mimurotoji’s hydrangea garden, early.',
      afternoon: 'A matcha tasting or tea house in Uji town near Byodoin, plus lunch.',
      evening: 'Back to Osaka for kushikatsu in Shinsekai.',
    },
    rainPlan: 'Hydrangeas look their best in the rain, so bring an umbrella and keep the plan. The matcha experience is indoors, and Shinsekai in the evening as planned.',
    pins: [
      pin('mimurotoji', 'Mimurotoji hydrangea garden', [135.8217, 34.8947], 'temple', {
        note: 'A temple famous for its hydrangea garden. Early June is the start of the season, so some may not be fully out yet.',
        cost: '~¥1,000 (check before going)',
        practical: 'Midosuji subway to Yodoyabashi, Keihan line to Chushojima, Keihan Uji line to Mimurodo, then ~15 min walk (check before going).',
        hours: 'Garden ~8:30–16:00 in season (check mimurotoji.com in late May)',
        tips: 'The 2026 season ran May 31 – Jul 5; peak is usually mid-June to early July. The evening light-ups are weekends later in June, so you’ll miss them.',
      }),
      pin('uji-matcha', 'Uji matcha experience', [135.8077, 34.8893], 'cafe', {
        note: 'Matcha tasting or a tea-house visit in the town famous for Japanese tea. Venue not picked yet: Taihoan and Tsuen Tea are on your list.',
        cost: 'Unknown until you pick a venue (check before going)',
        practical: 'One stop back on the Keihan Uji line to Uji, or a 20 min walk; tea houses cluster near Byodoin.',
        tips: 'June is just after the first-harvest (shincha) season, so fresh tea is in the shops, but there’s no tea picking.',
        bookingId: 'uji-matcha',
      }),
      pin('shinsekai', 'Shinsekai', [135.5063, 34.6525], 'food', {
        note: 'Retro district under Tsutenkaku tower. Home of kushikatsu (fried skewers).',
        cost: '¥1,500–3,000',
        practical: 'Midosuji subway from Namba to Dobutsuen-mae (2 stops).',
        tips: 'No double-dipping in the shared sauce!',
      }),
    ],
  },
  {
    date: '2027-06-05', dayNum: 10, label: 'Bamboo grove, then Nakazakicho', phase: 'osaka', load: 3,
    blocks: {
      morning: 'Early train to Arashiyama (~45–60 min) to be at the bamboo grove by 8:30; Saturday crowds build fast.',
      afternoon: 'Back to Osaka by early afternoon: Nakazakicho’s vintage shops and hidden cafes.',
      evening: 'Ura-Namba bars.',
    },
    rainPlan: 'If it’s pouring, skip Arashiyama (slippery and grey in heavy rain). Spend the day in Nakazakicho’s cafes and indoor vintage shops instead, then Ura-Namba as planned.',
    pins: [
      pin('arash', 'Arashiyama bamboo grove', [135.6717, 35.0170], 'nature', {
        note: 'The famous bamboo path. Quiet only early in the morning.',
        cost: 'Free',
        practical: 'From Namba: Midosuji subway to Umeda, Hankyu line to Arashiyama via Katsura (~60 min), or JR to Saga-Arashiyama.',
        hours: 'Always open; best before 9:00',
        tips: 'Walk to the Okochi Sanso garden end; most people turn back halfway.',
      }),
      pin('nakazakicho', 'Nakazakicho', [135.5063, 34.7080], 'cafe', {
        note: 'Artsy old neighbourhood of wooden houses turned into vintage boutiques and hidden cafes, just east of Umeda.',
        practical: 'Tanimachi subway line to Nakazakicho Station, or a 10 min walk east from Umeda (check before going).',
        hours: 'Many shops open from ~12:00; some close on weekdays (check before going)',
        tips: 'Wander the narrow lanes rather than hunting one shop; the best cafes have no big signs.',
      }),
      pin('ura', 'Ura-Namba', [135.5060, 34.6640], 'party', {
        note: 'Back-street bars and standing izakaya behind Namba Station.',
        cost: '¥500–800 a drink',
        practical: '5 min walk from the Namba hotel.',
        hours: 'From ~17:00',
        tips: 'Standing bars are friendly and quick; one drink and move on.',
      }),
    ],
  },

  // ── Jeju ──────────────────────────────────────────────────────────
  {
    date: '2027-06-06', dayNum: 11, label: 'Fly to Jeju, Seongsan sunset climb', phase: 'jeju', load: 3,
    blocks: {
      morning: 'Coffee near the hotel. Rapi:t from Namba at ~9:00 (35–40 min) for the 12:00 T’way flight to Jeju.',
      afternoon: 'Land ~2 PM (fill in Korea’s e-Arrival Card beforehand). Taxi to Seongsan (45–80 min), drop bags, climb Seongsan Ilchulbong.',
      evening: 'Black pork BBQ near the hotel.',
    },
    rainPlan: 'If it’s pouring, skip the climb (the stairs get slippery and the view disappears). Bunker de Lumières in Seongsan is an indoor immersive art show in an old bunker (check before going); then black pork BBQ as planned.',
    pins: [
      pin('kix', 'Kansai Airport', [135.2440, 34.4347], 'departure', {
        note: 'T’way Air TW332 to Jeju, 12:00 (check the time when booking).',
        cost: 'Rapi:t ~¥1,500',
        practical: 'Nankai Rapi:t from Namba, 34–39 min. Be at the airport by ~10:00.',
        tips: 'Keep tax-free purchases sealed until you’ve left Japan.',
        bookingId: 'flight-kix-cju',
      }),
      pin('cju', 'Jeju Airport', [126.4930, 33.5113], 'arrival', {
        note: 'Lands ~14:00.',
        cost: 'Taxi to Seongsan ~₩50,000–70,000',
        practical: 'Taxi rank outside arrivals; show the hotel name in Korean. 45–80 min to Seongsan.',
        tips: 'Kakao T app works for taxis. A driver for both Jeju days can cost about the same as two long taxis.',
        bookingId: 'flight-kix-cju',
      }),
      pin('hotel-jeju', 'Hotel base: Seongsan', [126.9280, 33.4590], 'accommodation', {
        note: 'One night on the east coast, close to both hikes.',
        practical: 'Taxi from the airport (45–80 min).',
        tips: 'Pick one with a view of the peak; sunrise from the room is a bonus.',
        bookingId: 'hotel-jeju',
      }),
      pin('sungsan', 'Seongsan Ilchulbong', [126.9425, 33.4580], 'nature', {
        note: 'UNESCO crater peak, 20–30 min climb on stairs with ocean views.',
        cost: '~₩5,000',
        practical: '10 min walk from Seongsan town hotels.',
        hours: 'Summer ~7:00–20:00, tickets until ~19:00',
        tips: 'Closed the first Monday of each month, which is why it’s Sunday. Haenyeo divers sometimes perform at the base in the afternoon.',
        bookingId: 'jeju-taxi-tour',
      }),
      pin('pork', 'Black pork BBQ, Seongsan', [126.9300, 33.4610], 'food', {
        note: 'Jeju’s famous heukdwaeji (black pork), grilled at the table.',
        cost: '~₩20,000–30,000',
        practical: 'Several restaurants within walking distance of the hotel.',
        tips: 'Solo diners: some places have a 2-portion minimum; ask “il-in-bun dwae-yo?” (one portion OK?).',
      }),
    ],
  },
  {
    date: '2027-06-07', dayNum: 12, label: 'Darangshi Oreum, fly to Seoul', phase: 'seoul', load: 3,
    blocks: {
      morning: 'Taxi to Darangshi Oreum (~20 min) for the easy crater loop (~1 h).',
      afternoon: 'Woljeongri Beach cafes, then taxi to Jeju Airport (~45 min).',
      evening: 'Short flight to Gimpo, check in to Myeongdong, easy dinner nearby.',
    },
    rainPlan: 'Skip the oreum (muddy and no view). Spend the morning in Woljeongri’s seaside cafes, or Snoopy Garden in Gujwa, which is partly indoor (check before going), then fly as planned.',
    pins: [
      pin('darang', 'Darangshi Oreum', [126.8133, 33.4747], 'nature', {
        note: 'The “queen of oreums”: easy ~55 min loop around a crater rim, 2.2 km on stairs.',
        cost: 'Free',
        practical: 'Taxi from Seongsan (~20 min) or from Woljeongri (~15 min) (check before going). Small parking lot at the stairs.',
        tips: 'Go in the morning; there’s little shade.',
        bookingId: 'jeju-taxi-tour',
      }),
      pin('woljeong', 'Woljeongri Beach cafes', [126.7960, 33.5560], 'cafe', {
        note: 'Turquoise water and a row of seaside cafes.',
        practical: 'Taxi from Darangshi (~15 min). Airport is ~45 min from here.',
        tips: 'Grab a window seat facing the water; it’s the photo.',
      }),
      pin('gmp', 'Gimpo Airport', [126.8013, 37.5585], 'arrival', {
        note: 'Jeju flights land here (domestic).',
        practical: 'Subway Line 5 → Line 4 to Myeongdong, or taxi (~40 min).',
        tips: 'Domestic flights need your passport too.',
        bookingId: 'flight-cju-gmp',
      }),
      HOTEL_SEOUL,
    ],
  },

  // ── Seoul ─────────────────────────────────────────────────────────
  {
    date: '2027-06-08', dayNum: 13, label: 'Skin clinic day', phase: 'seoul', load: 2,
    blocks: {
      morning: 'Line 4 → Line 9 to Sinnonhyeon / Nonhyeon (~30 min). Consultation and treatments at Daybeau Clinic.',
      afternoon: 'Moclock head spa, a few minutes’ walk away.',
      evening: 'Korean BBQ close to the hotel. Redness is fine, it’s a low-key night.',
    },
    pins: [
      pin('clinic-consult', 'Daybeau Clinic, Gangnam', [127.0237, 37.5085], 'beauty', {
        note: 'Dermatology clinic with English support. Consultation first, then boosters or laser.',
        cost: 'Budget $400–800 for the day',
        practical: '494 Gangnam-daero. Line 9 to Sinnonhyeon, short walk.',
        hours: 'Varies by day (check before going)',
        tips: 'Book the consultation ahead. No makeup, and bring sunscreen and a cap for after.',
        bookingId: 'clinic-consult',
      }),
      pin('head-spa', 'Moclock head spa', [127.0218, 37.5108], 'beauty', {
        note: 'Scalp care and head spa: consultation, scaling, massage.',
        cost: 'From ~₩98,000',
        practical: '2F, 520 Gangnam-daero, Nonhyeon Station Exit 3 (a few minutes from the clinic).',
        hours: 'Weekdays, reservation only (check before going)',
        tips: 'Book it for after the clinic so you can relax.',
        bookingId: 'head-spa',
      }),
    ],
  },
  {
    date: '2027-06-09', dayNum: 14, label: 'Palace, hanok lanes, market', phase: 'seoul', load: 3,
    blocks: {
      morning: 'Gyeongbokgung (closed Tuesdays, so Wednesday works). Line 3 to Gyeongbokgung Station. Guard changing at 10:00.',
      afternoon: 'Walk to Bukchon, then down to Ikseon-dong cafes.',
      evening: 'Gwangjang Market food crawl, then a pocha.',
    },
    pins: [
      pin('gbg', 'Gyeongbokgung', [126.9770, 37.5796], 'temple', {
        note: 'Seoul’s main palace, with the changing of the guard.',
        cost: '₩3,000 (free if you wear hanbok)',
        practical: 'Line 3 to Gyeongbokgung Station, exit 5.',
        hours: '9:00–18:30, last entry 17:30; closed Tuesdays',
        tips: 'Hanbok rental shops near the gate (~₩15,000–30,000) and you get in free.',
      }),
      pin('bukchon', 'Bukchon Hanok Village', [126.9850, 37.5826], 'activity', {
        note: 'Traditional houses on hilly lanes.',
        practical: '15 min walk east of the palace.',
        tips: 'Residents live here, so keep it quiet; there are visiting-hour limits in parts (check before going).',
      }),
      pin('ikseon', 'Ikseon-dong', [126.9900, 37.5740], 'cafe', {
        note: 'Hanok alleys turned into cafes and dessert spots.',
        practical: '15 min walk south of Bukchon, or Line 1/3/5 to Jongno 3-ga.',
        tips: 'Very photogenic, and busy at weekends; Wednesday is good.',
      }),
      pin('gwangjang', 'Gwangjang Market', [126.9997, 37.5700], 'food', {
        note: 'Mung bean pancakes (bindaetteok), mayak gimbap, knife noodles.',
        cost: '₩5,000–15,000',
        practical: '15 min walk east, or Line 1 to Jongno 5-ga.',
        hours: 'Food alley ~9:00–23:00 daily',
        tips: 'Shared benches, so it’s easy to chat. Skip the live octopus stalls.',
      }),
    ],
  },
  {
    date: '2027-06-10', dayNum: 15, label: 'Seongsu cafes + colour analysis', phase: 'seoul', load: 3,
    blocks: {
      morning: 'Line 2 to Seongsu. Cafes and K-beauty flagships.',
      afternoon: 'Personal colour analysis at Hybrid Rainbow Studio in Songpa (~20 min by subway).',
      evening: 'Convenience-store ramyeon at Ttukseom Han River Park at sunset, then a rooftop drink.',
    },
    pins: [
      pin('seongsu', 'Seongsu-dong', [127.0560, 37.5445], 'cafe', {
        note: 'Seoul’s trendiest area: warehouse cafes, pop-ups, K-beauty flagships.',
        practical: 'Line 2 to Seongsu Station.',
        hours: 'Most shops from ~11:00',
        tips: 'Pop-ups change weekly; check Instagram the night before.',
      }),
      pin('colour-analysis', 'Hybrid Rainbow Studio, Songpa', [127.1000, 37.5133], 'beauty', {
        note: 'Personal colour analysis in English with a results booklet and colour cards.',
        cost: '₩60,000–180,000',
        practical: 'Line 2 from Seongsu toward Jamsil (~20 min). Exact address comes with the booking.',
        tips: 'Books up months ahead. Come with no makeup and wear a neutral top.',
        bookingId: 'colour-analysis',
      }),
      pin('ttuk', 'Ttukseom Han River Park', [127.0660, 37.5310], 'food', {
        note: 'Instant ramyeon from the riverside convenience store at sunset.',
        cost: '~₩5,000',
        practical: 'Line 7 to Ttukseom Resort Station.',
        tips: 'Use the ramyeon machine in the CU store. Rooftop bars in Seongsu are a short taxi away after.',
      }),
    ],
  },
  {
    date: '2027-06-11', dayNum: 16, label: 'Hongdae nails + farewell dinner', phase: 'seoul', load: 2,
    blocks: {
      morning: 'Line 2 to Hongik University. OU Nail appointment.',
      afternoon: 'Yeonnam-dong cafes and vintage along the rail park, Olive Young haul.',
      evening: 'Early farewell dinner near the hotel and pack. The flight is ~9:30 AM.',
    },
    pins: [
      pin('ounail', 'OU Nail, Hongdae', [126.9237, 37.5572], 'beauty', {
        note: 'English-friendly nail art salon, 4.9 rating.',
        practical: 'Near Hongik University Station.',
        hours: 'Tue–Sat 10:30–20:30, Sun 10:30–19:30, closed Mon (check before going)',
        tips: 'Book on KakaoTalk (ID OUNAIL). Bring screenshots of designs you like.',
        bookingId: 'ounail',
      }),
      pin('yeonnam', 'Yeonnam-dong', [126.9250, 37.5620], 'cafe', {
        note: 'Leafy cafe street along the Gyeongui Line Forest Park.',
        practical: '10 min walk north of Hongdae.',
        tips: 'Good vintage shops on the side streets. Olive Young is back by the station.',
      }),
      HOTEL_SEOUL,
    ],
  },

  // ── Going home ────────────────────────────────────────────────────
  {
    date: '2027-06-12', dayNum: 17, label: 'Fly home', phase: 'transit-home', load: 0,
    blocks: {
      morning: 'Leave Myeongdong ~6:00 by airport limousine bus or AREX for the ~9:30 Korean Air flight.',
      afternoon: 'Direct to Boston, lands ~10:30 AM the same day.',
      evening: 'Home. Option: fly Sunday the 13th instead for one more Seoul day.',
    },
    pins: [
      pin('icn', 'Incheon Airport', [126.4505, 37.4602], 'departure', {
        note: 'Korean Air KE91 to Boston, ~9:30 (check the time when booking).',
        cost: 'Limousine bus ~₩17,000',
        practical: 'Airport limousine bus from Myeongdong, or AREX from Seoul Station (~1 h).',
        tips: 'Claim the VAT refund at the kiosks before security; keep receipts and passport handy.',
        bookingId: 'flight-icn-bos',
      }),
    ],
  },
].map(d => ({ ...d, camera: cameraFor(d.pins, JAPAN_VIEW) }))
