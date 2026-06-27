'use client'

import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect } from 'react'

interface CounterDisplayProps {
  value: number
  className?: string
}

export default function CounterDisplay({ value, className = '' }: CounterDisplayProps) {
  const spring = useSpring(0, { stiffness: 100, damping: 30 })
  const display = useTransform(spring, (current) =>
    Math.floor(current).toLocaleString()
  )

  useEffect(() => {
    spring.set(value)
  }, [spring, value])

  return (
    <motion.span
      className={`font-mono font-bold text-cyan-400 ${className}`}
      style={{ textShadow: '0 0 10px #00ffff' }}
    >
      {display}
    </motion.span>
  )
}
