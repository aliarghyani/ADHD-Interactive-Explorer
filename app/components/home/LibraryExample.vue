<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ locale: 'fa' | 'en' }>()
const marked = ref(true)
</script>

<template>
  <div class="library">
    <strong>{{ locale === 'fa' ? 'وسط کار بودم… کجا مانده بودم؟' : 'Wait, where was I?' }}</strong>
    <svg class="art" viewBox="0 0 540 310" aria-hidden="true">
      <defs>
        <linearGradient id="spine" x2="0" y2="1">
          <stop stop-color="#b1a3ff" />
          <stop offset="1" stop-color="#5a49bd" />
        </linearGradient>
        <linearGradient id="page">
          <stop stop-color="#fffbeb" />
          <stop offset=".47" stop-color="#d5d2f3" />
          <stop offset=".5" stop-color="#b9b4e0" />
          <stop offset=".55" stop-color="#eeebff" />
          <stop offset="1" stop-color="#fffcf0" />
        </linearGradient>
        <pattern id="dots" width="19" height="19" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#b3a5ff" opacity=".23" />
        </pattern>
        <g id="card">
          <rect width="114" height="60" rx="9" fill="#252444" stroke="#aaa0f9" />
          <circle cx="20" cy="19" r="6" fill="#9b92ef" />
          <path d="M36 19h58M16 37h70M16 45h53" stroke="#9793c3" stroke-width="4" stroke-linecap="round" />
        </g>
      </defs>
      <rect x="17" y="12" width="506" height="275" fill="url(#dots)" />
      <g fill="none" stroke="#8c81df" opacity=".48">
        <ellipse cx="270" cy="189" rx="213" ry="87" transform="rotate(-12 270 189)" />
        <ellipse cx="270" cy="189" rx="207" ry="85" transform="rotate(14 270 189)" stroke-dasharray="4 7" />
      </g>
      <g fill="#89f8df">
        <circle cx="80" cy="242" r="5" />
        <circle cx="443" cy="122" r="4" />
        <path d="M98 107l3 11 10 3-10 3-3 11-3-11-10-3 10-3zM398 227l3 10 10 3-10 3-3 11-3-11-10-3 10-3z" />
      </g>
      <g id="pile">
        <use href="#card" transform="translate(103 58) rotate(-17)" />
        <use href="#card" transform="translate(337 26) rotate(15)" />
      </g>
      <g transform="translate(208 14)">
        <rect width="124" height="78" rx="12" fill="#82e8d8" />
        <g stroke="#225b65" stroke-width="5" stroke-linecap="round">
          <path d="M19 23l5 5 10-12M47 22h54M20 45h70M20 59h46" fill="none" />
        </g>
      </g>
      <path d="M270 96v41" stroke="#7cf9dc" stroke-dasharray="4 4" stroke-width="2" />
      <path d="M79 204L143 111Q220 104 270 145Q320 104 397 111L461 204V219L270 283L79 219Z" fill="url(#spine)" stroke="#bcaeff" stroke-width="2" />
      <path d="M96 197L150 113Q215 104 270 148Q325 104 390 113L444 197V211Q345 218 270 270Q195 218 96 211Z" fill="#b4b1da" />
      <path d="M96 197L150 104Q213 98 270 146Q327 98 390 104L444 197Q348 201 270 253Q192 201 96 197Z" fill="url(#page)" />
      <g fill="none" stroke="#a29ccc" stroke-width="4" stroke-linecap="round">
        <path d="M163 132Q205 131 246 160M154 147Q207 147 242 174M145 162Q194 161 239 190M136 177Q188 175 232 202" />
        <path d="M294 160Q335 131 377 132M298 174Q333 147 386 147M301 190Q346 161 395 162M308 202Q352 175 404 177" />
      </g>
      <g v-show="marked">
        <path d="M329 125Q366 155 381 244L360 235L343 257Q331 175 304 138Z" fill="#ff936d" stroke="#dd674c" />
        <path d="M318 139Q345 169 360 224" stroke="#ffd0b5" stroke-width="3" fill="none" />
      </g>
    </svg>
    <div role="group" :aria-label="locale === 'fa' ? 'نشانک کتاب' : 'Bookmark'">
      <button type="button" :aria-pressed="!marked" @click="marked = false">{{ locale === 'fa' ? 'بدون نشانک' : 'No bookmark' }}</button>
      <button type="button" :aria-pressed="marked" @click="marked = true">{{ locale === 'fa' ? 'با نشانک' : 'With bookmark' }}</button>
    </div>
    <p aria-live="polite">
      <template v-if="locale === 'fa'">
        {{ marked ? 'نشانک جای توقف را نشان می‌دهد. لازم نیست شمارهٔ صفحه را در ذهن نگه داری.' : 'سه سفارش کتاب روی میز است. بعد از وقفه از کدام صفحه ادامه می‌دهی؟' }}
      </template>
      <template v-else>
        {{ marked ? 'The bookmark shows where you stopped. You can look up the page instead of holding it in mind.' : 'Three requests are on the desk. After a break, which page do you return to?' }}
      </template>
    </p>
  </div>
</template>

<style scoped>
.library {
  background: radial-gradient(ellipse at 50% 40%, #332c67, transparent 65%), #121428;
  border: 1px solid #393c59;
  border-radius: 1.5rem;
  padding: 1.2rem .75rem;
  text-align: center;
}
strong { color: #d7cdff; font-size: 1.15rem; }
.art { width: 100%; max-height: 18rem; margin-block: .6rem; }
button {
  background: #212139;
  color: #f7f7ff;
  padding: .5rem .85rem;
  min-height: 44px;
  margin: .2rem;
  border-radius: 2rem;
  border: 1px solid #8585a5;
  cursor: pointer;
}
button[aria-pressed="true"] { color: #082621; background: #71ead6; font-weight: 700; }
button:focus-visible { outline: 3px solid #ffbd71; outline-offset: 3px; }
p { max-width: 44ch; margin: .8rem auto 0; color: #ced0e5; }
</style>
