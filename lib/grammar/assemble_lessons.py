import os

head = r"""import type { GrammarLesson, GrammarExample, WordBreakdown } from '@/types'

function e(
  sentence: string,
  pinyin: string,
  translation: string,
  breakdown: WordBreakdown[],
): GrammarExample {
  return { sentence, pinyin, translation, breakdown }
}

function w(word: string, pinyin: string, translation: string, role: WordBreakdown['role']): WordBreakdown {
  return { word, pinyin, translation, role }
}

export const GRAMMAR_LESSONS: GrammarLesson[] = [
"""

tail = r"""]

export function getGrammarLessonById(id: string): GrammarLesson | undefined {
  return GRAMMAR_LESSONS.find((l) => l.id === id)
}

export function getGrammarLessonsByHskLevel(level: number): GrammarLesson[] {
  return GRAMMAR_LESSONS.filter((l) => l.hskLevel === level)
}

export function getAllHskLevels(): number[] {
  return [...new Set(GRAMMAR_LESSONS.map((l) => l.hskLevel))].sort()
}
"""

# Build the complete array content
# The helpers file will be read from lessons_data.txt
lessons_data_path = os.path.join(os.path.dirname(__file__), 'lessons_data.txt')
with open(lessons_data_path, 'r', encoding='utf-8') as f:
    lessons_body = f.read()

full_content = head + lessons_body + tail

output_path = os.path.join(os.path.dirname(__file__), 'lessons.ts')
with open(output_path, 'w', encoding='utf-8') as f:
    f.write(full_content)

print(f"Written {len(full_content)} bytes to {output_path}")
print(f"Head: {len(head)} bytes, Body: {len(lessons_body)} bytes, Tail: {len(tail)} bytes")
