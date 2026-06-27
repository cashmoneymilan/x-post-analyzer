'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'
import CounterDisplay from './CounterDisplay'

interface TimeMachineProps {
  isActive: boolean
  onComplete: () => void
  totalPosts?: number
}

const PHASES = {
  IDLE: 'idle',
  INITIATING: 'initiating',
  TRAVELING: 'traveling',
  RETURNING: 'returning',
} as const

type Phase = typeof PHASES[keyof typeof PHASES]

const sampleTweets = [
  "Just shipped a new feature combining ML with finance!",
  "The intersection of quantitative analysis and qualitative judgment is underrated.",
  "Building in public: Day 47. Finally got the backtesting engine working.",
  "Hot take: Most 'AI' products are just fancy if-statements.",
  "The best code is the code you don't have to write.",
  "Debugging is like being a detective in a crime movie where you're also the murderer.",
  "Started learning Rust. My compiler is now my therapist.",
  "Sometimes the best optimization is deleting code.",
]

export default function TimeMachine({
  isActive,
  onComplete,
  totalPosts = 40247,
}: TimeMachineProps) {
  const [phase, setPhase] = useState<Phase>(PHASES.IDLE)
  const [currentTweetIndex, setCurrentTweetIndex] = useState(0)
  const [scannedCount, setScannedCount] = useState(0)

  useEffect(() => {
    if (!isActive) {
      setPhase(PHASES.IDLE)
      return
    }

    // Phase 1: Initiating (0.5s)
    setPhase(PHASES.INITIATING)

    const timer1 = setTimeout(() => {
      // Phase 2: Traveling (2s)
      setPhase(PHASES.TRAVELING)
      setScannedCount(0)

      // Animate tweet scrolling
      const tweetInterval = setInterval(() => {
        setCurrentTweetIndex((prev) => (prev + 1) % sampleTweets.length)
      }, 150)

      // Animate counter
      const counterInterval = setInterval(() => {
        setScannedCount((prev) => {
          const increment = Math.floor(Math.random() * 2000) + 1000
          return Math.min(prev + increment, totalPosts)
        })
      }, 100)

      const timer2 = setTimeout(() => {
        clearInterval(tweetInterval)
        clearInterval(counterInterval)
        setScannedCount(totalPosts)

        // Phase 3: Returning (1s)
        setPhase(PHASES.RETURNING)

        const timer3 = setTimeout(() => {
          setPhase(PHASES.IDLE)
          onComplete()
        }, 1000)

        return () => clearTimeout(timer3)
      }, 2000)

      return () => {
        clearTimeout(timer2)
        clearInterval(tweetInterval)
        clearInterval(counterInterval)
      }
    }, 500)

    return () => clearTimeout(timer1)
  }, [isActive, onComplete, totalPosts])

  if (phase === PHASES.IDLE) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'rgba(10, 10, 15, 0.95)' }}
      >
        {/* Scanline intensification */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.2), rgba(0,0,0,0.2) 1px, transparent 1px, transparent 2px)',
            opacity: phase === PHASES.TRAVELING ? 0.6 : 0.3,
          }}
        />

        {/* Glitch borders */}
        {phase === PHASES.TRAVELING && (
          <>
            <motion.div
              className="absolute inset-0 border-2 border-cyan-400"
              animate={{
                x: [0, -5, 5, -3, 0],
                opacity: [0.5, 0.8, 0.5, 0.9, 0.5],
              }}
              transition={{ duration: 0.2, repeat: Infinity }}
            />
            <motion.div
              className="absolute inset-0 border-2 border-pink-500"
              animate={{
                x: [0, 5, -5, 3, 0],
                opacity: [0.5, 0.9, 0.5, 0.8, 0.5],
              }}
              transition={{ duration: 0.2, repeat: Infinity }}
            />
          </>
        )}

        {/* Content */}
        <div className="relative z-10 text-center max-w-2xl mx-auto px-8">
          {/* Phase 1: Initiating */}
          {phase === PHASES.INITIATING && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-4"
            >
              <motion.div
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="text-2xl font-bold tracking-widest text-cyan-400"
                style={{ textShadow: '0 0 20px #00ffff, 0 0 40px #00ffff' }}
              >
                INITIATING TEMPORAL SCAN
              </motion.div>
              <div className="text-sm text-gray-400">Locking coordinates...</div>
            </motion.div>
          )}

          {/* Phase 2: Traveling */}
          {phase === PHASES.TRAVELING && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Scrolling tweets */}
              <div className="relative h-32 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0f] via-transparent to-[#0a0a0f] z-10" />
                <motion.div
                  animate={{ y: [0, -20] }}
                  transition={{ duration: 0.15, repeat: Infinity }}
                  className="space-y-2"
                >
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="text-sm text-gray-500 px-4 py-2 bg-white/5 rounded"
                      style={{
                        opacity: i === 2 ? 1 : 0.3,
                        transform: i === 2 ? 'scale(1.05)' : 'scale(1)',
                      }}
                    >
                      {sampleTweets[(currentTweetIndex + i) % sampleTweets.length]}
                    </div>
                  ))}
                </motion.div>
              </div>

              {/* Status text */}
              <motion.div
                animate={{ opacity: [1, 0.7, 1] }}
                transition={{ duration: 0.3, repeat: Infinity }}
                className="text-xl font-bold tracking-wider"
                style={{
                  color: '#ff00ff',
                  textShadow: '0 0 10px #ff00ff, 0 0 20px #ff00ff',
                }}
              >
                SCANNING HISTORICAL DATA
              </motion.div>

              {/* Counter */}
              <div className="flex items-center justify-center gap-2">
                <CounterDisplay value={scannedCount} />
                <span className="text-gray-400">/ {totalPosts.toLocaleString()} POSTS</span>
              </div>

              {/* Progress bar */}
              <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-400 to-pink-500"
                  initial={{ width: '0%' }}
                  animate={{ width: `${(scannedCount / totalPosts) * 100}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
            </motion.div>
          )}

          {/* Phase 3: Returning */}
          {phase === PHASES.RETURNING && (
            <motion.div
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-4"
            >
              <motion.div
                animate={{
                  textShadow: [
                    '0 0 20px #00ff66, 0 0 40px #00ff66',
                    '0 0 40px #00ff66, 0 0 80px #00ff66',
                    '0 0 20px #00ff66, 0 0 40px #00ff66',
                  ],
                }}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="text-2xl font-bold tracking-widest text-green-400"
              >
                TEMPORAL ANALYSIS COMPLETE
              </motion.div>
              <div className="text-sm text-gray-400">Materializing results...</div>
            </motion.div>
          )}
        </div>

        {/* Corner decorations */}
        <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-cyan-400" />
        <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-cyan-400" />
        <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-cyan-400" />
        <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-cyan-400" />
      </motion.div>
    </AnimatePresence>
  )
}
