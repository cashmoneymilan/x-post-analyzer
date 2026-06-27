'use client'

import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'
import Panel from '../ui/Panel'

interface ScoreCardProps {
  score: number
  label: string
  subtitle?: string
  size?: 'sm' | 'md' | 'lg'
  delay?: number
}

export default function ScoreCard({
  score,
  label,
  subtitle,
  size = 'md',
  delay = 0,
}: ScoreCardProps) {
  const spring = useSpring(0, { stiffness: 60, damping: 20 })
  const displayScore = useTransform(spring, (v) => Math.round(v))
  const progressWidth = useTransform(spring, (v) => `${v}%`)

  useEffect(() => {
    const timer = setTimeout(() => {
      spring.set(score)
    }, delay * 1000)
    return () => clearTimeout(timer)
  }, [spring, score, delay])

  const getScoreColor = () => {
    if (score >= 70) return { color: '#34d399', bgColor: 'rgba(52, 211, 153, 0.15)' }
    if (score >= 40) return { color: '#fbbf24', bgColor: 'rgba(251, 191, 36, 0.15)' }
    return { color: '#f87171', bgColor: 'rgba(248, 113, 113, 0.15)' }
  }

  const sizeConfig = {
    sm: { fontSize: '2.5rem', padding: 'p-4' },
    md: { fontSize: '3.5rem', padding: 'p-5' },
    lg: { fontSize: '4.5rem', padding: 'p-6' },
  }

  const config = sizeConfig[size]
  const { color, bgColor } = getScoreColor()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Panel className={`${config.padding} relative overflow-hidden`}>
        {/* Background accent */}
        <div
          className="absolute inset-0 opacity-50"
          style={{
            background: `linear-gradient(135deg, ${bgColor} 0%, transparent 60%)`,
          }}
        />

        <div className="relative z-10">
          {/* Label */}
          <div className="text-xs font-medium tracking-wide uppercase text-gray-400 mb-1">
            {label}
          </div>

          {/* Score value */}
          <div className="flex items-baseline gap-1">
            <motion.span
              className="font-bold font-mono leading-none"
              style={{
                fontSize: config.fontSize,
                color,
              }}
            >
              {displayScore}
            </motion.span>
            <span className="text-gray-500 text-lg font-medium">/100</span>
          </div>

          {/* Progress bar */}
          <div className="mt-3 h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{
                width: progressWidth,
                backgroundColor: color,
              }}
            />
          </div>

          {/* Subtitle */}
          {subtitle && (
            <div className="mt-2 text-xs text-gray-500">
              {subtitle}
            </div>
          )}
        </div>
      </Panel>
    </motion.div>
  )
}
