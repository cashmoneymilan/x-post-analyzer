'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// Components
import Scanlines from '@/components/effects/Scanlines'
import GlitchText from '@/components/effects/GlitchText'
import TimeMachine from '@/components/TimeWarp/TimeMachine'
import DraftInput from '@/components/Input/DraftInput'
import ControlPanel from '@/components/Input/ControlPanel'
import NeonButton from '@/components/ui/NeonButton'
import ScoreCard from '@/components/Results/ScoreCard'
import BreakdownGrid from '@/components/Results/BreakdownGrid'
import SimilarPosts from '@/components/Results/SimilarPosts'
import SuggestionsPanel from '@/components/Results/SuggestionsPanel'
import TasteClusterPanel from '@/components/Results/TasteClusterPanel'
import TweetDetailDrawer from '@/components/Results/TweetDetailDrawer'
import PostStatsPanel from '@/components/Results/PostStatsPanel'
import ScoreGauge from '@/components/Results/ScoreGauge'
import EngagementEstimate from '@/components/Results/EngagementEstimate'
import OptimizationTips from '@/components/Results/OptimizationTips'

// API
import {
  api,
  mockScoreResponse,
  mockSimilarTweets,
  mockSuggestResponse,
  type MediaType,
  type ScoreResponse,
  type SimilarTweet,
  type SuggestResponse,
} from '@/lib/api'

