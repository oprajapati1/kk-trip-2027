// SHA-256 of each sync code allowed to save data (the code itself lives only in the sync link).
// New code: node -e "console.log(require('crypto').createHash('sha256').update('CODE').digest('hex'))"
export const ALLOWED_CODE_HASHES = [
  '8e72fd9163f49a2de839ed85abbc9b305e4008049953a89d86b7c6496a8eed15', // KK (2026-12-10)
]

export async function isAllowedCode(code) {
  if (typeof code !== 'string' || code.length < 16 || code.length > 64) return false
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code))
  const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
  return ALLOWED_CODE_HASHES.includes(hex)
}
