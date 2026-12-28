import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ConversationShort from '../../../app/components/shorts/ConversationShort.vue'
import ConversationEntry from '../../../app/components/shorts/ConversationEntry.vue'
import { conversationCopy } from '../../../features/shorts/conversation'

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

  it('keeps the active story on language change and resets optional detail on replay', async () => {
    const wrapper = mount(ConversationShort, {
      props: { locale: 'en' },
      global: { stubs: { NuxtLink: true } },
    })
    expect(wrapper.find('details').exists()).toBe(false)
    await wrapper.get('.primary').trigger('click')
    expect(wrapper.get('figcaption').text()).toContain('Incoming call')
    await wrapper.setProps({ locale: 'fa' })
    expect(wrapper.get('figcaption').text()).toContain('تماس ورودی')
    await wrapper.get('.primary').trigger('click')
    expect(wrapper.get('figcaption').text()).toContain('چی داشتم می‌گفتم؟')
    expect(wrapper.get('.explore').attributes('to')).toBe('/fa/map/REG2')
    const details = wrapper.get('details').element as HTMLDetailsElement
    details.open = true
    await wrapper.get('.primary').trigger('click')
    expect(wrapper.find('details').exists()).toBe(false)
    expect(wrapper.get('figcaption').text()).toContain('نمایشگاه')
  })
})
