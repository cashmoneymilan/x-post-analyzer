'use client'

import { motion } from 'framer-motion'
import Panel from '../ui/Panel'
import type { Suggestion, SuggestResponse } from '@/lib/api'

interface SuggestionsPanelProps {
  suggestions: SuggestResponse | null
}

function PriorityDot({ priority }: { priority: 'high' | 'medium' | 'low' }) {
  const colors = {
    high: '#f87171',
    medium: '#fbbf24',
    low: '#6b7280',
  }
  return (
    <span
      className="w-2 h-2 rounded-full flex-shrink-0"
      style={{ backgroundColor: colors[priority] }}
    />
  )
}

function SuggestionRow({ suggestion, delay }: { suggestion: Suggestion; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="flex items-start gap-3 py-2"
    >
      <PriorityDot priority={suggestion.priority} />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-300 leading-tight">{suggestion.action}</p>
        <span className="text-xs text-gray-500 capitalize">{suggestion.category}</span>
      </div>
      <span
        className="text-sm font-mono font-medium flex-shrink-0"
        style={{ color: '#34d399' }}
      >
        +{suggestion.score_delta}
      </span>
    </motion.div>
  )
}

export default function SuggestionsPanel({ suggestions }: SuggestionsPanelProps) {
  if (!suggestions || suggestions.suggestions.length === 0) {
    return (
      <Panel className="p-4">
        <div className="text-xs tracking-wide text-gray-400 uppercase mb-3">
          Suggestions
        </div>
        <div className="text-center text-gray-500 py-4 text-sm">
          Run analysis to get suggestions
        </div>
      </Panel>
    )
  }

  const { current_algorithm_score, potential_algorithm_score } = suggestions
  const improvement = potential_algorithm_score - current_algorithm_score

  return (
    <Panel className="p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs tracking-wide text-gray-400 uppercase">
          Suggestions
        </span>
        {improvement > 0 && (
          <span className="text-xs text-gray-500">
            Potential: <span style={{ color: '#34d399' }}>{potential_algorithm_score}</span>
          </span>
        )}
      </div>

      <div className="space-y-1 divide-y divide-white/5">
        {suggestions.suggestions.map((suggestion, i) => (
          <SuggestionRow
            key={i}
            suggestion={suggestion}
            delay={i * 0.1}
          />
        ))}
      </div>

      {improvement > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 pt-3 border-t border-white/10"
        >
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-400">If all applied:</span>
            <span className="font-mono">
              <span className="text-gray-500">{current_algorithm_score}</span>
              <span className="text-gray-600 mx-2">→</span>
              <span style={{ color: '#34d399' }}>{potential_algorithm_score}</span>
              <span className="text-gray-600 ml-1">(+{improvement})</span>
            </span>
          </div>
        </motion.div>
      )}
    </Panel>
  )
}
