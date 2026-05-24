import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DictionaryEntry } from './dictionary-entry'
import type { CedictEntry } from '@/types/dictionary'

const hskEntry: CedictEntry = {
  simplified: '你好',
  traditional: '你好',
  pinyin: 'nǐ hǎo',
  pinyinNumeric: 'ni3 hao3',
  definition: 'hello / hi',
  hskLevel: 1,
}

const nonHskEntry: CedictEntry = {
  simplified: 'foo',
  pinyin: 'fú',
  definition: 'some non-HSK word',
}

const entryWithTraditional: CedictEntry = {
  simplified: '学习',
  traditional: '學習',
  pinyin: 'xué xí',
  pinyinNumeric: 'xue2 xi2',
  definition: 'to study / to learn',
  hskLevel: 1,
}

describe('DictionaryEntry', () => {
  it('renders simplified character', () => {
    render(<DictionaryEntry entry={hskEntry} />)
    expect(screen.getByText('你好')).toBeInTheDocument()
  })

  it('renders traditional character when different from simplified', () => {
    render(<DictionaryEntry entry={entryWithTraditional} />)
    expect(screen.getByText('學習')).toBeInTheDocument()
  })

  it('does not show traditional character when same as simplified', () => {
    render(<DictionaryEntry entry={hskEntry} />)
    const tradElements = screen.queryAllByText('你好')
    expect(tradElements.length).toBe(1)
  })

  it('renders pinyin with tone marks', () => {
    render(<DictionaryEntry entry={hskEntry} />)
    expect(screen.getByText('nǐ hǎo')).toBeInTheDocument()
  })

  it('falls back to numeric pinyin when tone-marked pinyin is absent', () => {
    const entryNoTone: CedictEntry = {
      ...hskEntry,
      pinyin: undefined,
    }
    render(<DictionaryEntry entry={entryNoTone} />)
    expect(screen.getByText('ni3 hao3')).toBeInTheDocument()
  })

  it('renders definition', () => {
    render(<DictionaryEntry entry={hskEntry} />)
    expect(screen.getByText('hello / hi')).toBeInTheDocument()
  })

  it('shows HSK level badge for HSK-tagged entries', () => {
    render(<DictionaryEntry entry={hskEntry} />)
    expect(screen.getByText('HSK 1')).toBeInTheDocument()
  })

  it('shows Unlisted badge for non-HSK entries', () => {
    render(<DictionaryEntry entry={nonHskEntry} />)
    expect(screen.getByText('Unlisted')).toBeInTheDocument()
  })

  it('shows Add to Deck button for HSK entries when onAddToDeck provided', () => {
    const onAdd = vi.fn()
    render(<DictionaryEntry entry={hskEntry} onAddToDeck={onAdd} />)
    expect(screen.getByText('+ Add to Deck')).toBeInTheDocument()
  })

  it('does not show Add to Deck button for non-HSK entries', () => {
    const onAdd = vi.fn()
    render(<DictionaryEntry entry={nonHskEntry} onAddToDeck={onAdd} />)
    expect(screen.queryByText('+ Add to Deck')).not.toBeInTheDocument()
  })

  it('does not show Add to Deck button when onAddToDeck is not provided', () => {
    render(<DictionaryEntry entry={hskEntry} />)
    expect(screen.queryByText('+ Add to Deck')).not.toBeInTheDocument()
  })

  it('calls onAddToDeck when Add to Deck is clicked', async () => {
    const onAdd = vi.fn()
    const user = userEvent.setup()
    render(<DictionaryEntry entry={hskEntry} onAddToDeck={onAdd} />)
    await user.click(screen.getByText('+ Add to Deck'))
    expect(onAdd).toHaveBeenCalledWith(hskEntry)
  })

  it('calls onAddToDeck each time Add to Deck is clicked', async () => {
    const onAdd = vi.fn()
    const user = userEvent.setup()
    render(<DictionaryEntry entry={hskEntry} onAddToDeck={onAdd} />)
    await user.click(screen.getByText('+ Add to Deck'))
    await user.click(screen.getByText('+ Add to Deck'))
    expect(onAdd).toHaveBeenCalledTimes(2)
  })
})
