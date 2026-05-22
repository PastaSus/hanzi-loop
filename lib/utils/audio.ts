let speechReady = false
const speechResolvers: (() => void)[] = []

if (typeof window !== 'undefined' && window.speechSynthesis) {
  const voices = window.speechSynthesis.getVoices()
  if (voices.length > 0) {
    speechReady = true
  } else {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      speechReady = true
      for (const resolve of speechResolvers) {
        resolve()
      }
      speechResolvers.length = 0
    }, { once: true })
  }
}

export function speak(text: string, lang: string = 'zh-CN'): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      resolve()
      return
    }

    const voices = window.speechSynthesis.getVoices()
    const preferred = voices.find((v) => v.lang.startsWith(lang))
    const fallback = voices.find((v) => v.lang.startsWith('zh'))

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.voice = preferred || fallback || null
    utterance.lang = lang
    utterance.rate = 0.9
    utterance.pitch = 1.0
    utterance.volume = 1.0

    utterance.onend = () => resolve()
    utterance.onerror = (e) => {
      const msg = e instanceof SpeechSynthesisErrorEvent ? e.error : String(e)
      if (msg === 'interrupted' || msg === 'canceled') {
        resolve()
      } else {
        reject(new Error(`Speech synthesis error: ${msg}`))
      }
    }

    window.speechSynthesis.cancel()
    try {
      window.speechSynthesis.speak(utterance)
    } catch (e) {
      reject(new Error(`Speech synthesis failed: ${e instanceof Error ? e.message : String(e)}`))
    }
  })
}

export function hasSpeech(lang: string = 'zh-CN'): boolean {
  if (typeof window === 'undefined' || !window.speechSynthesis) return false
  if (speechReady) {
    const voices = window.speechSynthesis.getVoices()
    return voices.some((v) => v.lang.startsWith(lang) || v.lang.startsWith('zh'))
  }
  return false
}

export function onSpeechReady(callback: () => void): void {
  if (speechReady) {
    callback()
    return
  }
  speechResolvers.push(callback)
}
