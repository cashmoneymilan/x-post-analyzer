'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

interface PanelProps {
  children: ReactNode
  className?: string
  glow?: boolean
  animate?: boolean
}

export default function Panel({
  children,
  className = '',
  glow = false,
  animate = true,
}: PanelProps) {
  const content = (
    <div className={`cyber-panel ${glow ? 'cyber-panel-glow' : ''} ${className}`}>
      {children}
    </div>
  )

  if (!animate) return content

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {content}
    </motion.div>
  )
}
