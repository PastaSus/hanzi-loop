'use client'

import { useState } from 'react'
import { SECTIONS } from '@/lib/data/tutorial/pinyin-data'
import { AudioButton } from '@/components/tutorial/audio-button'
import { ToneQuiz } from '@/components/tutorial/tone-quiz'

const SECTION_IDS = SECTIONS.map((s) => s.id)
const ALL_TABS = [...SECTION_IDS, 'quiz'] as const
type TabId = (typeof ALL_TABS)[number]

const TAB_LABELS: Record<TabId, string> = {
  initials: 'Initials',
  finals: 'Finals',
  tones: 'Tones',
  'tone-pairs': 'Tone Pairs',
  sandhi: 'Sandhi',
  'spelling-rules': 'Spelling',
  quiz: 'Quiz',
}

const TONE_COLORS = ['', 'text-red-500', 'text-orange-500', 'text-green-500', 'text-blue-500']

function PitchDiagram({ tone }: { tone: number }) {
  const points: Record<number, string> = {
    1: '0,10 50,10 100,10',
    2: '0,40 50,10 100,5',
    3: '0,40 25,50 50,10 75,50 100,40',
    4: '0,10 50,40 100,50',
  }
  return (
    <svg width="60" height="30" viewBox="0 0 100 55" className="inline-block ml-1">
      <line x1="0" y1="5" x2="0" y2="50" stroke="#ccc" strokeWidth="1" />
      <line x1="0" y1="50" x2="100" y2="50" stroke="#ccc" strokeWidth="1" />
      <polyline points={points[tone] || points[1]} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function PinyinTutorialPage() {
  const [activeTab, setActiveTab] = useState<TabId>('initials')
  const [quizResults, setQuizResults] = useState<{ score: number; total: number } | null>(null)

  const renderSection = (id: TabId) => {
    if (id === 'quiz') {
      return (
        <div>
          <h2 className="font-['Inter'] text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">Tone Quiz</h2>
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-4">
            Listen to the syllable and identify the correct tone.
          </p>
          {quizResults && (
            <p className="font-['Inter'] text-xs text-slate-400 mb-2">
              Last quiz: {quizResults.score}/{quizResults.total}
            </p>
          )}
          <ToneQuiz onComplete={(s, t) => setQuizResults({ score: s, total: t })} />
        </div>
      )
    }

    const section = SECTIONS.find((s) => s.id === id)
    if (!section) return null

    if (id === 'tones') {
      return (
        <div>
          <h2 className="font-['Inter'] text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">{section.title}</h2>
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-4">
            The syllable &quot;ma&quot; pronounced with each of the four tones:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {section.items.map((item: any) => {
              const tone = item.tone || (item.pinyin.match(/(\d)$/) ? parseInt(item.pinyin.match(/(\d)$/)[1]) : 0)
              return (
                <div
                  key={item.display}
                  className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 text-center"
                >
                  <p className={`font-['Inter'] text-2xl font-bold ${TONE_COLORS[tone] || ''}`}>
                    {item.display}
                  </p>
                  {item.label && <p className="font-['Inter'] text-xs text-slate-400 mt-1">{item.label}</p>}
                  <div className={`${TONE_COLORS[tone] || ''} mt-1`}>
                    <PitchDiagram tone={tone} />
                  </div>
                  <div className="mt-2">
                    <AudioButton audioText={item.audioText} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )
    }

    const isTableSection = id === 'initials' || id === 'finals' || id === 'tone-pairs'

    return (
      <div>
        <h2 className="font-['Inter'] text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">{section.title}</h2>
        {section.items.length > 0 && 'pair' in section.items[0] && (
          <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-4">
            Common two-syllable tone combinations:
          </p>
        )}
        {isTableSection ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {section.items.map((item) => (
              <div
                key={item.display}
                className="flex items-center justify-between gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <span className="font-['Inter'] text-sm font-medium text-slate-900 dark:text-slate-100">
                  {item.display}
                </span>
                <AudioButton audioText={item.audioText} />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {section.items.map((item, idx) => (
              <div
                key={idx}
                className="border border-slate-200 dark:border-slate-700 rounded-lg p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-['Inter'] text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.display}
                    </p>
                    {'rule' in item && (
                      <p className="font-['Inter'] text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {(item as { rule: string }).rule}
                      </p>
                    )}
                  </div>
                  <AudioButton audioText={item.audioText} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="font-['Inter'] text-xl font-bold text-slate-900 dark:text-slate-100 mb-1">
        Pinyin & Tones Tutorial
      </h1>
      <p className="font-['Inter'] text-sm text-slate-500 dark:text-slate-400 mb-4">
        Learn the sounds and tones of Mandarin Chinese.
      </p>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {ALL_TABS.map((tabId) => (
          <button
            key={tabId}
            onClick={() => setActiveTab(tabId)}
            className={`font-['Inter'] text-sm font-medium px-3 py-1.5 rounded-full transition-colors whitespace-nowrap ${
              activeTab === tabId
                ? 'bg-vermillion text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {TAB_LABELS[tabId]}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-700 rounded-xl p-5">
        {renderSection(activeTab)}
      </div>
    </div>
  )
}
