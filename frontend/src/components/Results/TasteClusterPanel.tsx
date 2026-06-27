'use client'

import { motion } from 'framer-motion'
import Panel from '../ui/Panel'
import type { TasteBreakdown } from '@/lib/api'

interface TasteClusterPanelProps {
  breakdown: TasteBreakdown | null
}

function ClusterBar({
  clusterId,
  similarity,
  isPrimary,
  delay,
}: {
  clusterId: number
  similarity: number
  isPrimary: boolean
  delay: number
}) {
  const percentage = Math.round(similarity * 100)
  const barColor = isPrimary ? '#c084fc' : '#4b5563'

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="flex items-center gap-3"
    >
      <span className="text-xs text-gray-400 w-16">
        Cluster {clusterId}
        {isPrimary && <span className="text-purple-400 ml-1">*</span>}
      </span>
      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ delay: delay + 0.1, duration: 0.5 }}
          className="h-full rounded-full"
          style={{ backgroundColor: barColor }}
        />
      </div>
      <span
        className="text-xs font-mono w-10 text-right"
        style={{ color: isPrimary ? '#c084fc' : '#6b7280' }}
      >
        {percentage}%
      </span>
    </motion.div>
  )
}

export default function TasteClusterPanel({ breakdown }: TasteClusterPanelProps) {
  if (!breakdown) {
    return (
      <Panel className="p-4">
        <div className="text-xs tracking-wide text-gray-400 uppercase mb-3">
          Taste Clusters
        </div>
        <div className="text-center text-gray-500 py-4 text-sm">
          No corpus loaded
        </div>
      </Panel>
    )
  }

  const clusters = breakdown.cluster_scores || []
  const primaryCluster = breakdown.primary_cluster_id
  const confidence = breakdown.confidence || 0

  // Sort clusters by similarity (descending)
  const sortedClusters = [...clusters].sort((a, b) => b.similarity - a.similarity).slice(0, 4)

  return (
    <Panel className="p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs tracking-wide text-gray-400 uppercase">
          Taste Clusters
        </span>
        {confidence > 0 && (
          <span className="text-xs text-gray-500">
            Confidence: <span style={{ color: confidence > 0.7 ? '#34d399' : '#fbbf24' }}>
              {Math.round(confidence * 100)}%
            </span>
          </span>
        )}
      </div>

      {sortedClusters.length > 0 ? (
        <div className="space-y-2">
          {sortedClusters.map((cluster, i) => (
            <ClusterBar
              key={cluster.cluster_id}
              clusterId={cluster.cluster_id}
              similarity={cluster.similarity}
              isPrimary={cluster.cluster_id === primaryCluster}
              delay={i * 0.1}
            />
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500 py-4 text-sm">
          No cluster data available
        </div>
      )}

      {/* Stats footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-4 pt-3 border-t border-white/10 flex justify-between text-xs text-gray-500"
      >
        <span>{breakdown.corpus_size?.toLocaleString() || 0} tweets in corpus</span>
        <span>Top-5 avg: {Math.round((breakdown.top_k_avg_similarity || 0) * 100)}%</span>
      </motion.div>
    </Panel>
  )
}
