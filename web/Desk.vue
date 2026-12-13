<script setup lang="ts">
import { ref } from 'vue'
import logo from './logo.svg'
import deskArt from './desk-art.svg'
import type { Settings } from './math/generate.ts'

type Lesson = Settings & { title: string; symbol: string; example: string }
const lessons: Lesson[] = [
  { title: '加法热身', symbol: '+', example: '4 + 5', range: 10, mode: '加法', count: 20 },
  { title: '减法练习', symbol: '−', example: '15 − 8', range: 20, mode: '减法', count: 20 },
  { title: '加减混合', symbol: '±', example: '12 + 6', range: 20, mode: '混合', count: 40 },
  { title: '百以内挑战', symbol: '★', example: '72 − 36', range: 100, mode: '混合', count: 40 }
]
const countOverride = ref(0)
const guide = ref<HTMLDialogElement>()
function link({range, mode, count}: Settings) {
  return './math/?' + new URLSearchParams({range: String(range), mode, count: String(countOverride.value || count)})
}
</script>

<template>
  <main>
    <header>
      <img :src="logo" alt="" width="46" height="46">
      <h1>小满书桌</h1>
      <button class="help" @click="guide?.showModal()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6ZM17 11h1"/></svg>
        打印指南
      </button>
    </header>

    <section class="welcome">
      <div>
        <h2>今天练口算</h2>
        <p>选一组练习，<br>或自己设置范围和题量。</p>
        <a class="custom" href="./math/">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm10-10 4 4M13 20h8"/></svg>
          自定义出题
        </a>
      </div>
      <img :src="deskArt" alt="">
    </section>

    <section>
      <div class="heading">
        <h2>快速练习</h2>
        <label>每组题量
          <select v-model="countOverride">
            <option :value="0">推荐题量</option>
            <option v-for="n in [20,40,60]" :key="n" :value="n">{{ n }} 题</option>
          </select>
        </label>
      </div>
      <div class="lessons">
        <a v-for="lesson in lessons" :key="lesson.title" :href="link(lesson)">
          <div class="top">
            <span class="symbol" aria-hidden="true">{{ lesson.symbol }}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
          </div>
          <h3>{{ lesson.title }}</h3>
          <p>{{ lesson.range }} 以内 · {{ countOverride || lesson.count }} 题</p>
          <div class="example"><small>例</small>{{ lesson.example }} = <span>?</span></div>
        </a>
      </div>
    </section>
    <footer>试卷按 A4 纸排版，打印时自动隐藏答案。</footer>

    <dialog ref="guide" aria-labelledby="guide-title">
      <h2 id="guide-title">打印指南</h2>
      <ol>
        <li>选择练习，预览题目。想换题时，点击「换一套题」。</li>
        <li>点击「打印练习纸」，选择打印机或保存为 PDF。手机打印时，请先将手机和打印机连接到同一 Wi-Fi。</li>
        <li>选择 A4 纸、纵向，关闭页眉和页脚。试卷会自动隐藏答案。</li>
      </ol>
      <p>批改时，请保留原来的预览页，打开「查看答案」。刷新页面会重新出题。</p>
      <form method="dialog"><button class="custom">知道了</button></form>
    </dialog>
  </main>
</template>

