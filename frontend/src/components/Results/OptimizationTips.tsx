'use client'

import { motion } from 'framer-motion'
import Panel from '../ui/Panel'
import type { AlgorithmBreakdown } from '@/lib/api'

interface OptimizationTipsProps {
  breakdown: AlgorithmBreakdown | null
  hasMedia: boolean
  mediaType: string
  hasLink: boolean
  isThread: boolean
}

interface Tip {
  text: string
  impact: 'high' | 'medium' | 'low'
  type: 'positive' | 'negative' | 'neutral'
}

export default function OptimizationTips({
  breakdown,
  hasMedia,
  mediaType,
  hasLink,
  isThread,
}: OptimizationTipsProps) {
  if (!breakdown) {
    return (
      <Panel className="p-4">
        <div className="text-xs tracking-wide text-gray-400 uppercase mb-3">
          Quick Tips
        </div>
        <div className="text-center text-gray-500 py-4 text-sm">
          Analyze a post to see tips
        </div>
      </Panel>
    )
  }

  const tips: Tip[] = []

  // Character count tips
  if (breakdown.char_count < 50) {
    tips.push({
      text: 'Post is too short. Aim for 200-280 characters for best reach.',
      impact: 'high',
      type: 'negative',
    })
  } else if (breakdown.char_count < 200) {
    tips.push({
      text: 'Post could be longer. 200-280 characters is the sweet spot.',
      impact: 'medium',
      type: 'neutral',
    })
  } else if (breakdown.char_count >= 200 && breakdown.char_count <= 280) {
    tips.push({
      text: 'Character count is in the optimal range!',
      impact: 'low',
      type: 'positive',
    })
  }

  // Media tips
  if (!hasMedia) {
    tips.push({
      text: 'Add a video for +20 boost, or an image for +10.',
      impact: 'high',
      type: 'neutral',
    })
  } else if (mediaType === 'video') {
    tips.push({
      text: 'Video attached - maximum media boost active.',
      impact: 'low',
      type: 'positive',
    })
  } else if (mediaType === 'image') {
    tips.push({
      text: 'Image is good. Video would give +10 more points.',
      impact: 'low',
      type: 'positive',
    })
  }

  // Hashtag tips
  if (breakdown.hashtag_count === 0) {
    tips.push({
      text: 'Consider adding 1 hashtag for +2 bonus.',
      impact: 'low',
      type: 'neutral',
    })
  } else if (breakdown.hashtag_count === 1) {
    tips.push({
      text: 'Single hashtag - perfect!',
      impact: 'low',
      type: 'positive',
    })
  } else {
    tips.push({
      text: `${breakdown.hashtag_count} hashtags detected. Remove ${breakdown.hashtag_count - 1} to avoid -40% penalty.`,
      impact: 'high',
      type: 'negative',
    })
  }

  // Link tips
  if (hasLink) {
    tips.push({
      text: 'External link causes -40% penalty. Consider posting link in reply.',
      impact: 'high',
      type: 'negative',
    })
  }

  // Thread tips
  if (!isThread && breakdown.char_count > 200) {
    tips.push({
      text: 'Make this a thread for +15 bonus on longer content.',
      impact: 'medium',
      type: 'neutral',
    })
  } else if (isThread) {
    tips.push({
      text: 'Thread format active - +15 bonus applied.',
      impact: 'low',
      type: 'positive',
    })
  }

  const impactColors = {
    high: '#f87171',
    medium: '#fbbf24',
    low: '#34d399',
  }

  const typeIcons = {
    positive: '✓',
    negative: '!',
    neutral: '→',
  }

  return (
    <Panel className="p-4">
      <div className="text-xs tracking-wide text-gray-400 uppercase mb-3">
        Quick Tips
      </div>

      <div className="space-y-2">
        {tips.map((tip, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-start gap-2 p-2 rounded bg-black/20 border border-white/5"
          >
            <span
              className="w-5 h-5 rounded flex items-center justify-center text-xs flex-shrink-0"
              style={{
                backgroundColor: `${impactColors[tip.impact]}15`,
                color: impactColors[tip.impact],
              }}
            >
              {typeIcons[tip.type]}
            </span>
            <span className="text-xs text-gray-300 leading-relaxed">{tip.text}</span>
          </motion.div>
        ))}
      </div>
    </Panel>
  )
}
