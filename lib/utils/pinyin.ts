import { pinyin } from 'pinyin-pro'

export function autoFillPinyin(character: string): string {
  if (!character) return ''
  const result = pinyin(character, { toneType: 'symbol', type: 'array' })
  return result.join(' ')
}

export { pinyin as pinyinPro }