<style>
*{box-sizing:border-box}
body{background:#f3f8ff;background-image:linear-gradient(#dae7fa88 1px,transparent 1px),linear-gradient(90deg,#dae7fa88 1px,transparent 1px);background-size:26px 26px;color:#182f51;font:16px "PingFang SC","Microsoft YaHei",sans-serif;margin:0}
main{width:min(92%,1060px);margin:clamp(22px,4vh,48px) auto}
header,.heading,.top,label,.example,.help,.custom{display:flex;align-items:center;gap:10px}
header{margin-bottom:26px}
h1,h2,h3,p{margin:0}
h1{font-size:27px;letter-spacing:2px}
a{color:inherit;text-decoration:none}
button,select{font:inherit;color:inherit;cursor:pointer;background:none;border:none}
svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.help{margin-left:auto;font-size:15px;color:#405c81;padding:10px 0 10px 12px}
.help:hover{color:#265ee8}
.welcome{display:flex;align-items:center;justify-content:space-between;background:#fff2bf;border:1px solid #f4d991;border-radius:26px;padding:0 3% 0 5%;min-height:254px}
.welcome img{width:47%;margin:10px 0}
.welcome h2{font-size:clamp(32px,4vw,44px);letter-spacing:2px}
.welcome br{display:none}
.welcome p{color:#535565;margin:10px 0 24px;line-height:1.6}
.custom{width:fit-content;background:#265ee8;color:white;font-size:17px;font-weight:700;border-radius:13px;box-shadow:0 4px #1743ad;padding:13px 24px}
.custom:hover{background:#1b50d1}
.custom:active{transform:translateY(2px);box-shadow:0 2px #1743ad}
.heading,.top{justify-content:space-between}
.heading{margin:34px 0 16px}
h2{font-size:24px}
label{color:#526887;font-size:14px}
select{background:white;border:1px solid #c6d7ed;color:#182f51;padding:8px 10px;border-radius:10px;min-height:40px}
.lessons{display:grid;grid-template-columns:repeat(4,1fr);gap:18px}
.lessons a{--ink:#255ede;--paper:#e6efff;display:block;background:white;padding:22px;border:1px solid #d5e1f1;border-radius:20px;box-shadow:0 4px 0 #dce8f8}
.lessons a:nth-child(2){--ink:#087965;--paper:#daf7eb}
.lessons a:nth-child(3){--ink:#7849cc;--paper:#f1eaff}
.lessons a:nth-child(4){--ink:#c45021;--paper:#ffead8}
.lessons a:hover,.lessons a:focus-visible{border-color:var(--ink);box-shadow:0 4px 0 var(--ink)}
.top{color:var(--ink)}
.symbol{display:grid;place-items:center;background:var(--paper);font:bold 36px/1 Arial,sans-serif;width:50px;height:50px;border-radius:15px;transform:rotate(-6deg)}
.lessons a:nth-child(4) .symbol{font-size:28px}
h3{font-size:21px;margin:16px 0 5px}
.lessons p{font-size:15px;color:#536681}
.example{font:bold 21px Arial,sans-serif;margin-top:18px;border-top:1px dashed #cfdaec;padding-top:16px;gap:7px}
.example small{font:14px "PingFang SC","Microsoft YaHei",sans-serif;color:#627590;margin-right:4px}
.example span{color:var(--ink)}
footer{color:#536681;text-align:center;font-size:14px;margin:30px 0}
dialog{width:min(90%,440px);padding:28px;border:none;color:inherit;border-radius:20px}
dialog::backdrop{background:#14274966}
dialog ol{padding-left:22px;line-height:1.7}
dialog li{margin-bottom:10px}
dialog p{font-size:14px;color:#526887;line-height:1.65}
dialog button{margin:20px auto 4px}
@media(min-width:901px) and (max-height:730px){
main{margin:18px auto}header{margin-bottom:16px}
.welcome{min-height:210px}.welcome img{height:200px;margin:6px 0}
.welcome h2{font-size:34px}.welcome p{margin:6px 0 16px}
.heading{margin:20px 0 12px}.lessons a{padding:16px}h3{margin-top:10px}
.example{padding-top:12px;margin-top:12px}footer{margin:20px 0}
}
@media(max-width:900px){
.lessons{grid-template-columns:repeat(2,1fr)}
.welcome p{max-width:16em}
}
@media(max-width:620px){
header{margin-bottom:16px}
header img{width:36px;height:36px}
h1{font-size:22px}
.help{font-size:14px;gap:6px}
.welcome{min-height:0;position:relative;padding:22px 5% 26px;border-radius:18px}
.welcome h2{font-size:clamp(22px,6.5vw,32px);letter-spacing:0}
.welcome br{display:block}
.welcome p{font-size:13px;margin:8px 0 15px}
.welcome img{position:absolute;width:50%;right:0;bottom:12%;pointer-events:none}
.custom{font-size:15px;padding:10px 14px;gap:6px}
.heading{margin:24px 0 12px}
h2{font-size:20px}
label{font-size:13px;gap:6px}
.lessons{gap:14px 10px}
.lessons a{padding:14px;border-radius:16px}
.symbol{width:38px;height:38px;font-size:28px;border-radius:11px}
.lessons a:nth-child(4) .symbol{font-size:22px}
h3{font-size:18px;margin:12px 0 4px}
.lessons p,footer{font-size:13px}
.example{font-size:clamp(15px,4.4vw,19px);padding-top:12px;margin-top:12px;gap:4px}
.example small{font-size:12px}
}
@media(max-width:360px){.welcome img{width:43%}.lessons a{padding:10px}}
</style>
