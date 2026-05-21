/**
 * Generate a UUID v4 string.
 * Uses the native crypto.randomUUID() if available (modern browsers).
 * Falls back to simple pseudo-random implementation for Node.js environments.
 */
export function generateUUID(): string {
  // Use native crypto.randomUUID if available (Node.js 15.7.0+ and modern browsers)
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }

  // Fallback: simple v4 UUID generation
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}
