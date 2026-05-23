import type { ConversationScenario, DialogueLine } from '@/types'

function d(speaker: string, chinese: string, pinyin: string, english: string): DialogueLine {
  return { speaker, chinese, pinyin, english }
}

export const CONVERSATION_SCENARIOS: ConversationScenario[] = [
  {
    id: 'b7afcdf5-798c-47ff-baf6-e0c69e2c4549',
    title: 'Ordering Food (点餐)',
    description: 'Practice ordering food at a Chinese restaurant. You are the customer (顾客) and the restaurant staff (服务员) will help you.',
    hskLevel: 1,
    speakerA: 'Customer',
    speakerB: 'Waiter',
    dialogues: [
      d('Customer', '你好！', 'Nǐ hǎo!', 'Hello!'),
      d('Waiter', '你好！几位？', 'Nǐ hǎo! Jǐ wèi?', 'Hello! How many people?'),
      d('Customer', '两个人。', 'Liǎng gè rén.', 'Two people.'),
      d('Waiter', '请坐。这是菜单。', 'Qǐng zuò. Zhè shì càidān.', 'Please sit. Here is the menu.'),
      d('Customer', '谢谢。我要这个。', 'Xièxie. Wǒ yào zhège.', 'Thank you. I want this one.'),
      d('Waiter', '好的。还要什么？', 'Hǎo de. Hái yào shénme?', 'Okay. Anything else?'),
      d('Customer', '还要一杯水。', 'Hái yào yī bēi shuǐ.', 'Also a glass of water.'),
      d('Waiter', '好的，请等一下。', 'Hǎo de, qǐng děng yīxià.', 'Okay, please wait a moment.'),
      d('Waiter', '菜来了。请慢用。', 'Cài lái le. Qǐng màn yòng.', 'The food is here. Please enjoy.'),
      d('Customer', '谢谢！多少钱？', 'Xièxie! Duōshao qián?', 'Thank you! How much?'),
      d('Waiter', '一共五十块。', 'Yīgòng wǔshí kuài.', 'Fifty yuan total.'),
      d('Customer', '给你。', 'Gěi nǐ.', 'Here you go.'),
      d('Waiter', '谢谢，欢迎再来！', 'Xièxie, huānyíng zài lái!', 'Thank you, welcome back!'),
    ],
  },
  {
    id: '7639a7f8-148f-410f-878d-0c42356cfc27',
    title: 'Shopping for Clothes (买衣服)',
    description: 'Practice shopping for clothes at a store. You are the customer looking for a shirt.',
    hskLevel: 1,
    speakerA: 'Customer',
    speakerB: 'Shop Assistant',
    dialogues: [
      d('Customer', '你好！', 'Nǐ hǎo!', 'Hello!'),
      d('Shop Assistant', '你好！你想买什么？', 'Nǐ hǎo! Nǐ xiǎng mǎi shénme?', 'Hello! What would you like to buy?'),
      d('Customer', '我想买一件衣服。', 'Wǒ xiǎng mǎi yī jiàn yīfu.', 'I want to buy a piece of clothing.'),
      d('Shop Assistant', '你喜欢什么颜色？', 'Nǐ xǐhuan shénme yánsè?', 'What color do you like?'),
      d('Customer', '我喜欢白色。', 'Wǒ xǐhuan báisè.', 'I like white.'),
      d('Shop Assistant', '这件怎么样？', 'Zhè jiàn zěnme yàng?', 'How about this one?'),
      d('Customer', '很好看。多少钱？', 'Hěn hǎokàn. Duōshao qián?', 'Very nice. How much?'),
      d('Shop Assistant', '八十块。', 'Bāshí kuài.', 'Eighty yuan.'),
      d('Customer', '可以便宜一点吗？', 'Kěyǐ piányi yīdiǎn ma?', 'Can it be a little cheaper?'),
      d('Shop Assistant', '好的，七十块。', 'Hǎo de, qīshí kuài.', 'Okay, seventy yuan.'),
      d('Customer', '好，我买这件。', 'Hǎo, wǒ mǎi zhè jiàn.', 'Okay, I will buy this one.'),
      d('Shop Assistant', '给你。谢谢！', 'Gěi nǐ. Xièxie!', 'Here you go. Thank you!'),
    ],
  },
  {
    id: '39a94217-4c48-470e-adaf-600fbc0d75ee',
    title: 'Introducing Yourself (自我介绍)',
    description: 'Practice meeting someone for the first time. You meet a new classmate and introduce yourself.',
    hskLevel: 1,
    speakerA: 'Li Wei',
    speakerB: 'Wang Ming',
    dialogues: [
      d('Li Wei', '你好！你叫什么名字？', 'Nǐ hǎo! Nǐ jiào shénme míngzì?', 'Hello! What is your name?'),
      d('Wang Ming', '我叫王明。你呢？', 'Wǒ jiào Wáng Míng. Nǐ ne?', 'My name is Wang Ming. And you?'),
      d('Li Wei', '我叫李伟。很高兴认识你。', 'Wǒ jiào Lǐ Wěi. Hěn gāoxìng rènshi nǐ.', 'My name is Li Wei. Nice to meet you.'),
      d('Wang Ming', '我也是。你是哪国人？', 'Wǒ yě shì. Nǐ shì nǎ guó rén?', 'Nice to meet you too. Where are you from?'),
      d('Li Wei', '我是中国人。你呢？', 'Wǒ shì Zhōngguó rén. Nǐ ne?', 'I am Chinese. And you?'),
      d('Wang Ming', '我也是中国人。你多大？', 'Wǒ yě shì Zhōngguó rén. Nǐ duō dà?', 'I am also Chinese. How old are you?'),
      d('Li Wei', '我二十岁。你做什么工作？', 'Wǒ èrshí suì. Nǐ zuò shénme gōngzuò?', 'I am twenty. What do you do?'),
      d('Wang Ming', '我是学生。我学习汉语。', 'Wǒ shì xuéshēng. Wǒ xuéxí Hànyǔ.', 'I am a student. I study Chinese.'),
      d('Li Wei', '我也学习汉语。我们是同学！', 'Wǒ yě xuéxí Hànyǔ. Wǒmen shì tóngxué!', 'I also study Chinese. We are classmates!'),
      d('Wang Ming', '太好了！再见！', 'Tài hǎo le! Zàijiàn!', 'Great! Goodbye!'),
      d('Li Wei', '再见！', 'Zàijiàn!', 'Goodbye!'),
    ],
  },
]

export function getScenarioById(id: string): ConversationScenario | undefined {
  return CONVERSATION_SCENARIOS.find((s) => s.id === id)
}

export function getScenariosByHskLevel(level: number): ConversationScenario[] {
  return CONVERSATION_SCENARIOS.filter((s) => s.hskLevel === level)
}

export function getAllScenarioHskLevels(): number[] {
  return [...new Set(CONVERSATION_SCENARIOS.map((s) => s.hskLevel))].sort()
}
