import type { Locale } from '../../domain'

// RES-01 review copy only. Never assign the R1 review date to this proposal.
// The English edge and evidence notes are proposed qualifications for the pack.
type ScopeText = Readonly<{
  status: string
  support: string
  limitation: string
  finding: string
  boundary: string
  references: typeof references
  role: string
  caution: string
  explanations: Readonly<Partial<Record<string, string>>>
}>

const references = {
  stress: { label: 'Shields et al. (2016)', href: '#source-SRC_SHIELDS_STRESS_META_2016' },
  boundary: { label: 'Schweizer et al. (2019)', href: 'https://pubmed.ncbi.nlm.nih.gov/31021136/' },
} as const
export const stressScope: Partial<Record<Locale, ScopeText>> = {
  en: {
    status: 'Draft qualification pending scientific review',
    support: 'Direct evidence covers only acute stress and performance on working memory tasks.',
    limitation: 'Greater demands on working memory are one possible explanation. These studies do not provide direct intervention evidence for either complete pathway to everyday behaviour.',
    finding: 'On average, performance on working memory tasks was poorer under acute stress. Results vary by task and person. These findings are not specific to ADHD and cannot predict an individual response.',
    boundary: 'Emotional information and acute stress are distinct. How emotional material affects working memory can depend on whether it is pleasant or unpleasant and how relevant it is to the task.',
    references,
    role: 'One hypothesis is that the task places greater demands on working memory.',
    caution: 'Greater demands on working memory are a hypothesis. These studies provide no direct intervention evidence for the full pathway.',
    explanations: {
      PATH_BEH4_STRESS: 'Acute stress may make working memory tasks harder. One possible everyday difficulty is losing track of what you were doing.',
      PATH_BEH5_STRESS: 'Acute stress may make working memory tasks harder. In everyday life, someone might have trouble following the steps in order.',
      CM_CTX2_BEH4_REG2: 'Under acute stress, people may perform less well on working memory tasks. Losing track of where you left off is one possible everyday example.',
      CM_CTX2_BEH5_REG2: 'Under acute stress, people may perform less well on working memory tasks. Mixing up the order of steps is one possible everyday example.',
    },
  },
  fa: {
    status: 'پیشنهاد در انتظار بازبینی علمی',
    support: 'شواهد مستقیم فقط به استرس حاد و عملکرد در تکالیف حافظهٔ کاری مربوط‌اند.',
    limitation: 'افزایش نیاز به استفاده از حافظهٔ کاری فقط یک توضیح احتمالی است. این پژوهش‌ها برای هیچ‌یک از دو مسیر کامل تا رفتار روزمره شواهد مداخله‌ای مستقیم ارائه نمی‌کنند.',
    finding: 'در شرایط استرس حاد، عملکرد در تکالیف حافظهٔ کاری به‌طور میانگین ضعیف‌تر بود. نتیجه بسته به تکلیف و فرد فرق می‌کند. این یافته‌ها مختص اختلال کم‌توجهی‌ـ‌بیش‌فعالی نیستند و واکنش یک فرد را پیش‌بینی نمی‌کنند.',
    boundary: 'اطلاعات هیجانی و استرس حاد دو مفهوم جداگانه‌اند. اثر این اطلاعات بر حافظهٔ کاری می‌تواند به خوشایند یا ناخوشایند بودنشان و ارتباطشان با تکلیف بستگی داشته باشد.',
    references,
    role: 'یک فرضیه این است که نیاز به حافظهٔ کاری بیشتر می‌شود.',
    caution: 'افزایش نیاز به حافظهٔ کاری یک فرضیه است. این پژوهش‌ها برای کل مسیر شواهد مداخله‌ای مستقیم ارائه نمی‌کنند.',
    explanations: {
      PATH_BEH4_STRESS: 'استرس حاد ممکن است انجام تکالیف حافظهٔ کاری را سخت‌تر کند. در زندگی روزمره، یکی از دشواری‌های احتمالی این است که یادتان برود کجای کار بودید.',
      PATH_BEH5_STRESS: 'استرس حاد ممکن است انجام تکالیف حافظهٔ کاری را سخت‌تر کند. در زندگی روزمره شاید دنبال کردن مراحل به ترتیب درست دشوار شود.',
      CM_CTX2_BEH4_REG2: 'در شرایط استرس حاد، ممکن است عملکرد در تکالیف حافظهٔ کاری ضعیف‌تر شود. در زندگی روزمره، برای مثال، شاید یادتان برود کجای کار بودید.',
      CM_CTX2_BEH5_REG2: 'در شرایط استرس حاد، ممکن است عملکرد در تکالیف حافظهٔ کاری ضعیف‌تر شود. در زندگی روزمره، برای مثال، شاید ترتیب مراحل را اشتباه کنید.',
    },
  },
}

export function stressEdgeNote(edgeId: string | undefined, locale: Locale, detailed = false) {
  const scope = stressScope[locale]
  if (!scope || edgeId !== 'EDGE_CTX2_REG2_MODULATES') return undefined
  const support = `${scope.status} · ${scope.support}`
  return detailed ? `${support} ${scope.limitation}` : support
}
