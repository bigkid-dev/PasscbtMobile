'use client'

import { motion } from 'framer-motion'

interface ReadingProgressProps {
  totalSections: number
  completedSections: number
}

export default function ReadingProgress({ totalSections, completedSections }: ReadingProgressProps) {
  const progress = totalSections > 0 ? (completedSections / totalSections) * 100 : 0

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full animate-pulse"
            style={{ backgroundColor: '#3E6AE1' }}
          />
          <span className="text-sm font-medium">Reading Progress</span>
        </div>
        <span className="text-sm opacity-80">
          {completedSections}/{totalSections} sections
        </span>
      </div>

      {/* Main Progress Bar */}
      <div className="h-3 rounded-full bg-white bg-opacity-10 overflow-hidden mb-4">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1, delay: 0.2 }}
          className="h-full rounded-full relative"
          style={{
            background: 'linear-gradient(90deg, #3E6AE1, #667EEA)'
          }}
        >
          {/* Animated Shine Effect */}
          <motion.div
            className="absolute top-0 left-0 w-20 h-full bg-white opacity-20"
            initial={{ x: '-100%' }}
            animate={{ x: '500%' }}
            transition={{
              duration: 2,
              repeat: Infinity,
              repeatType: 'loop'
            }}
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)'
            }}
          />
        </motion.div>
      </div>

      {/* Section Dots */}
      <div className="flex justify-between">
        {Array.from({ length: totalSections }).map((_, index) => (
          <motion.div
            key={index}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
              index < completedSections 
                ? 'ring-2 ring-offset-2 ring-offset-gray-900' 
                : ''
            }`}
            style={{
              backgroundColor: index < completedSections 
                ? '#10B981' 
                : index === completedSections 
                ? '#3E6AE1' 
                : 'rgba(255,255,255,0.1)',
              color: index < completedSections ? 'white' : 'rgba(255,255,255,0.7)',
              border: index === completedSections ? '2px solid #3E6AE1' : 'none',
              boxShadow: index === completedSections 
                ? '0 0 15px rgba(62, 106, 225, 0.5)' 
                : 'none'
            }}
          >
            {index < completedSections ? '✓' : index + 1}
          </motion.div>
        ))}
      </div>
    </div>
  )
}