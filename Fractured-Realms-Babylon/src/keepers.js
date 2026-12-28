// All the keepers together, whichever file they are written in.
import { BOSSES as OLD, Boss, Bob, Choir, Orrery } from './bosses.js'
import { CLASSES, MORE } from './bosses2.js'
import { FLAT, MADE } from './bosses3.js'
export const BOSSES = { ...OLD, ...MORE, ...FLAT }
const ALL = { bob: Bob, choir: Choir, orrery: Orrery, ...CLASSES, ...MADE }
export const makeBoss = (G, kind) => new (ALL[kind] ?? Boss)(G, kind, BOSSES[kind])
