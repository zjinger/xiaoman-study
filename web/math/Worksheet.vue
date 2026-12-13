<script setup>
import { computed, reactive, ref, watch } from 'vue'
import Pencil from '../Pencil.vue'
import { generate } from './generate.js'
import './worksheet.css'

const query = new URLSearchParams(location.search)
const modes = { 加法: '加法', 减法: '减法', 混合: '加减法' }
const settings = reactive({
  range: Number(query.get('range') ?? 10),
  mode: Object.hasOwn(modes, query.get('mode')) ? query.get('mode') : '混合',
  count: Number(query.get('count') ?? 40)
})
const fields = [
  { key: 'range', title: '数字上限', options: [10, 20, 100], unit: '以内', max: 9999 },
  { key: 'mode', title: '运算方式', options: Object.keys(modes) },
  { key: 'count', title: '总题数', options: [20, 40, 60], unit: '题', max: 999 }
]
const answers = ref(false)
const rows = ref([])
const columns = computed(() => settings.range <= 100 ? 4 : settings.range < 1000 ? 3 : 2)
const error = computed(() => {
  for (const { key, title, max } of fields) {
    const value = settings[key]
    if (max && (!Number.isInteger(value) || value < 1 || value > max)) {
      return title + '请输入 1 到 ' + max + ' 之间的整数'
    }
  }
  return ''
})
const notice = computed(() => {
  const { range, mode, count } = settings
  const capacity = (range + 1) * (range + 2) / 2 * (mode === '混合' ? 2 : 1)
  return error.value || (count > capacity ? '当前范围有 ' + capacity + ' 种算式，全部出完后将重复练习。' : '')
})
const pages = computed(() => {
  const count = rows.value.length
  const total = Math.ceil(count / (columns.value * 15))
  return Array.from({length: total}, (_, i) => {
    const items = rows.value.slice(Math.floor(i * count / total), Math.floor((i + 1) * count / total))
    return { items, height: Math.min(30, 220 / Math.ceil(items.length / columns.value)) + 'mm' }
  })
})
function refresh() {
  answers.value = false
  rows.value = error.value ? [] : generate(settings)
}
function printSheet() {
  window.print()
}
watch(settings, refresh, { immediate: true })
</script>

<template>
<main>
  <header>
    <Pencil />
    <h1>口算练习</h1>
    <a class="back" href="../">返回小满书桌</a>
  </header>
  <div class="layout">
    <aside>
      <h2>出题设置</h2>
      <fieldset v-for="field in fields" :key="field.key">
        <legend>{{ field.title }}</legend>
        <div class="row" :id="field.key">
          <button v-for="value in field.options" :key="value" :aria-pressed="settings[field.key] === value"
            @click="settings[field.key] = value">{{ value }}{{ field.unit }}</button>
        </div>
        <label v-if="field.max" class="custom">自定义
          <input v-model.number="settings[field.key]" :id="field.key + 'Input'" :aria-label="field.title"
            type="number" inputmode="numeric" required min="1" :max="field.max">
          {{ field.unit }}
        </label>
      </fieldset>
<div class="actions">
<button id="refresh" :disabled="!!error" @click="refresh"><svg viewBox="0 0 24 24"><path d="M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6"/></svg>换一套题</button>
<button id="print" :disabled="!!error" @click="printSheet"><svg viewBox="0 0 24 24"><path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6ZM17 11h1"/></svg>打印练习纸</button>
</div>
<details><summary>如何连接打印机？</summary>请连接家里的 Wi-Fi，在系统打印窗口选择打印机，使用 A4 纵向，关闭页眉和页脚。若手机找不到打印机，可用已安装打印机的电脑打开此页。也可以从打印窗口保存 PDF。</details>
</aside>

    <section>
      <div class="row toolbar">
        <div aria-live="polite"><b>试卷预览</b>　<span v-if="!error">A4 · {{ settings.count }} 题 · {{ pages.length }} 页</span></div>
        <label>查看答案<input id="answers" v-model="answers" type="checkbox" role="switch"></label>
      </div>
      <div id="notice" role="status">{{ notice }}</div>
      <div :class="{ show: answers, wide: columns === 3, long: columns === 2 }">
        <article v-for="(page,i) in pages" :key="i">
          <h3>{{ settings.range }}以内{{ modes[settings.mode] }}口算练习<span v-if="pages.length > 1">（{{ i+1 }}/{{ pages.length }}）</span></h3>
          <div class="row meta"><span>姓名</span><span>日期</span><span>用时</span></div>
          <div class="sheet" :style="{ '--height': page.height }">
            <div v-for="([a,op,b,result],j) in page.items" :key="j" class="problem">
              <span>{{ a }}</span><span>{{ op }}</span><span>{{ b }}</span><span>=</span><span class="answer">{{ result }}</span>
            </div>
          </div>
        </article>
      </div>
      <footer>打印时自动隐藏答案</footer>
    </section>
  </div>
</main>
</template>
