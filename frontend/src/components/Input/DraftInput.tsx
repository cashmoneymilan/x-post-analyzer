'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Panel from '../ui/Panel'

interface DraftInputProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export default function DraftInput({ value, onChange, disabled }: DraftInputProps) {
  const [charCount, setCharCount] = useState(0)
  const [hashtagCount, setHashtagCount] = useState(0)

  useEffect(() => {
    setCharCount(value.length)
    const hashtags = value.match(/#\w+/g) || []
    setHashtagCount(hashtags.length)
  }, [value])

  const getCharCountColor = () => {
    if (charCount > 280) return 'text-glow-red'
    if (charCount >= 200 && charCount <= 280) return 'text-glow-cyan'
    if (charCount >= 50) return 'text-glow-magenta'
    return 'text-dim'
  }

  return (
    <Panel glow className="p-6">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-xs tracking-widest text-gray-400 uppercase">
              Draft Input
            </span>
          </div>
          <span className="text-xs text-gray-500 font-mono">
            {hashtagCount > 0 && (
              <span className={hashtagCount > 1 ? 'text-glow-red' : 'text-cyan-400'}>
                #{hashtagCount}
              </span>
            )}
          </span>
        </div>

        {/* Textarea */}
        <div className="relative">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            placeholder="What's on your mind?"
            rows={5}
            className="cyber-input min-h-[140px]"
            style={{
              background: 'rgba(0, 0, 0, 0.6)',
              fontSize: '16px',
              lineHeight: '1.6',
            }}
          />

          {/* Blinking cursor effect when empty */}
          {value.length === 0 && (
            <motion.span
              className="absolute left-4 top-4 text-cyan-400 pointer-events-none"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              style={{ marginLeft: '160px' }}
            >
              _
            </motion.span>
          )}
        </div>

        {/* Footer stats */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-4">
            {hashtagCount > 1 && (
              <span className="text-xs text-red-400">
                ⚠ Multiple hashtags (-40%)
              </span>
            )}
          </div>
          <motion.span
            className={`font-mono ${getCharCountColor()}`}
            animate={charCount > 280 ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.3, repeat: charCount > 280 ? Infinity : 0 }}
          >
            {charCount}/280
          </motion.span>
        </div>
      </div>
    </Panel>
  )
}
