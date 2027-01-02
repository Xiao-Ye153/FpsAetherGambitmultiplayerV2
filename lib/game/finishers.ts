import { TITANS, TITAN_NAMES } from './titans'
import { sfx } from './sfx'
// Animasi kill per jenis bidak: 5 per bidak (30 total). Adegannya ada di titans.ts dan folder anim/.
export const FINISH: Record<string, { n: string; f: (c: any) => Promise<void> }[]> = Object.fromEntries(
  Object.keys(TITANS).map(t => [t, TITANS[t].map((scene, i) => ({
    n: TITAN_NAMES[t][i],
    f: async (c: any) => {
      c.g.rotation.y = Math.atan2(c.D.x, c.D.z); c.title(TITAN_NAMES[t][i]); sfx('charge')
      await scene(c)
      await c.st.tw(.2, () => { }); c.title('')
    }
  }))]))
