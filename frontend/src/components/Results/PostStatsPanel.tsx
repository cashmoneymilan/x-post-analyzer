'use client'

import { motion } from 'framer-motion'
import Panel from '../ui/Panel'

interface PostStatsPanelProps {
  text: string
  hasMedia: boolean
  mediaType: string
  hasLink: boolean
  isThread: boolean
}

export default function PostStatsPanel({
  text,
  hasMedia,
  mediaType,
  hasLink,
  isThread,
}: PostStatsPanelProps) {
  const charCount = text.length
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0
  const hashtagCount = (text.match(/#\w+/g) || []).length
  const mentionCount = (text.match(/@\w+/g) || []).length
  const urlCount = (text.match(/https?:\/\/[^\s]+/g) || []).length

  // Optimal ranges
  const optimalMin = 200
  const optimalMax = 280
  const maxChars = 280

  // Character status
  const charStatus = charCount === 0
    ? 'empty'
    : charCount < 50
    ? 'too_short'
    : charCount < optimalMin
    ? 'short'
    : charCount <= optimalMax
    ? 'optimal'
    : 'over'

  const charColor = {
    empty: '#6b7280',
    too_short: '#f87171',
    short: '#fbbf24',
    optimal: '#34d399',
    over: '#f87171',
  }[charStatus]

  // Hashtag status
  const hashtagStatus = hashtagCount === 0 ? 'none' : hashtagCount === 1 ? 'optimal' : 'penalty'
  const hashtagColor = {
    none: '#6b7280',
    optimal: '#34d399',
    penalty: '#f87171',
  }[hashtagStatus]

  // Calculate char progress for visual bar
  const charProgress = Math.min((charCount / maxChars) * 100, 100)
  const optimalStartPercent = (optimalMin / maxChars) * 100
  const optimalEndPercent = (optimalMax / maxChars) * 100

  return (
    <Panel className="p-4">
      <div className="text-xs tracking-wide text-gray-400 uppercase mb-3">
        Post Analysis
      </div>

      {/* Character count with range visualization */}
      <div className="mb-4">
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-gray-400">Characters</span>
          <span style={{ color: charColor }} className="font-mono">
            {charCount}/{maxChars}
          </span>
        </div>
        <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
          {/* Optimal zone indicator */}
          <div
            className="absolute h-full opacity-20"
            style={{
              left: `${optimalStartPercent}%`,
              width: `${optimalEndPercent - optimalStartPercent}%`,
              backgroundColor: '#34d399',
            }}
          />
          {/* Current progress */}
          <motion.div
            className="h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${charProgress}%` }}
            style={{ backgroundColor: charColor }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-gray-600 mt-1">
          <span>0</span>
          <span style={{ color: charStatus === 'optimal' ? '#34d399' : '#6b7280' }}>
            Optimal: {optimalMin}-{optimalMax}
          </span>
          <span>{maxChars}</span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {/* Words */}
        <div className="p-2 rounded bg-black/20 border border-white/5">
          <div className="text-[10px] text-gray-500 uppercase">Words</div>
          <div className="text-lg font-mono text-gray-300">{wordCount}</div>
        </div>

        {/* Hashtags */}
        <div className="p-2 rounded bg-black/20 border border-white/5">
          <div className="text-[10px] text-gray-500 uppercase">Hashtags</div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-mono" style={{ color: hashtagColor }}>
              {hashtagCount}
            </span>
            {hashtagCount > 1 && (
              <span className="text-[10px] text-red-400">-40% penalty</span>
            )}
            {hashtagCount === 1 && (
              <span className="text-[10px] text-green-400">+2 bonus</span>
            )}
          </div>
        </div>

        {/* Mentions */}
        <div className="p-2 rounded bg-black/20 border border-white/5">
          <div className="text-[10px] text-gray-500 uppercase">Mentions</div>
          <div className="text-lg font-mono text-gray-300">{mentionCount}</div>
        </div>

        {/* URLs in text */}
        <div className="p-2 rounded bg-black/20 border border-white/5">
          <div className="text-[10px] text-gray-500 uppercase">URLs</div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-mono text-gray-300">{urlCount}</span>
            {(urlCount > 0 || hasLink) && (
              <span className="text-[10px] text-red-400">-40% penalty</span>
            )}
          </div>
        </div>
      </div>

      {/* Media & Thread status */}
      <div className="mt-3 pt-3 border-t border-white/5">
        <div className="flex flex-wrap gap-2">
          {hasMedia && (
            <span className="px-2 py-1 rounded text-xs bg-green-500/10 text-green-400 border border-green-500/20">
              {mediaType === 'video' ? '+20 Video' : mediaType === 'image' ? '+10 Image' : '+8 GIF'}
            </span>
          )}
          {isThread && (
            <span className="px-2 py-1 rounded text-xs bg-green-500/10 text-green-400 border border-green-500/20">
              +15 Thread
            </span>
          )}
          {hasLink && (
            <span className="px-2 py-1 rounded text-xs bg-red-500/10 text-red-400 border border-red-500/20">
              -40% Link
            </span>
          )}
          {!hasMedia && !isThread && !hasLink && (
            <span className="text-xs text-gray-500">No modifiers active</span>
          )}
        </div>
      </div>
    </Panel>
  )
}
