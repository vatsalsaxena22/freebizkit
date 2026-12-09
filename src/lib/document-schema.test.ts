import { describe, expect, it } from 'vitest'
import { sampleDocument } from '@/data/fixtures'
import { documentSchema } from './document-schema'

describe('documentSchema tax and discount', () => {
  it('treats empty tax and discount as zero', () => {
    const r = documentSchema.safeParse({
      ...sampleDocument('invoice'),
      taxRate: '',
      discountValue: '  ',
    })
    expect(r.success).toBe(true)
    expect(r.data?.taxRate).toBe('0')
    expect(r.data?.discountValue).toBe('0')
  })
  it('still rejects negative or out-of-range values', () => {
    const base = sampleDocument('invoice')
    expect(documentSchema.safeParse({ ...base, taxRate: '-1' }).success).toBe(false)
    expect(
      documentSchema.safeParse({ ...base, discountType: 'percent', discountValue: '150' }).success,
    ).toBe(false)
  })
})
