'use client'

import { motion } from 'framer-motion'
import Panel from '../ui/Panel'

interface EngagementEstimateProps {
  combinedScore: number
  algorithmScore: number
  tasteScore: number
  hasMedia: boolean
  mediaType: string
  isThread: boolean
}

export default function EngagementEstimate({
  combinedScore,
  algorithmScore,
  tasteScore,
  hasMedia,
  mediaType,
  isThread,
}: EngagementEstimateProps) {
  // Engagement multipliers based on features
  const baseEngagement = combinedScore / 100

  // Media boost
  const mediaMultiplier = hasMedia
    ? mediaType === 'video'
      ? 2.5
      : mediaType === 'image'
      ? 1.8
      : 1.5
    : 1

  // Thread boost
  const threadMultiplier = isThread ? 1.3 : 1

  // Calculate estimated relative engagement
  const engagementScore = Math.min(baseEngagement * mediaMultiplier * threadMultiplier * 100, 100)

  // Engagement tier
  const getTier = (score: number) => {
    if (score >= 80) return { tier: 'Viral Potential', color: '#34d399', icon: '🚀' }
    if (score >= 60) return { tier: 'High Engagement', color: '#00d4aa', icon: '📈' }
    if (score >= 40) return { tier: 'Average', color: '#fbbf24', icon: '📊' }
    if (score >= 20) return { tier: 'Low Engagement', color: '#fb923c', icon: '📉' }
    return { tier: 'Minimal Reach', color: '#f87171', icon: '🔇' }
  }

  const tier = getTier(engagementScore)

  // Factors affecting engagement
  const factors = [
    {
      label: 'Algorithm Boost',
      value: algorithmScore >= 70 ? 'Strong' : algorithmScore >= 50 ? 'Moderate' : 'Weak',
      color: algorithmScore >= 70 ? '#34d399' : algorithmScore >= 50 ? '#fbbf24' : '#f87171',
    },
    {
      label: 'Taste Match',
      value: tasteScore >= 70 ? 'High' : tasteScore >= 50 ? 'Medium' : 'Low',
      color: tasteScore >= 70 ? '#34d399' : tasteScore >= 50 ? '#fbbf24' : '#f87171',
    },
    {
      label: 'Media Impact',
      value: hasMedia ? `+${Math.round((mediaMultiplier - 1) * 100)}%` : 'None',
      color: hasMedia ? '#34d399' : '#6b7280',
    },
    {
      label: 'Thread Bonus',
      value: isThread ? '+30%' : 'None',
      color: isThread ? '#34d399' : '#6b7280',
    },
  ]

  return (
    <Panel className="p-4">
      <div className="text-xs tracking-wide text-gray-400 uppercase mb-3">
        Engagement Estimate
      </div>

      {/* Main gauge */}
      <div className="flex items-center gap-4 mb-4">
        <motion.div
          className="text-4xl"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
        >
          {tier.icon}
        </motion.div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium" style={{ color: tier.color }}>
              {tier.tier}
            </span>
            <span className="text-lg font-mono font-bold" style={{ color: tier.color }}>
              {engagementScore.toFixed(0)}
            </span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${engagementScore}%` }}
              transition={{ duration: 0.5, delay: 0.3 }}
              style={{ backgroundColor: tier.color }}
            />
          </div>
        </div>
      </div>

      {/* Factors */}
      <div className="space-y-2">
        {factors.map((factor, i) => (
          <motion.div
            key={factor.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.1 }}
            className="flex justify-between text-xs"
          >
            <span className="text-gray-500">{factor.label}</span>
            <span style={{ color: factor.color }}>{factor.value}</span>
          </motion.div>
        ))}
      </div>
    </Panel>
  )
}
