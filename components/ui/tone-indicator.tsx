'use client'

interface ToneIndicatorProps {
  pinyin: string
  className?: string
}

/**
 * ToneIndicator Component
 *
 * Displays pinyin syllables with tone numbers colored according to the 5 tones:
 * - Tone 1 (High): Red (#E63946)
 * - Tone 2 (Rising): Orange (#E67E22)
 * - Tone 3 (Falling-rising): Green (#27AE60)
 * - Tone 4 (Falling): Blue (#2980B9)
 * - Tone 5 (Neutral): Gray (#95A5A6)
 *
 * Example: "má" → "ma" with "2" in orange
 *
 * The component handles multiple syllables separated by spaces.
 * It extracts the tone number (1-5) from the end of each syllable
 * and applies the corresponding color to a small superscript tone marker.
 */
export function ToneIndicator({ pinyin, className = '' }: ToneIndicatorProps) {
  if (!pinyin) return null

  const toneColors = {
    1: 'text-tone-1',
    2: 'text-tone-2',
    3: 'text-tone-3',
    4: 'text-tone-4',
    5: 'text-tone-5',
  } as const

  const syllables = pinyin.split(/\s+/)

  return (
    <span className={className}>
      {syllables.map((syllable, idx) => {
        // Extract tone number (1-5) from the end of the syllable
        const match = syllable.match(/^(.+?)([1-5])$/)

        if (match) {
          const [, base, tone] = match
          const toneNum = parseInt(tone, 10) as 1 | 2 | 3 | 4 | 5

          return (
            <span key={idx}>
              {base}
              <span className={`text-xs font-bold ${toneColors[toneNum]}`}>
                {tone}
              </span>
              {idx < syllables.length - 1 && ' '}
            </span>
          )
        }

        // Fallback if no tone number found
        return (
          <span key={idx}>
            {syllable}
            {idx < syllables.length - 1 && ' '}
          </span>
        )
      })}
    </span>
  )
}
