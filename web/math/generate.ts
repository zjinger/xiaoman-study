export const modes = { 加法: '加法', 减法: '减法', 混合: '加减法' } as const
export type Mode = keyof typeof modes
export interface Settings {
  range: number
  mode: Mode
  count: number
}
type Operator = '+' | '−'
export type Problem = [left: number, op: Operator, right: number, answer: number]

function shuffle<T>(items: T[]) {
  for (let i=items.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1))
    ;[items[i],items[j]] = [items[j],items[i]]
  }
  return items
}

// a + b = total，也对应 total − b = a，减法同时控制减数和差。
function preferred(a: number, b: number, range: number) {
  const lower = range > 10 && range <= 20 ? 10 : range / 2
  return a + b > lower && Math.min(a,b) >= Math.max(2, Math.ceil(range / 10))
    && a % 10 !== 0 && b % 10 !== 0
}

function prioritizeTeenProblems(items: Problem[], op: Operator, count: number) {
  const focus: Problem[] = [], other: Problem[] = []
  for (const item of items) {
    const [a,,b] = item
    const target = op === '+' ? a < 10 && b < 10 : a % 10 < b % 10
    if (target) focus.push(item)
    else other.push(item)
  }
  // 加法保留两成个位数进位题，减法优先八成退位题。某类不足时用另一类补齐。
  const quota = Math.round(count * (op === '+' ? 0.2 : 0.8))
  return [...focus.splice(0, quota), ...other, ...focus]
}

export function generate({range,mode,count}: Settings): Problem[] {
  const capacity = (range+1)*(range+2)/2
  const mixed = mode==='混合'
  const rows: Problem[] = []
  while(rows.length<count) {
    const size = Math.min(count-rows.length, capacity*(mixed?2:1))
    const plus = mixed ? Math.floor(size/2) + (size%2 && Math.random()<.5 ? 1 : 0)
                       : mode==='加法' ? size : 0
    const round: Problem[] = []
    for(const [op,n] of [['+',plus],['−',size-plus]] as const) {
      if(!n) continue
      const make = (a: number, b: number): Problem => op==='+' ? [a,op,b,a+b] : [a+b,op,b,a]
      // 大范围时直接抽样，避免枚举数千万道题。
      if(range>100) {
        const seen = new Set<number>()
        while(seen.size<n) {
          const a = Math.floor(Math.random()*range)
          const b = 1+Math.floor(Math.random()*range)
          const key = a*range+b
          if(a+b>range || !preferred(a,b,range) || seen.has(key)) continue
          seen.add(key)
          round.push(make(a,b))
        }
      } else {
        const regular: Problem[] = [], easy: Problem[] = [], zeros: Problem[] = []
        for(let a=0;a<=range;a++) {
          for(let b=0;b<=range-a;b++) {
            const item = make(a,b)
            if (!a || !b) zeros.push(item)
            else if (preferred(a,b,range)) regular.push(item)
            else easy.push(item)
          }
        }
        shuffle(regular)
        const ordered = range > 10 && range <= 20
          ? prioritizeTeenProblems(regular, op, n) : regular
        round.push(...ordered.concat(shuffle(easy), shuffle(zeros)).slice(0,n))
      }
    }
    rows.push(...shuffle(round))
  }
  return rows
}
