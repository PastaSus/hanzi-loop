import type { TutorialSection, QuizQuestion } from '@/types/tutorial'

const INITIALS = [
  { display: 'b', pinyin: 'bo1', audioText: 'bō' },
  { display: 'p', pinyin: 'po1', audioText: 'pō' },
  { display: 'm', pinyin: 'mo1', audioText: 'mō' },
  { display: 'f', pinyin: 'fo1', audioText: 'fō' },
  { display: 'd', pinyin: 'de1', audioText: 'dē' },
  { display: 't', pinyin: 'te1', audioText: 'tē' },
  { display: 'n', pinyin: 'ne1', audioText: 'nē' },
  { display: 'l', pinyin: 'le1', audioText: 'lē' },
  { display: 'g', pinyin: 'ge1', audioText: 'gē' },
  { display: 'k', pinyin: 'ke1', audioText: 'kē' },
  { display: 'h', pinyin: 'he1', audioText: 'hē' },
  { display: 'j', pinyin: 'ji1', audioText: 'jī' },
  { display: 'q', pinyin: 'qi1', audioText: 'qī' },
  { display: 'x', pinyin: 'xi1', audioText: 'xī' },
  { display: 'zh', pinyin: 'zhi1', audioText: 'zhī' },
  { display: 'ch', pinyin: 'chi1', audioText: 'chī' },
  { display: 'sh', pinyin: 'shi1', audioText: 'shī' },
  { display: 'r', pinyin: 'ri4', audioText: 'rì' },
  { display: 'z', pinyin: 'zi1', audioText: 'zī' },
  { display: 'c', pinyin: 'ci1', audioText: 'cī' },
  { display: 's', pinyin: 'si1', audioText: 'sī' },
  { display: 'y', pinyin: 'yi1', audioText: 'yī' },
  { display: 'w', pinyin: 'wu1', audioText: 'wū' },
]

const FINALS = [
  { display: 'a', pinyin: 'a1', audioText: 'ā' },
  { display: 'o', pinyin: 'o1', audioText: 'ō' },
  { display: 'e', pinyin: 'e1', audioText: 'ē' },
  { display: 'i', pinyin: 'yi1', audioText: 'yī' },
  { display: 'u', pinyin: 'wu4', audioText: 'wù' },
  { display: 'ü', pinyin: 'yu4', audioText: 'yù' },
  { display: 'ai', pinyin: 'ai1', audioText: 'āi' },
  { display: 'ei', pinyin: 'ei1', audioText: 'ēi' },
  { display: 'ao', pinyin: 'ao1', audioText: 'āo' },
  { display: 'ou', pinyin: 'ou1', audioText: 'ōu' },
  { display: 'an', pinyin: 'an1', audioText: 'ān' },
  { display: 'en', pinyin: 'en1', audioText: 'ēn' },
  { display: 'ang', pinyin: 'ang1', audioText: 'āng' },
  { display: 'eng', pinyin: 'eng1', audioText: 'ēng' },
  { display: 'ong', pinyin: 'ong1', audioText: 'ōng' },
  { display: 'ia', pinyin: 'ya1', audioText: 'yā' },
  { display: 'ie', pinyin: 'ye1', audioText: 'yē' },
  { display: 'iu', pinyin: 'you4', audioText: 'yòu' },
  { display: 'in', pinyin: 'yin1', audioText: 'yīn' },
  { display: 'ing', pinyin: 'ying1', audioText: 'yīng' },
  { display: 'ua', pinyin: 'wa1', audioText: 'wā' },
  { display: 'uo', pinyin: 'wo3', audioText: 'wǒ' },
  { display: 'ui', pinyin: 'wei4', audioText: 'wèi' },
  { display: 'un', pinyin: 'wen4', audioText: 'wèn' },
  { display: 'üe', pinyin: 'yue4', audioText: 'yuè' },
  { display: 'üan', pinyin: 'yuan2', audioText: 'yuán' },
  { display: 'ün', pinyin: 'yun4', audioText: 'yùn' },
]

const TONE_DEMO = [
  { display: 'mā', pinyin: 'ma1', audioText: 'mā', tone: 1, label: 'High (1st)' },
  { display: 'má', pinyin: 'ma2', audioText: 'má', tone: 2, label: 'Rising (2nd)' },
  { display: 'mǎ', pinyin: 'ma3', audioText: 'mǎ', tone: 3, label: 'Dip (3rd)' },
  { display: 'mà', pinyin: 'ma4', audioText: 'mà', tone: 4, label: 'Falling (4th)' },
]

const TONE_PAIRS = [
  { display: 'zhōngguó', pinyin: 'zhong1 guo2', audioText: 'Zhōngguó', pair: '1+2' },
  { display: 'fēicháng', pinyin: 'fei1 chang2', audioText: 'fēicháng', pair: '1+2' },
  { display: 'shénme', pinyin: 'shen2 me5', audioText: 'shénme', pair: '2+5' },
  { display: 'xuéxí', pinyin: 'xue2 xi2', audioText: 'xuéxí', pair: '2+2' },
  { display: 'hěnhǎo', pinyin: 'hen3 hao3', audioText: 'hěnhǎo', pair: '3+3' },
  { display: 'hànyǔ', pinyin: 'han4 yu3', audioText: 'Hànyǔ', pair: '4+3' },
  { display: 'zàijiàn', pinyin: 'zai4 jian4', audioText: 'zàijiàn', pair: '4+4' },
  { display: 'lǎoshī', pinyin: 'lao3 shi1', audioText: 'lǎoshī', pair: '3+1' },
  { display: 'diànhuà', pinyin: 'dian4 hua4', audioText: 'diànhuà', pair: '4+4' },
  { display: 'piàoliang', pinyin: 'piao4 liang5', audioText: 'piàoliang', pair: '4+5' },
]

