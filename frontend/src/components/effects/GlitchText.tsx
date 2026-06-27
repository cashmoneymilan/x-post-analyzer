'use client'

import { useEffect, useState } from 'react'

interface GlitchTextProps {
  text: string
  className?: string
  glitchChars?: string
  intensity?: 'low' | 'medium' | 'high'
}

export default function GlitchText({
  text,
  className = '',
  glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?',
  intensity = 'medium',
}: GlitchTextProps) {
  const [displayText, setDisplayText] = useState(text)
  const [isGlitching, setIsGlitching] = useState(false)

  const intervalMs = {
    low: 3000,
    medium: 2000,
    high: 1000,
  }[intensity]

  useEffect(() => {
    const glitch = () => {
      setIsGlitching(true)

      // Random glitch for 100-200ms
      const glitchDuration = 100 + Math.random() * 100
      const chars = text.split('')

      // Glitch 1-3 random characters
      const numGlitches = 1 + Math.floor(Math.random() * 3)
      const glitchedChars = [...chars]

      for (let i = 0; i < numGlitches; i++) {
        const idx = Math.floor(Math.random() * chars.length)
        glitchedChars[idx] = glitchChars[Math.floor(Math.random() * glitchChars.length)]
      }

      setDisplayText(glitchedChars.join(''))

      setTimeout(() => {
        setDisplayText(text)
        setIsGlitching(false)
      }, glitchDuration)
    }

    const interval = setInterval(glitch, intervalMs)
    return () => clearInterval(interval)
  }, [text, glitchChars, intervalMs])

  return (
    <span
      className={`${className} ${isGlitching ? 'glitch' : ''}`}
      style={{
        display: 'inline-block',
        position: 'relative',
      }}
    >
      {displayText}
      {isGlitching && (
        <>
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '-2px',
              top: 0,
              color: '#ff00ff',
              opacity: 0.8,
              clipPath: 'inset(0 0 50% 0)',
            }}
          >
            {displayText}
          </span>
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '2px',
              top: 0,
              color: '#00ffff',
              opacity: 0.8,
              clipPath: 'inset(50% 0 0 0)',
            }}
          >
            {displayText}
          </span>
        </>
      )}
    </span>
  )
}