export default function Home() {
  // Input state
  const [text, setText] = useState('')
  const [hasMedia, setHasMedia] = useState(false)
  const [mediaType, setMediaType] = useState<MediaType>('image')
  const [hasLink, setHasLink] = useState(false)
  const [isThread, setIsThread] = useState(false)

  // Results state
  const [scoreResponse, setScoreResponse] = useState<ScoreResponse | null>(null)
  const [similarTweets, setSimilarTweets] = useState<SimilarTweet[]>([])
  const [suggestions, setSuggestions] = useState<SuggestResponse | null>(null)
  const [showResults, setShowResults] = useState(false)

  // UI state
  const [selectedTweet, setSelectedTweet] = useState<SimilarTweet | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [timeMachineActive, setTimeMachineActive] = useState(false)

  const handleAnalyze = useCallback(async () => {
    if (!text.trim() || isAnalyzing) return

    setIsAnalyzing(true)
    setTimeMachineActive(true)
    setShowResults(false)

    const postInput = {
      text,
      has_media: hasMedia,
      media_type: hasMedia ? mediaType : 'none' as MediaType,
      has_link: hasLink,
      is_thread: isThread,
    }

    try {
      console.log('[Page] Calling API with:', postInput)
      const [score, similar, suggest] = await Promise.all([
        api.scorePost(postInput, 0.5),
        api.getSimilarTweets(text, 20),
        api.getSuggestions(postInput),
      ])
      console.log('[Page] Got real scores:', score.algorithm_score, score.taste_score)
      setScoreResponse(score)
      setSimilarTweets(similar.similar_tweets)
      setSuggestions(suggest)
    } catch (error) {
      console.warn('[Page] API call failed, using MOCK DATA:', error)
      setScoreResponse(mockScoreResponse)
      setSimilarTweets(mockSimilarTweets)
      setSuggestions(mockSuggestResponse)
    }
  }, [text, hasMedia, mediaType, hasLink, isThread, isAnalyzing])

  const handleTimeMachineComplete = useCallback(() => {
    setTimeMachineActive(false)
    setIsAnalyzing(false)
    setShowResults(true)
  }, [])

  return (
    <>
      <Scanlines />
      <TimeMachine isActive={timeMachineActive} onComplete={handleTimeMachineComplete} />
      <TweetDetailDrawer tweet={selectedTweet} onClose={() => setSelectedTweet(null)} />

      <main className="min-h-screen p-3 md:p-6">
        <div className="max-w-[1600px] mx-auto">
          {/* Compact Header */}
          <motion.header
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-4"
          >
            <div className="flex items-center justify-center gap-2 mb-1">
              <motion.div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: '#00d4aa' }}
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <h1 className="text-xl md:text-2xl font-semibold tracking-wide">
                <GlitchText text="X POST ANALYZER" intensity="low" />
              </h1>
              <motion.div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: '#c084fc' }}
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1 }}
              />
            </div>
          </motion.header>

          {/* Main 3-Column Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Left Column - Input & Stats */}
            <div className="lg:col-span-4 space-y-3">
              <DraftInput value={text} onChange={setText} disabled={isAnalyzing} />

              <ControlPanel
                hasMedia={hasMedia}
                onHasMediaChange={setHasMedia}
                mediaType={mediaType}
                onMediaTypeChange={setMediaType}
                hasLink={hasLink}
                onHasLinkChange={setHasLink}
                isThread={isThread}
                onIsThreadChange={setIsThread}
              />

              <NeonButton
                onClick={handleAnalyze}
                disabled={!text.trim() || isAnalyzing}
                loading={isAnalyzing}
                variant="primary"
                className="w-full py-3"
              >
                {isAnalyzing ? 'ANALYZING' : 'ANALYZE POST'}
              </NeonButton>

              {/* Real-time Post Stats */}
              <PostStatsPanel
                text={text}
                hasMedia={hasMedia}
                mediaType={mediaType}
                hasLink={hasLink}
                isThread={isThread}
              />
            </div>

            {/* Middle Column - Scores & Breakdowns */}
            <div className="lg:col-span-5 space-y-3">
              <AnimatePresence mode="wait">
                {showResults && scoreResponse ? (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-3"
                  >
                    {/* Score Cards */}
                    <div className="grid grid-cols-3 gap-2">
                      <ScoreCard
                        score={scoreResponse.algorithm_score}
                        label="Algorithm"
                        subtitle="Platform boost"
                        size="sm"
                        delay={0}
                      />
                      <ScoreCard
                        score={scoreResponse.combined_score}
                        label="Combined"
                        subtitle="Overall"
                        size="sm"
                        delay={0.1}
                      />
                      <ScoreCard
                        score={scoreResponse.taste_score}
                        label="Taste"
                        subtitle="Style match"
                        size="sm"
                        delay={0.2}
                      />
                    </div>

                    {/* Score Gauge */}
                    <ScoreGauge
                      algorithmScore={scoreResponse.algorithm_score}
                      tasteScore={scoreResponse.taste_score}
                      combinedScore={scoreResponse.combined_score}
                    />

                    {/* Breakdowns */}
                    <div className="grid grid-cols-2 gap-3">
                      <BreakdownGrid breakdown={scoreResponse.algorithm_breakdown} />
                      <TasteClusterPanel breakdown={scoreResponse.taste_breakdown} />
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center min-h-[400px]"
                  >
                    <div className="text-center space-y-2">
                      <motion.div
                        className="text-4xl"
                        animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
                        transition={{ duration: 4, repeat: Infinity }}
                      >
                        ⏳
                      </motion.div>
                      <div className="text-gray-500 text-sm">AWAITING INPUT</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Right Column - Suggestions, Engagement, Tips */}
            <div className="lg:col-span-3 space-y-3">
              <AnimatePresence>
                {showResults && scoreResponse ? (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="space-y-3"
                  >
                    <EngagementEstimate
                      combinedScore={scoreResponse.combined_score}
                      algorithmScore={scoreResponse.algorithm_score}
                      tasteScore={scoreResponse.taste_score}
                      hasMedia={hasMedia}
                      mediaType={mediaType}
                      isThread={isThread}
                    />
                    <SuggestionsPanel suggestions={suggestions} />
                    <OptimizationTips
                      breakdown={scoreResponse.algorithm_breakdown}
                      hasMedia={hasMedia}
                      mediaType={mediaType}
                      hasLink={hasLink}
                      isThread={isThread}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    className="space-y-3"
                  >
                    <EngagementEstimate
                      combinedScore={0}
                      algorithmScore={0}
                      tasteScore={0}
                      hasMedia={hasMedia}
                      mediaType={mediaType}
                      isThread={isThread}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Row - Similar Tweets (Full Width) */}
          <AnimatePresence>
            {showResults && scoreResponse && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ delay: 0.3 }}
                className="mt-3"
              >
                <SimilarPosts
                  tweets={similarTweets}
                  onSelectTweet={setSelectedTweet}
                  selectedTweetId={selectedTweet?.tweet_id}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact Footer */}
          <motion.footer
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-[10px] text-gray-600"
          >
            <span>X POST ANALYZER v1.0.0</span>
            <span className="flex items-center gap-1.5">
              <span className="w-1 h-1 rounded-full bg-green-400 animate-pulse" />
              ONLINE
            </span>
            <span>Built by Cash Money</span>
          </motion.footer>
        </div>
      </main>
    </>
  )
}
