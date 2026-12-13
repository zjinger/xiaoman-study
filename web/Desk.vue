<script setup lang="ts">
import logo from './logo.svg'
import type { Settings } from './math/generate.ts'

const lessons: (Settings & { title: string })[] = [
  { title: '加法热身', range: 10, mode: '加法', count: 20 },
  { title: '减法练习', range: 20, mode: '减法', count: 20 },
  { title: '加减混合', range: 20, mode: '混合', count: 40 }
]
function link({range, mode, count}: Settings) {
  return './math/?' + new URLSearchParams({range: String(range), mode, count: String(count)})
}
</script>

<template>
  <main>
    <header><img :src="logo" alt="" width="50" height="50"><h1>小满书桌</h1></header>
    <section>
      <h2>今天练口算</h2>
      <p>选一组练习，预览后就能打印。</p>
      <a v-for="lesson in lessons" :key="lesson.title" :href="link(lesson)">
        <b>{{ lesson.title }}</b>
        <span>{{ lesson.range }} 以内 · {{ lesson.count }} 题</span>
        <i aria-hidden="true">→</i>
      </a>
      <a class="custom" href="./math/">自定义口算练习</a>
    </section>
  </main>
</template>

<style>
body{background-color:#eef5ff;background-image:linear-gradient(#dae7fa88 1px,transparent 1px),linear-gradient(90deg,#dae7fa88 1px,transparent 1px);background-size:26px 26px;color:#182f51;font:16px "PingFang SC","Microsoft YaHei",sans-serif;margin:0}
main{width:min(92%,620px);margin:clamp(32px,10vh,110px) auto}
header,a{display:flex;align-items:center;gap:14px}
h1{font-size:30px;letter-spacing:2px}
section{background:white;border:1px solid #d5e1f1;padding:clamp(20px,5vw,44px);border-radius:6px;box-shadow:0 6px 18px #385d8d12;margin-top:14px}
h2{margin:0;font-size:25px}
p{color:#536681;margin:8px 0 24px}
a{color:inherit;padding:23px 0;border-top:1px dashed #c2cfe1;text-decoration:none}
a:hover b{color:#265ee8}
span{margin-left:auto;font-size:14px;color:#536681}
i{font:22px Arial;color:#265ee8}
.custom{background:#265ee8;color:white;border:0;justify-content:center;padding:15px;border-radius:12px;margin-top:14px;font-weight:bold}
.custom:hover{background:#164ed6}
</style>
