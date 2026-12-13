import test from 'node:test'
import assert from 'node:assert/strict'
import { generate } from '../web/math/generate.ts'

test('自定义范围、奇数题量及题库循环', () => {
  for (const range of [1, 5, 10, 15, 20, 64, 65, 100, 9999]) {
    for (const mode of ['加法', '减法', '混合'] as const) {
      for (const count of [1, 17, 35, 60, 101, 999]) {
        const rows = generate({range,mode,count})
        assert.equal(rows.length, count)
        const capacity = (range+1)*(range+2)/2*(mode==='混合'?2:1)
        for(let i=0;i<count;i+=capacity) {
          const part = rows.slice(i,i+capacity)
          assert.equal(new Set(part.map(String)).size, part.length)
        }
        const plus = rows.filter(row=>row[1]==='+').length
        if(mode==='混合') assert.ok(Math.abs(count-2*plus)<=1)
        else assert.equal(plus, mode==='加法'?count:0)
        for(const [a,op,b,c] of rows) {
          assert.ok(Math.min(a,b,c)>=0 && Math.max(a,b,c)<=range)
          assert.equal(c, op==='+'?a+b:a-b)
        }
      }
    }
  }
})

test('20 以内加法以两位数加法为主，保留两成个位数进位题', () => {
  for (const mode of ['加法', '混合'] as const) {
    for (const count of [20, 40, 60]) {
      const plus = generate({range:20, mode, count}).filter(row => row[1] === '+')
      const carry = plus.filter(([a,,b]) => a < 10 && b < 10)
      assert.equal(carry.length, plus.length / 5)
      for (const [a,,b,sum] of plus) {
        assert.ok(sum > 10 && Math.min(a,b) >= 2)
        assert.ok(a !== 10 && b !== 10)
      }
    }
  }
})

test('20 以内减法优先退位，混合模式单独分配减法题量', () => {
  for (const mode of ['减法', '混合'] as const) {
    for (const count of [20, 40, 60]) {
      const minus = generate({range:20, mode, count}).filter(row => row[1] === '−')
      const borrow = minus.filter(([a,,b]) => a % 10 < b % 10)
      assert.equal(borrow.length, minus.length * 0.8)
      for (const [a,,b,c] of minus) {
        assert.ok(a > 10 && Math.min(b,c) >= 2 && b !== 10 && c !== 10)
      }
    }
  }
})

test('按上限选择加数、减数和差，优先覆盖范围的上半段', () => {
  for (const range of [10, 15, 30, 65, 100, 101, 500, 9999]) {
    for (const mode of ['加法', '减法', '混合'] as const) {
      const rows = generate({range, mode, count:range <= 15 ? 20 : 60})
      for (const [a,op,b,c] of rows) {
        const [total,part] = op === '+' ? [c,a] : [a,c]
        assert.ok(total > range / 2)
        assert.ok(Math.min(part,b) >= Math.max(2, Math.ceil(range / 10)))
        assert.ok(part % 10 && b % 10)
      }
    }
  }
})
