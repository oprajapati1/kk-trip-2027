// Turn "¥5,000" into "$33 (¥5,000)" so KK sees dollars first, local money after.
const NUM = '\\d{1,3}(?:,\\d{3})+|\\d+'
const PRICE = new RegExp(`(\\()?(~)?([¥₩])(${NUM})(?:–(${NUM}))?(\\+)?(\\))?`, 'g')

function toDollars(amount, perDollar) {
  const usd = Number(amount.replace(/,/g, '')) / perDollar
  if (usd < 1) return 1 // never "$0"
  if (usd >= 100) return Math.round(usd / 5) * 5
  return Math.round(usd)
}
const fmt = n => n.toLocaleString('en-US')

export function withDollars(text, rates) {
  if (typeof text !== 'string') return text
  return text.replace(PRICE, (all, open, tilde = '', sym, lo, hi, plus = '', close) => {
    const per = sym === '¥' ? rates.JPY : rates.KRW
    const lowD = toDollars(lo, per)
    const usd = `${tilde}$${fmt(lowD)}${hi ? '–' + fmt(Math.max(lowD, toDollars(hi, per))) : ''}${plus}`
    const local = `${tilde}${sym}${lo}${hi ? '–' + hi : ''}${plus}`
    // Already in brackets, like "(¥100)": keep one pair, giving "($1 · ¥100)"
    if (open && close) return `(${usd} · ${local})`
    return `${open ?? ''}${usd} (${local})${close ?? ''}`
  })
}
