import type { Locale } from '../../domain'
import frame01 from '../../app/assets/shorts/01-cafe-opening.webp'
import frame02 from '../../app/assets/shorts/02-speaker-excited.webp'
import frame03 from '../../app/assets/shorts/03-listener.webp'
import frame04 from '../../app/assets/shorts/04-incoming-call.webp'
import frame05 from '../../app/assets/shorts/05-attention-shift.webp'
import frame06 from '../../app/assets/shorts/06-return.webp'
import frame07 from '../../app/assets/shorts/07-searching-for-thought.webp'
import frame08 from '../../app/assets/shorts/08-lost-thread.webp'

// Draft for scientific and comprehension review. 04D dialogue with the existing educational boundaries.
export const conversationCopy = {
  fa: {
    heading: 'چی داشتم می‌گفتم؟',
    start: 'شروع گفت‌وگو',
    alt: 'دو دوست در کافه با یکدیگر صحبت می‌کنند و یک گوشی روی میز است.',
    interrupted: '«صبر کن… چی داشتم می‌گفتم؟»',
    uninterrupted: '«یه عکس خیلی قدیمی از تهران پیدا کردم!»',
    restart: 'از اول',
    next: 'بعدی',
    back: 'قبلی',
    compare: 'همین گفت‌وگو، بدون تماس',
    retry: 'این بار با تماس',
    failed: 'تصویر بارگیری نشد. دوباره تلاش کنید.',
    descriptions: [
      'دو دوست کنار پنجرهٔ کافه نشسته‌اند.',
      'گوینده با هیجان دستش را بالا می‌برد.',
      'دوستش لبخند می‌زند و گوش می‌دهد.',
      'صفحهٔ گوشی روشن می‌شود.',
      'نگاه گوینده به سمت گوشی می‌رود.',
      'گوینده رو به دوستش برمی‌گردد و مکث می‌کند.',
      'با ابروهای درهم به بالا نگاه می‌کند.',
      'گوینده دست‌هایش را با تردید باز می‌کند.',
    ],
    lines: [
      '«دیروز رفتم یه نمایشگاه…»',
      '«یه چیز جالب دیدم که باید بهت بگم.»',
      '«چی دیدی؟»',
      'گوشی زنگ می‌خورد',
      '«یه لحظه…»',
      '«خب، داشتم می‌گفتم…»',
      'لحظه‌ای سکوت می‌کند.',
    ],
    reply: '«جدی؟ کجای تهران؟»',
    why: 'چه اتفاقی ممکن است افتاده باشد؟',
    reason: 'شاید با جابه‌جایی توجه به تماس، نگه داشتن یا به یاد آوردن نکتهٔ قبلی دشوار شده باشد. شاید هم گوینده هنوز حرفش را کامل در ذهنش شکل نداده بود.',
    clear: 'در این روایت، گوینده بدون وقفه حرفش را ادامه می‌دهد. در زندگی واقعی، حتی بدون وقفه هم ممکن است رشتهٔ کلام از دست برود.',
    memory: 'حافظهٔ کاری',
    memoryText: 'نکته‌ای که می‌خواهیم بگوییم باید برای لحظه‌ای در دسترس ذهن بماند.',
    attention: 'تداخل و جابه‌جایی توجه',
    attentionText: 'اطلاعات و هدف تازه ممکن است دنبال کردن موضوع قبلی را دشوار کنند.',
    science: 'توضیح علمی و حدود آن',
    explanation: 'نگهداری فعال، ظرفیت محدود و کنترل تداخل از ویژگی‌های حافظهٔ کاری‌اند. از این صحنه نمی‌توان فهمید کدام فرایند شناختی یا ناحیهٔ مغزی در رفتار فرد نقش داشته است.',
    source: 'چارچوب علمی حافظهٔ کاری در NIMH',
    cta: 'حافظهٔ کاری را روی نقشه ببینید',
    draft: 'پیش‌نویس آموزشی در انتظار بازبینی علمی',
    note: 'این موقعیت فرضی برای آموزش است و حافظه را نمی‌سنجد یا ADHD را تشخیص نمی‌دهد.',
  },
  en: {
    heading: 'What was I saying?',
    start: 'Start the conversation',
    alt: 'Two friends talking at a café, with a phone on the table.',
    interrupted: '“Wait… what was I saying?”',
    uninterrupted: '“I found a really old photo of Tehran!”',
    restart: 'Start again',
    next: 'Next',
    back: 'Back',
    compare: 'See it without the call',
    retry: 'See it with the call',
    failed: 'The image could not load. Please try again.',
    descriptions: [
      'Two friends sit by a café window.',
      'The speaker raises a finger excitedly.',
      'His friend smiles and listens.',
      'The phone lights up.',
      'The speaker looks down at the phone.',
      'He turns back to his friend and pauses.',
      'He looks up, brow furrowed.',
      'He opens his palms with a puzzled look.',
    ],
    lines: [
      '“I went to an exhibition yesterday…”',
      '“I saw something I wanted to tell you.”',
      '“What did you see?”',
      'The phone rings',
      '“One second…”',
      '“So, I was saying…”',
      'He pauses.',
    ],
    reply: '“Really? Which part of Tehran?”',
    why: 'What might have happened?',
    reason: 'Shifting attention to the call may have made the previous thought harder to maintain or retrieve. It may also have been only partly formed in the first place.',
    clear: 'In this version, the speaker continues without interruption. In everyday life, someone might lose their train of thought even without a break.',
    memory: 'Working memory',
    memoryText: 'The thought we want to express needs to remain available for a short time.',
    attention: 'Interference and shifting attention',
    attentionText: 'New information and goals can make the earlier topic harder to follow.',
    science: 'Scientific explanation and its limits',
    explanation: 'Working memory involves active maintenance, limited capacity and interference control. This scene cannot establish which cognitive process or brain region was involved in a particular person’s behaviour.',
    source: 'NIMH working memory framework',
    cta: 'Explore working memory on the map',
    draft: 'Educational draft pending scientific review',
    note: 'This hypothetical scene is for learning. It does not measure memory or diagnose ADHD.',
  },
} as const


// 04E manifest order. A repeated image can carry a different line.
const frames = [frame01, frame02, frame03, frame04, frame05, frame06, frame07, frame08] as const

export function conversationPaths(locale: Locale) {
  const copy = conversationCopy[locale]
  const scenes = [...copy.lines, copy.interrupted].map((line, index) => ({
    src: frames[index]!,
    alt: copy.descriptions[index]!,
    line,
  }))
  return [
    { switchLabel: copy.compare, steps: scenes },
    {
      switchLabel: copy.retry,
      steps: [
        ...scenes.slice(0, 3),
        { ...scenes[1]!, line: copy.uninterrupted },
        { ...scenes[0]!, line: copy.reply },
      ],
    },
  ] as const
}
