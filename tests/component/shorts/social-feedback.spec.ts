import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ReviewShorts from '../../../app/components/shorts/ReviewShorts.vue'
import SocialFeedbackShort from '../../../app/components/shorts/SocialFeedbackShort.vue'
import { feedbackCopy } from '../../../features/shorts/social-feedback'

const global = { stubs: { NuxtLink: { template: '<a><slot /></a>' } } }

describe('Social feedback review', () => {
  it.each(['en', 'fa'] as const)('offers both localized stories in %s', (locale) => {
    const wrapper = mount(ReviewShorts, { props: { locale }, global })
    expect(wrapper.findAll('a').map(link => link.attributes('to'))).toEqual([
      `/${locale}/shorts/conversation`, `/${locale}/shorts/social-feedback`,
    ])
  })

  it.each(['en', 'fa'] as const)('keeps the words fixed and waits for comparison in %s', async (locale) => {
    const wrapper = mount(SocialFeedbackShort, { props: { locale }, global })
    const quote = locale === 'fa' ? '«این عدد رو دوباره بررسی کنیم.»' : '“Let’s double-check this number.”'
    const [before, during] = wrapper.findAll('button')
    const first = wrapper.get('img').attributes('src')
    await before!.trigger('click')
    expect(wrapper.find('h2,details,a').exists()).toBe(false)
    expect(wrapper.get('.dialogue').text()).toBe(quote)
    await during!.trigger('click')
    expect(wrapper.get('.dialogue').text()).toBe(quote)
    expect(wrapper.get('img').attributes('src')).not.toBe(first)
    expect(wrapper.get('h2').text()).toBe(feedbackCopy[locale].why)
    const copy = feedbackCopy[locale]
    expect(wrapper.text()).toContain(copy.comparison)
    const sections = wrapper.findAll('details')
    expect(sections.map(section => section.get('summary').text())).toEqual([copy.science, copy.brain, copy.sources])
    expect(sections[1]!.text()).toContain(copy.amygdala)
    expect(sections[1]!.text()).toContain(copy.evaluation)
    expect(sections[2]!.text()).toContain(copy.scope)
    expect(sections[2]!.text()).toContain(copy.group)
    expect(wrapper.get('.app-safety-notice').text()).toContain(copy.limits)
    expect(wrapper.findAll('dt')).toHaveLength(5)
    expect(wrapper.get('.explore').attributes('to')).toBe(`/${locale}/map/REG2`)
    expect(wrapper.findAll('details h3').map(el => el.text())).toEqual([
      feedbackCopy[locale].general, feedbackCopy[locale].specific,
    ])
    expect(wrapper.findAll('details a').map(el => [el.get('bdi').text(), el.attributes('href')])).toEqual([
      ['S2.1', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5003767/'],
      ['S2.2', 'https://pubmed.ncbi.nlm.nih.gov/31021136/'],
      ['S2.3', 'https://pubmed.ncbi.nlm.nih.gov/11522965/'],
      ['S2.3', 'https://pubmed.ncbi.nlm.nih.gov/20959860/'],
      ['S2.4', 'https://pubmed.ncbi.nlm.nih.gov/25249408/'],
      ['S2.5', 'https://pubmed.ncbi.nlm.nih.gov/32164655/'],
    ])
    const other = locale === 'fa' ? 'en' : 'fa'
    await wrapper.setProps({ locale: other })
    expect(wrapper.get('.context').text()).toBe(feedbackCopy[other].presentation.context)
    await before!.trigger('click')
    expect(wrapper.get('img').attributes('src')).toBe(first)
    expect(wrapper.get('h2').text()).toBe(feedbackCopy[other].why)
    await wrapper.get('.actions button').trigger('click')
    expect(wrapper.find('h2,details,a').exists()).toBe(false)
  })
})
