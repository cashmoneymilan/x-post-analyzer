'use client'

import { motion } from 'framer-motion'
import Panel from '../ui/Panel'
import type { SimilarTweet } from '@/lib/api'

interface SimilarPostsProps {
  tweets: SimilarTweet[]
  onSelectTweet?: (tweet: SimilarTweet) => void
  selectedTweetId?: string | null
}

export default function SimilarPosts({ tweets, onSelectTweet, selectedTweetId }: SimilarPostsProps) {
  if (tweets.length === 0) {
    return (
      <Panel className="p-4">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs tracking-wide text-gray-400 uppercase">
            Similar From Your Likes
          </span>
        </div>
        <div className="text-center text-gray-500 py-8 text-sm">
          <div>No corpus loaded</div>
          <div className="text-xs mt-1 text-gray-600">
            Import your X archive to enable
          </div>
        </div>
      </Panel>
    )
  }

  const getScoreColor = (similarity: number) => {
    if (similarity >= 0.8) return '#34d399'
    if (similarity >= 0.6) return '#fbbf24'
    return '#6b7280'
  }

  return (
    <Panel className="p-4 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs tracking-wide text-gray-400 uppercase">
          Similar From Your Likes
        </span>
        <span className="text-xs text-gray-500">
          {tweets.length} matches
        </span>
      </div>

      <div className="flex-1 overflow-y-auto max-h-[400px] space-y-2 pr-1 -mr-1">
        {tweets.map((tweet, i) => {
          const isSelected = tweet.tweet_id === selectedTweetId
          return (
            <motion.div
              key={tweet.tweet_id || i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.5) }}
              onClick={() => onSelectTweet?.(tweet)}
              className={`p-3 rounded-lg cursor-pointer transition-all ${
                isSelected
                  ? 'bg-purple-500/10 border border-purple-500/30'
                  : 'bg-black/30 border border-white/5 hover:border-white/20'
              }`}
            >
              <p className="text-sm text-gray-300 leading-relaxed line-clamp-2">
                {tweet.text}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${tweet.similarity * 100}%` }}
                    transition={{ delay: Math.min(i * 0.05, 0.5) + 0.1, duration: 0.4 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: getScoreColor(tweet.similarity) }}
                  />
                </div>
                <span
                  className="text-xs font-mono"
                  style={{ color: getScoreColor(tweet.similarity) }}
                >
                  {(tweet.similarity * 100).toFixed(0)}%
                </span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </Panel>
  )
}
