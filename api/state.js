// GET /api/state?code=…  → { version, data }   PUT { baseVersion, data } → { version } or 409
import { handleState, makeRedisStore } from './_state.js'
import { isAllowedCode } from './_codes.js'

const run = request => handleState(request, { store: makeRedisStore(), isAllowed: isAllowedCode })
export const GET = run
export const PUT = run
