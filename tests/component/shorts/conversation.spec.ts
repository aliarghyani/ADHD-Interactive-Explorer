import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ConversationShort from '../../../app/components/shorts/ConversationShort.vue'
import ConversationEntry from '../../../app/components/shorts/ConversationEntry.vue'
import { conversationCopy, conversationPaths } from '../../../features/shorts/conversation'

describe('Conversation review pilot', () => {
  it.each(['en', 'fa'] as const)('shows a single localized entry for %s', (locale) => {
    const wrapper = mount(ConversationEntry, {
      props: { locale },
      global: { stubs: { NuxtLink: { template: '<a><slot /></a>' } } },
    })
    const link = wrapper.get('a')
    expect(link.attributes('to')).toBe(`/${locale}/shorts/conversation`)
    expect(link.text()).toContain(conversationCopy[locale].heading)
    expect(link.text()).toContain(conversationCopy[locale].start)
    expect(link.get('img').attributes('alt')).toBe(conversationCopy[locale].alt)
    expect(wrapper.findAll('a')).toHaveLength(1)
  })

  afterEach(() => vi.restoreAllMocks())

  it.each(['en', 'fa'] as const)('matches the 04E sequences in %s', (locale) => {
    const [call, quiet] = conversationPaths(locale)
    expect(call.steps.map(step => step.src)).toHaveLength(8)
    expect(new Set(call.steps.map(step => step.src)).size).toBe(8)
    expect(quiet.steps.slice(0, 3)).toEqual(call.steps.slice(0, 3))
    expect(quiet.steps.map(step => step.src)).toEqual([0, 1, 2, 1, 0].map(i => call.steps[i]!.src))
    expect(quiet.steps[4]!.line).toBe(conversationCopy[locale].reply)
  })

  it('keeps the active story on language change and resets optional detail on replay', async () => {
    vi.spyOn(HTMLImageElement.prototype, 'decode').mockResolvedValue(undefined)
    const wrapper = mount(ConversationShort, {
      props: { locale: 'en' },
      global: { stubs: { NuxtLink: true } },
    })
    async function advance(count: number) {
      for (let i = 0; i < count; i++) {
        await wrapper.get('.primary').trigger('click')
        await flushPromises()
      }
    }
    await advance(3)
    expect(wrapper.get('figcaption').text()).toContain('The phone rings')
    await wrapper.setProps({ locale: 'fa' })
    expect(wrapper.get('figcaption').text()).toContain('گوشی زنگ می‌خورد')
    await advance(4)
    expect(wrapper.get('figcaption').text()).toContain('چی داشتم می‌گفتم؟')
    expect(wrapper.get('.explore').attributes('to')).toBe('/fa/map/REG2')
    const details = wrapper.get('details').element as HTMLDetailsElement
    details.open = true
    await advance(1)
    expect(wrapper.find('details').exists()).toBe(false)
    expect(wrapper.get('figcaption').text()).toContain('نمایشگاه')
  })

  it('ignores a delayed decode after the reader moves back', async () => {
    let release!: () => void
    const delayed = new Promise<void>((resolve) => { release = resolve })
    vi.spyOn(HTMLImageElement.prototype, 'decode').mockReturnValueOnce(delayed).mockResolvedValue(undefined)
    const wrapper = mount(ConversationShort, {
      props: { locale: 'en' },
      global: { stubs: { NuxtLink: true } },
    })
    await wrapper.get('.primary').trigger('click')
    await wrapper.get('.primary').trigger('keydown', { key: 'ArrowLeft' })
    await flushPromises()
    release()
    await flushPromises()
    expect(wrapper.get('figcaption').text()).toContain('1 of 8')
    expect(wrapper.get('img.active').attributes('alt')).toBe(conversationCopy.en.descriptions[0])
  })

  it('holds the original scene through a failed decode and allows retry', async () => {
    vi.spyOn(HTMLImageElement.prototype, 'decode').mockRejectedValueOnce(new Error()).mockResolvedValue(undefined)
    const wrapper = mount(ConversationShort, {
      props: { locale: 'en' },
      global: { stubs: { NuxtLink: true } },
    })
    await wrapper.get('.primary').trigger('click')
    await flushPromises()
    expect(wrapper.get('[role=alert]').text()).toEqual(conversationCopy.en.failed)
    expect(wrapper.get('figcaption').text()).toContain('exhibition')
    await wrapper.get('.primary').trigger('click')
    await flushPromises()
    expect(wrapper.get('figcaption').text()).toContain('something')
    expect(wrapper.find('[role=alert]').exists()).toBe(false)
  })
})
