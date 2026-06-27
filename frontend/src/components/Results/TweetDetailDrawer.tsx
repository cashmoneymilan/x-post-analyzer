'use client'

import { motion, AnimatePresence } from 'framer-motion'
import type { SimilarTweet } from '@/lib/api'

interface TweetDetailDrawerProps {
  tweet: SimilarTweet | null
  onClose: () => void
}

export default function TweetDetailDrawer({ tweet, onClose }: TweetDetailDrawerProps) {
  const getScoreColor = (similarity: number) => {
    if (similarity >= 0.8) return '#34d399'
    if (similarity >= 0.6) return '#fbbf24'
    return '#6b7280'
  }

  return (
    <AnimatePresence>
      {tweet && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#12121a] border-l border-white/10 z-50 overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-xs tracking-wide text-gray-400 uppercase">
                  Tweet Details
                </span>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-white/5 transition-colors text-gray-400 hover:text-white"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {/* Similarity score */}
              <div className="mb-6">
                <div className="text-xs text-gray-400 uppercase tracking-wide mb-2">
                  Similarity Score
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className="text-4xl font-mono font-bold"
                    style={{ color: getScoreColor(tweet.similarity) }}
                  >
                    {(tweet.similarity * 100).toFixed(0)}%
                  </span>
                  <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${tweet.similarity * 100}%` }}
                      transition={{ delay: 0.2, duration: 0.5 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: getScoreColor(tweet.similarity) }}
                    />
                  </div>
                </div>
              </div>

              {/* Tweet content */}
              <div className="mb-6">
                <div className="text-xs text-gray-400 uppercase tracking-wide mb-2">
                  Tweet Content
                </div>
                <div className="p-4 rounded-lg bg-black/30 border border-white/5">
                  <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">
                    {tweet.text}
                  </p>
                </div>
              </div>

              {/* Tweet ID */}
              {tweet.tweet_id && (
                <div className="mb-6">
                  <div className="text-xs text-gray-400 uppercase tracking-wide mb-2">
                    Tweet ID
                  </div>
                  <code className="text-sm text-gray-400 font-mono">
                    {tweet.tweet_id}
                  </code>
                </div>
              )}

              {/* Actions */}
              <div className="space-y-3">
                {tweet.tweet_id && (
                  <a
                    href={`https://x.com/i/status/${tweet.tweet_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                    View on X
                  </a>
                )}

                <button
                  onClick={onClose}
                  className="w-full py-3 px-4 rounded-lg border border-white/10 text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
