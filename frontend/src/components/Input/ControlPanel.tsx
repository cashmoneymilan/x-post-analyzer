'use client'

import { motion } from 'framer-motion'
import Panel from '../ui/Panel'
import type { MediaType } from '@/lib/api'

interface ControlPanelProps {
  hasMedia: boolean
  onHasMediaChange: (value: boolean) => void
  mediaType: MediaType
  onMediaTypeChange: (value: MediaType) => void
  hasLink: boolean
  onHasLinkChange: (value: boolean) => void
  isThread: boolean
  onIsThreadChange: (value: boolean) => void
}

interface ToggleProps {
  label: string
  active: boolean
  onClick: () => void
  impact?: string
  impactColor?: string
}

function Toggle({ label, active, onClick, impact, impactColor = 'text-cyan-400' }: ToggleProps) {
  return (
    <motion.button
      onClick={onClick}
      className={`cyber-toggle flex-1 ${active ? 'active' : ''}`}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="cyber-toggle-indicator" />
      <div className="flex-1 text-left">
        <div className="text-sm font-medium">{label}</div>
        {impact && active && (
          <div className={`text-xs ${impactColor}`}>{impact}</div>
        )}
      </div>
    </motion.button>
  )
}

export default function ControlPanel({
  hasMedia,
  onHasMediaChange,
  mediaType,
  onMediaTypeChange,
  hasLink,
  onHasLinkChange,
  isThread,
  onIsThreadChange,
}: ControlPanelProps) {
  return (
    <Panel className="p-4">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-2">
          <span className="text-xs tracking-widest text-gray-400 uppercase">
            Post Config
          </span>
        </div>

        {/* Toggles Grid */}
        <div className="grid grid-cols-2 gap-3">
          <Toggle
            label="Media"
            active={hasMedia}
            onClick={() => onHasMediaChange(!hasMedia)}
            impact={mediaType === 'video' ? '+20 pts' : mediaType === 'image' ? '+10 pts' : '+8 pts'}
            impactColor="text-cyan-400"
          />
          <Toggle
            label="Link"
            active={hasLink}
            onClick={() => onHasLinkChange(!hasLink)}
            impact="-40%"
            impactColor="text-red-400"
          />
          <Toggle
            label="Thread"
            active={isThread}
            onClick={() => onIsThreadChange(!isThread)}
            impact="+15 pts"
            impactColor="text-cyan-400"
          />

          {/* Media type selector */}
          {hasMedia && (
            <div className="col-span-1">
              <select
                value={mediaType}
                onChange={(e) => onMediaTypeChange(e.target.value as MediaType)}
                className="w-full cyber-input py-2 text-sm"
                style={{ background: 'rgba(0, 0, 0, 0.5)' }}
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
                <option value="gif">GIF</option>
              </select>
            </div>
          )}
        </div>
      </div>
    </Panel>
  )
}