const SANDHI_RULES = [
  {
    display: 'nǐ hǎo → ní hǎo',
    pinyin: 'ni3 hao3',
    audioText: 'ní hǎo',
    rule: 'Two 3rd tones: first becomes 2nd',
  },
  {
    display: 'wǒ xiǎng → wó xiǎng',
    pinyin: 'wo3 xiang3',
    audioText: 'wó xiǎng',
    rule: 'Two 3rd tones: first becomes 2nd',
  },
  {
    display: 'bù hǎo → bú hǎo',
    pinyin: 'bu4 hao3',
    audioText: 'bú hǎo',
    rule: 'bù + 4th tone: bù becomes 2nd',
  },
  {
    display: 'bú shì',
    pinyin: 'bu2 shi4',
    audioText: 'bú shì',
    rule: 'bù + 4th tone: bù becomes 2nd',
  },
  {
    display: 'bù duō',
    pinyin: 'bu4 duo1',
    audioText: 'bù duō',
    rule: 'bù + non-4th: stays 4th',
  },
  {
    display: 'yī gè → yí gè',
    pinyin: 'yi1 ge4',
    audioText: 'yí gè',
    rule: 'yī + 4th tone: becomes 2nd',
  },
  {
    display: 'yī tiān',
    pinyin: 'yi1 tian1',
    audioText: 'yī tiān',
    rule: 'yī + 1st tone: stays 1st (meaning "one")',
  },
  {
    display: 'yìxiē',
    pinyin: 'yi4 xie1',
    audioText: 'yìxiē',
    rule: 'yī + 1st tone: becomes 4th (meaning "a few")',
  },
]

const SPELLING_RULES = [
  {
    display: 'lǜ → lǜ',
    pinyin: 'lyu4',
    audioText: 'lǜ',
    rule: 'ü after l, n keeps umlaut: lǜ, nǚ',
  },
  {
    display: 'jù → jù',
    pinyin: 'ju4',
    audioText: 'jù',
    rule: 'ü after j, q, x drops umlaut: ju, qu, xu',
  },
  {
    display: 'i → yi',
    pinyin: 'yi1',
    audioText: 'yī',
    rule: 'i alone becomes yi',
  },
  {
    display: 'ia → ya',
    pinyin: 'ya1',
    audioText: 'yā',
    rule: 'i + vowel becomes y',
  },
  {
    display: 'u → wu',
    pinyin: 'wu4',
    audioText: 'wù',
    rule: 'u alone becomes wu',
  },
  {
    display: 'ua → wa',
    pinyin: 'wa1',
    audioText: 'wā',
    rule: 'u + vowel becomes w',
  },
  {
    display: 'iou → iu',
    pinyin: 'you4',
    audioText: 'yòu',
    rule: 'iou shortens to iu (tone goes on last vowel)',
  },
  {
    display: 'uei → ui',
    pinyin: 'wei4',
    audioText: 'wèi',
    rule: 'uei shortens to ui (tone goes on last vowel i)',
  },
]

export const SECTIONS: TutorialSection[] = [
  {
    id: 'initials',
    title: 'Initials',
    items: INITIALS,
  },
  {
    id: 'finals',
    title: 'Finals',
    items: FINALS,
  },
  {
    id: 'tones',
    title: 'Tones',
    items: TONE_DEMO,
  },
  {
    id: 'tone-pairs',
    title: 'Tone Pairs',
    items: TONE_PAIRS,
  },
  {
    id: 'sandhi',
    title: 'Tone Sandhi Rules',
    items: SANDHI_RULES,
  },
  {
    id: 'spelling-rules',
    title: 'Spelling Rules',
    items: SPELLING_RULES,
  },
]

export function generateQuizQuestions(count: number = 10): QuizQuestion[] {
  const syllables = [
    { audioText: 'mā', correctTone: 1 as const },
    { audioText: 'má', correctTone: 2 as const },
    { audioText: 'mǎ', correctTone: 3 as const },
    { audioText: 'mà', correctTone: 4 as const },
    { audioText: 'dā', correctTone: 1 as const },
    { audioText: 'dá', correctTone: 2 as const },
    { audioText: 'dǎ', correctTone: 3 as const },
    { audioText: 'dà', correctTone: 4 as const },
    { audioText: 'lā', correctTone: 1 as const },
    { audioText: 'lá', correctTone: 2 as const },
    { audioText: 'lǎ', correctTone: 3 as const },
    { audioText: 'là', correctTone: 4 as const },
    { audioText: 'bō', correctTone: 1 as const },
    { audioText: 'bó', correctTone: 2 as const },
    { audioText: 'bǒ', correctTone: 3 as const },
    { audioText: 'bò', correctTone: 4 as const },
    { audioText: 'tā', correctTone: 1 as const },
    { audioText: 'tǎ', correctTone: 3 as const },
    { audioText: 'tà', correctTone: 4 as const },
    { audioText: 'pā', correctTone: 1 as const },
    { audioText: 'pá', correctTone: 2 as const },
    { audioText: 'kē', correctTone: 1 as const },
    { audioText: 'kě', correctTone: 3 as const },
  ]
  const shuffled = [...syllables].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count).map((s) => ({
    audioText: s.audioText,
    correctTone: s.correctTone,
    options: [1, 2, 3, 4].sort(() => Math.random() - 0.5),
  }))
}
