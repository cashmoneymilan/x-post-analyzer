'use client'

import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import Panel from '../ui/Panel'

interface ScoreGaugeProps {
  algorithmScore: number
  tasteScore: number
  combinedScore: number
}

function GaugeBar({ score, label, color }: { score: number; label: string; color: string }) {
  const spring = useSpring(0, { stiffness: 60, damping: 20 })
  const width = useTransform(spring, (v) => `${v}%`)

  useEffect(() => {
    spring.set(score)
  }, [spring, score])

  const getGrade = (s: number) => {
    if (s >= 90) return 'S'
    if (s >= 80) return 'A'
    if (s >= 70) return 'B'
    if (s >= 60) return 'C'
    if (s >= 50) return 'D'
    return 'F'
  }

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-xs text-gray-400">{label}</span>
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-bold px-1.5 py-0.5 rounded"
            style={{ backgroundColor: `${color}20`, color }}
          >
            {getGrade(score)}
          </span>
          <span className="text-sm font-mono" style={{ color }}>
            {score.toFixed(0)}
          </span>
        </div>
      </div>
      <div className="h-3 bg-white/5 rounded-full overflow-hidden relative">
        {/* Grade zones */}
        <div className="absolute inset-0 flex">
          <div className="w-[50%] bg-red-500/10" />
          <div className="w-[10%] bg-orange-500/10" />
          <div className="w-[10%] bg-yellow-500/10" />
          <div className="w-[10%] bg-green-500/10" />
          <div className="w-[10%] bg-emerald-500/10" />
          <div className="w-[10%] bg-cyan-500/10" />
        </div>
        <motion.div
          className="h-full rounded-full relative z-10"
          style={{ width, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

export default function ScoreGauge({ algorithmScore, tasteScore, combinedScore }: ScoreGaugeProps) {
  const getVerdict = (score: number) => {
    if (score >= 80) return { text: 'Excellent', color: '#34d399' }
    if (score >= 70) return { text: 'Good', color: '#34d399' }
    if (score >= 60) return { text: 'Decent', color: '#fbbf24' }
    if (score >= 50) return { text: 'Below Average', color: '#fbbf24' }
    return { text: 'Needs Work', color: '#f87171' }
  }

  const verdict = getVerdict(combinedScore)

  return (
    <Panel className="p-4">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs tracking-wide text-gray-400 uppercase">
          Score Analysis
        </span>
        <span
          className="text-sm font-medium px-2 py-1 rounded"
          style={{ backgroundColor: `${verdict.color}15`, color: verdict.color }}
        >
          {verdict.text}
        </span>
      </div>

      <div className="space-y-4">
        <GaugeBar
          score={algorithmScore}
          label="Algorithm Compliance"
          color="#00d4aa"
        />
        <GaugeBar
          score={tasteScore}
          label="Taste Alignment"
          color="#c084fc"
        />
        <GaugeBar
          score={combinedScore}
          label="Combined Score"
          color="#fbbf24"
        />
      </div>

      {/* Legend */}
      <div className="mt-4 pt-3 border-t border-white/5">
        <div className="flex justify-between text-[10px] text-gray-500">
          <span>F (0-49)</span>
          <span>D (50-59)</span>
          <span>C (60-69)</span>
          <span>B (70-79)</span>
          <span>A (80-89)</span>
          <span>S (90+)</span>
        </div>
      </div>
    </Panel>
  )
}
