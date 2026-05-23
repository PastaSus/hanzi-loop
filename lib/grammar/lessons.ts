import type { GrammarLesson, GrammarExample, WordBreakdown } from '@/types'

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
  {
    id: '618b7938-744f-452e-9c91-c0090a0daccb',
    patternName: '是...的 (shì...de) Construction',
    explanation:
      'The 是...的 construction is used to emphasize the time, place, or manner of a past action. The structure is: 是 + emphasized element + verb + 的. Unlike the 了 particle which simply marks completion, 是...的 specifically highlights one aspect of the action.',
    usageNotes: 'This construction is only used for past actions. The emphasized element always sits between 是 and 的.',
    hskLevel: 1,
    examples: [
      e(
        '我是昨天来的。',
        'Wǒ shì zuótiān lái de.',
        'I came yesterday.',
        [w('我', 'wǒ', 'I', 'subject'), w('是', 'shì', 'to be', 'particle'), w('昨天', 'zuótiān', 'yesterday', 'modifier'), w('来', 'lái', 'to come', 'verb'), w('的', 'de', '(emphasis particle)', 'particle')],
      ),
      e(
        '他是坐地铁来的。',
        'Tā shì zuò dìtiě lái de.',
        'He came by subway.',
        [w('他', 'tā', 'he', 'subject'), w('是', 'shì', 'to be', 'particle'), w('坐', 'zuò', 'to ride', 'verb'), w('地铁', 'dìtiě', 'subway', 'object'), w('来', 'lái', 'to come', 'verb'), w('的', 'de', '(emphasis particle)', 'particle')],
      ),
      e(
        '你是在哪儿学的汉语？',
        'Nǐ shì zài nǎr xué de Hànyǔ?',
        'Where did you learn Chinese?',
        [w('你', 'nǐ', 'you', 'subject'), w('是', 'shì', 'to be', 'particle'), w('在', 'zài', 'at', 'modifier'), w('哪儿', 'nǎr', 'where', 'modifier'), w('学', 'xué', 'to learn', 'verb'), w('的', 'de', '(emphasis particle)', 'particle'), w('汉语', 'Hànyǔ', 'Chinese language', 'object')],
      ),
      e(
        '我们是去年认识的。',
        'Wǒmen shì qùnián rènshi de.',
        'We met last year.',
        [w('我们', 'wǒmen', 'we', 'subject'), w('是', 'shì', 'to be', 'particle'), w('去年', 'qùnián', 'last year', 'modifier'), w('认识', 'rènshi', 'to meet/get to know', 'verb'), w('的', 'de', '(emphasis particle)', 'particle')],
      ),
    ],
  },
  {
    id: 'd5817bcd-d683-4b52-821c-9252aeb88817',
    patternName: '了 (le) — Completion/Change',
    explanation:
      '了 is one of the most important particles in Chinese. It has two main uses: (1) as a verb suffix marking completed action (了₁), placed directly after the verb; (2) as a sentence-final particle marking a change of state or new situation (了₂). In HSK 1, focus on using 了 to indicate that an action has been completed.',
    usageNotes: '了 for completed action goes directly after the verb (verb + 了 + object). For change of state, 了 goes at the end of the sentence.',
    hskLevel: 1,
    examples: [
      e(
        '我吃了饭。',
        'Wǒ chī le fàn.',
        'I ate (my meal).',
        [w('我', 'wǒ', 'I', 'subject'), w('吃', 'chī', 'to eat', 'verb'), w('了', 'le', '(completion marker)', 'particle'), w('饭', 'fàn', 'rice/meal', 'object')],
      ),
      e(
        '他去了学校。',
        'Tā qù le xuéxiào.',
        'He went to school.',
        [w('他', 'tā', 'he', 'subject'), w('去', 'qù', 'to go', 'verb'), w('了', 'le', '(completion marker)', 'particle'), w('学校', 'xuéxiào', 'school', 'object')],
      ),
      e(
        '我累了。',
        'Wǒ lèi le.',
        'I am tired (now).',
        [w('我', 'wǒ', 'I', 'subject'), w('累', 'lèi', 'tired', 'verb'), w('了', 'le', '(change of state)', 'particle')],
      ),
      e(
        '她买了书。',
        'Tā mǎi le shū.',
        'She bought a book.',
        [w('她', 'tā', 'she', 'subject'), w('买', 'mǎi', 'to buy', 'verb'), w('了', 'le', '(completion marker)', 'particle'), w('书', 'shū', 'book', 'object')],
      ),
    ],
  },
  {
    id: 'ef9d4058-dbf2-493c-92e5-818f62ca9799',
    patternName: '在 (zài) — Progressive Aspect',
    explanation:
      '在 before a verb indicates that an action is currently in progress (equivalent to English "-ing"). The structure is: subject + 在 + verb (+ object). 在 can also mean "at" when used as a preposition indicating location (subject + 在 + place + verb). At HSK 1, both uses are important.',
    usageNotes: 'For ongoing actions: 在 goes directly before the verb. For location: 在 + place goes before the verb. These can be combined: 我在家吃饭 (I eat at home).',
    hskLevel: 1,
    examples: [
      e(
        '我在吃饭。',
        'Wǒ zài chīfàn.',
        'I am eating.',
        [w('我', 'wǒ', 'I', 'subject'), w('在', 'zài', '(ongoing action)', 'particle'), w('吃饭', 'chīfàn', 'to eat', 'verb')],
      ),
      e(
        '他在看书。',
        'Tā zài kàn shū.',
        'He is reading a book.',
        [w('他', 'tā', 'he', 'subject'), w('在', 'zài', '(ongoing action)', 'particle'), w('看', 'kàn', 'to read/look', 'verb'), w('书', 'shū', 'book', 'object')],
      ),
      e(
        '我在家学习。',
        'Wǒ zài jiā xuéxí.',
        'I study at home.',
        [w('我', 'wǒ', 'I', 'subject'), w('在', 'zài', 'at', 'modifier'), w('家', 'jiā', 'home', 'object'), w('学习', 'xuéxí', 'to study', 'verb')],
      ),
      e(
        '她在学校工作。',
        'Tā zài xuéxiào gōngzuò.',
        'She works at school.',
        [w('她', 'tā', 'she', 'subject'), w('在', 'zài', 'at', 'modifier'), w('学校', 'xuéxiào', 'school', 'object'), w('工作', 'gōngzuò', 'to work', 'verb')],
      ),
    ],
  },
  {
    id: 'b0f1f4ce-1f1e-4135-8421-599b2f54a112',
    patternName: '会 (huì) — Ability & Future Possibility',
    explanation:
      '会 is a modal verb with two main meanings: (1) expressing ability learned through practice (knowing how to do something), and (2) expressing future possibility (will/would). The structure is: subject + 会 + verb (+ object). Negation uses 不会.',
    usageNotes: '会 implies skill learned through practice (contrast with 能 for physical ability). 会 also expresses likelihood, not definite future — it is softer than English "will".',
    hskLevel: 1,
    examples: [
      e(
        '我会说汉语。',
        'Wǒ huì shuō Hànyǔ.',
        'I can speak Chinese.',
        [w('我', 'wǒ', 'I', 'subject'), w('会', 'huì', 'can/know how to', 'verb'), w('说', 'shuō', 'to speak', 'verb'), w('汉语', 'Hànyǔ', 'Chinese', 'object')],
      ),
      e(
        '他不会开车。',
        'Tā bù huì kāichē.',
        'He cannot drive.',
        [w('他', 'tā', 'he', 'subject'), w('不会', 'bù huì', 'cannot', 'verb'), w('开车', 'kāichē', 'to drive', 'verb')],
      ),
      e(
        '明天会下雨吗？',
        'Míngtiān huì xiàyǔ ma?',
        'Will it rain tomorrow?',
        [w('明天', 'míngtiān', 'tomorrow', 'modifier'), w('会', 'huì', 'will', 'verb'), w('下雨', 'xiàyǔ', 'to rain', 'verb'), w('吗', 'ma', '(question particle)', 'particle')],
      ),
      e(
        '我会做中国菜。',
        'Wǒ huì zuò Zhōngguó cài.',
        'I can cook Chinese food.',
        [w('我', 'wǒ', 'I', 'subject'), w('会', 'huì', 'can/know how to', 'verb'), w('做', 'zuò', 'to make/cook', 'verb'), w('中国', 'Zhōngguó', 'China', 'modifier'), w('菜', 'cài', 'dish/food', 'object')],
      ),
    ],
  },
  {
    id: '394fab9d-4a01-44ad-8902-2e779423a02d',
    patternName: '有 (yǒu) — Possession & Existence',
    explanation:
      '有 expresses possession ("to have") or existence ("there is/are"). For possession: subject + 有 + object. For existence: place + 有 + noun (indicating something exists in a location). Negation uses 没有 (méiyǒu). Note that 有 takes 没有 as its negative form, not 不.',
    usageNotes: '有 cannot be negated with 不 — always use 没有. 有 does not take 了 for completed action in the same way as other verbs.',
    hskLevel: 1,
    examples: [
      e(
        '我有一本书。',
        'Wǒ yǒu yī běn shū.',
        'I have a book.',
        [w('我', 'wǒ', 'I', 'subject'), w('有', 'yǒu', 'to have', 'verb'), w('一本', 'yī běn', 'one (measure word)', 'modifier'), w('书', 'shū', 'book', 'object')],
      ),
      e(
        '她没有钱。',
        'Tā méiyǒu qián.',
        'She does not have money.',
        [w('她', 'tā', 'she', 'subject'), w('没有', 'méiyǒu', 'does not have', 'verb'), w('钱', 'qián', 'money', 'object')],
      ),
      e(
        '学校里有学生。',
        'Xuéxiào lǐ yǒu xuéshēng.',
        'There are students at school.',
        [w('学校', 'xuéxiào', 'school', 'subject'), w('里', 'lǐ', 'inside', 'modifier'), w('有', 'yǒu', 'there is/are', 'verb'), w('学生', 'xuéshēng', 'student', 'object')],
      ),
      e(
        '你有几个兄弟姐妹？',
        'Nǐ yǒu jǐ gè xiōngdì jiěmèi?',
        'How many siblings do you have?',
        [w('你', 'nǐ', 'you', 'subject'), w('有', 'yǒu', 'to have', 'verb'), w('几个', 'jǐ gè', 'how many (measure word)', 'modifier'), w('兄弟姐妹', 'xiōngdì jiěmèi', 'siblings', 'object')],
      ),
    ],
  },
]

export function getGrammarLessonById(id: string): GrammarLesson | undefined {
  return GRAMMAR_LESSONS.find((l) => l.id === id)
}

export function getGrammarLessonsByHskLevel(level: number): GrammarLesson[] {
  return GRAMMAR_LESSONS.filter((l) => l.hskLevel === level)
}

export function getAllHskLevels(): number[] {
  return [...new Set(GRAMMAR_LESSONS.map((l) => l.hskLevel))].sort()
}
