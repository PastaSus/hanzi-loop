import { describe, it, expect } from 'vitest'
import { generateUUID } from '@/lib/utils/uuid'

describe('UUID Generation', () => {
  it('generates a valid UUID v4', () => {
    const uuid = generateUUID()

    // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

    expect(uuid).toMatch(uuidRegex)
  })

  it('generates unique UUIDs', () => {
    const uuid1 = generateUUID()
    const uuid2 = generateUUID()
    const uuid3 = generateUUID()

    expect(uuid1).not.toBe(uuid2)
    expect(uuid2).not.toBe(uuid3)
    expect(uuid1).not.toBe(uuid3)
  })

  it('generates 36-character UUIDs with hyphens', () => {
    const uuid = generateUUID()
    expect(uuid).toHaveLength(36)
    expect(uuid.split('-')).toHaveLength(5)
  })
})
