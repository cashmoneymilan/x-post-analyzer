'use client'

import { motion } from 'framer-motion'
import Panel from '../ui/Panel'
import type { AlgorithmBreakdown } from '@/lib/api'

interface BreakdownGridProps {
  breakdown: AlgorithmBreakdown | null
}

interface FactorRowProps {
  label: string
  value: number
  delay: number
}

function FactorRow({ label, value, delay }: FactorRowProps) {
  const isPositive = value > 0
  const isNegative = value < 0
  const absValue = Math.abs(value)
  const maxValue = 30 // For bar width calculation

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="flex items-center gap-3"
    >
      <span className="text-xs text-gray-400 w-20 truncate">{label}</span>
      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min((absValue / maxValue) * 100, 100)}%` }}
          transition={{ delay: delay + 0.1, duration: 0.5 }}
          className="h-full rounded-full"
          style={{
            backgroundColor: isPositive ? '#34d399' : isNegative ? '#f87171' : '#6b7280',
          }}
        />
      </div>
      <span
        className="text-xs font-mono w-12 text-right"
        style={{
          color: isPositive ? '#34d399' : isNegative ? '#f87171' : '#6b7280',
        }}
      >
        {isPositive ? '+' : ''}
        {value.toFixed(0)}
      </span>
    </motion.div>
  )
}

export default function BreakdownGrid({ breakdown }: BreakdownGridProps) {
  if (!breakdown) {
    return (
      <Panel className="p-4">
        <div className="text-center text-gray-500 py-8 text-sm">
          Run analysis to see breakdown
        </div>
      </Panel>
    )
  }

  const factors = [
    { label: 'Base', value: breakdown.base_score },
    { label: 'Media', value: breakdown.media_modifier },
    { label: 'Hashtags', value: breakdown.hashtag_modifier },
    { label: 'Link', value: breakdown.link_modifier },
    { label: 'Thread', value: breakdown.thread_modifier },
    { label: 'Length', value: breakdown.length_modifier },
  ].filter((f) => f.value !== 0 || f.label === 'Base')

  return (
    <Panel className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs tracking-widest text-gray-400 uppercase">
          Factor Breakdown
        </span>
      </div>

      <div className="space-y-3">
        {factors.map((factor, i) => (
          <FactorRow
            key={factor.label}
            label={factor.label}
            value={factor.value}
            delay={i * 0.1}
          />
        ))}
      </div>

      {/* Stats footer */}
      <div className="mt-4 pt-4 border-t border-white/10 flex justify-between text-xs text-gray-500">
        <span>{breakdown.char_count} chars</span>
        <span>{breakdown.hashtag_count} hashtags</span>
      </div>
    </Panel>
  )
}
