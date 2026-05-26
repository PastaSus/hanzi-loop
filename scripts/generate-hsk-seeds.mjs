import { writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const HSK_LEVELS = [2, 3, 4, 5, 6]
const BASE_URL = 'https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/wordlists/exclusive/old'

async function fetchLevel(level) {
  const url = `${BASE_URL}/${level}.json`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to fetch level ${level}: ${res.status}`)
  return res.json()
}

// Pick the best form: prefer non-surname (lowercase pinyin), fallback to first
function bestForm(entry) {
  const forms = entry.forms || []
  if (forms.length === 0) return null
  // Prefer form where pinyin starts with lowercase (not a surname entry)
  const preferred = forms.find(f => {
    const py = f.transcriptions?.pinyin || ''
    return py.length > 0 && py[0] === py[0].toLowerCase()
  })
  return preferred || forms[0]
}

function generateSeedFile(level, entries) {
  // Dedup by simplified character (take first occurrence)
  const seen = new Set()
  const unique = []
  for (const entry of entries) {
    const simp = entry.simplified
    if (!simp || seen.has(simp)) continue
    seen.add(simp)
    unique.push(entry)
  }

  const cards = unique.map(entry => {
    const form = bestForm(entry)
    const pinyin = form?.transcriptions?.pinyin || ''
    const definition = (form?.meanings || []).join('; ')
    return { character: entry.simplified, pinyin, definition }
  })

  const hsKey = `HSK${level}`
  const lines = cards.map(c => {
    const char = c.character.replace(/'/g, "\\'")
    const py = c.pinyin.replace(/'/g, "\\'")
    const def = c.definition.replace(/'/g, "\\'")
    return `  { character: '${char}', pinyin: '${py}', definition: '${def}' }`
  })

  return `// Auto-generated from official HSK ${level}.0 vocabulary list
// Source: https://github.com/drkameleon/complete-hsk-vocabulary

import type { HSK1SeedCard } from './hsk1-seed'

export const HSK${level}_DECK_DATA: HSK1SeedCard[] = [
${lines.join(',\n')},
]
`
}

async function main() {
  const outDir = join(__dirname, '..', 'lib', 'db')

  for (const level of HSK_LEVELS) {
    console.log(`Fetching HSK ${level}...`)
    const data = await fetchLevel(level)
    console.log(`  Got ${data.length} raw entries`)

    const content = generateSeedFile(level, data)
    const filename = `hsk${level}-seed.ts`
    const filepath = join(outDir, filename)
    writeFileSync(filepath, content, 'utf-8')

    // Count unique entries
    const seen = new Set()
    for (const e of data) if (e.simplified && !seen.has(e.simplified)) seen.add(e.simplified)
    console.log(`  Written ${seen.size} unique entries to ${filename}`)
  }

  console.log('\nDone!')
}

main().catch(console.error)
