// All the keepers together, whichever file they are written in.
import { BOSSES as OLD, Boss, Bob, Choir, Orrery } from './bosses.js'
import { CLASSES, MORE } from './bosses2.js'
export const BOSSES = { ...OLD, ...MORE }
const ALL = { bob: Bob, choir: Choir, orrery: Orrery, ...CLASSES }
export const makeBoss = (G, kind) => new (ALL[kind] ?? Boss)(G, kind, BOSSES[kind])
