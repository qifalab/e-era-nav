import { describe, expect, it } from 'vitest'
import { mathWorkbenchEnabled } from './mathWorkbench'
import { categories, services, serviceBySlug } from './services'

const expectedUrls = {
  'era-passport': 'https://account.emoera.com/',
  'era-ide': 'https://ide.emoera.com/',
  'era-cloud': 'https://cloud.emoera.com/',
  'era-trust': 'https://trust.emoera.com/',
  'era-lottery': 'https://choujiang.emoera.com/',
  'era-id': 'https://neweid.emoera.com/',
  'era-clipboard': 'https://code.emoera.cn/',
  'era-registration': 'https://acm.emoera.cn/',
  'era-image-host': 'https://image.emoera.cn/',
  'era-forum': 'https://ideawit.com/',
  'era-git': 'https://git.emoera.com/explore/repos',
  'eacm-rank': 'https://rank.eacm.cn/u',
  'acm-team': 'https://acm.emoera.com/',
  'era-team': 'https://we.emoera.com/',
  'era-developer': 'https://developer.emoera.com/',
  'miaoji-lab': 'https://home.miaojilab.cn/',
  'era-oj': 'https://oj.emoera.com/',
  'qifa-lab': 'https://www.qifalab.cn/qifalab-v1/',
  'duya-note': 'https://www.duya.website/',
  eacm: 'https://eacm.cn/',
  ...(mathWorkbenchEnabled ? { 'math-workbench': 'https://2141724411.github.io/math-workbench/' } : {}),
}

describe('service catalog', () => {
  it('preserves the active services in four regions', () => {
    expect(categories).toHaveLength(4)
    expect(services).toHaveLength(mathWorkbenchEnabled ? 21 : 20)
    expect(
      categories.map((category) => services.filter((service) => service.category === category.slug).length),
    ).toEqual([mathWorkbenchEnabled ? 3 : 2, 6, 6, 6])
  })

  it('uses unique stable slugs and HTTPS destinations', () => {
    expect(new Set(services.map((service) => service.slug)).size).toBe(services.length)
    services.forEach((service) => {
      expect(service.url).toMatch(/^https:\/\//)
      expect(service.name).toBeTruthy()
      expect(service.description).toBeTruthy()
      expect(service.position).toHaveLength(3)
    })
  })

  it('only resolves the optional member project when listed', () => {
    expect(Boolean(serviceBySlug['math-workbench'])).toBe(mathWorkbenchEnabled)
  })

  it('retains the current production destinations', () => {
    expect(
      Object.fromEntries(services.map(({ slug, url }) => [slug, url])),
    ).toEqual(
      expectedUrls,
    )
  })
})
