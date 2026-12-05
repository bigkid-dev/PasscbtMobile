'use client'

import { motion } from 'framer-motion'
import { FiTrendingUp, FiTarget, FiAward, FiZap } from 'react-icons/fi'

export default function QuickStats() {
  const stats = [
    {
      icon: FiTrendingUp,
      label: 'Learning Streak',
      value: '7 days',
      change: '+2 days',
      color: '#3E6AE1'
    },
    {
      icon: FiTarget,
      label: 'Weekly Goal',
      value: '85%',
      change: '+5%',
      color: '#10B981'
    },
    {
      icon: FiAward,
      label: 'Total XP',
      value: '2,450',
      change: '+150',
      color: '#FFD700'
    },
    {
      icon: FiZap,
      label: 'Focus Time',
      value: '3.2h',
      change: '+0.8h',
      color: '#FF4D4D'
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ scale: 1.05 }}
          className="p-5 rounded-2xl relative overflow-hidden group"
          style={{
            backgroundColor: 'rgba(255,255,255,0.03)',
            border: `1px solid ${stat.color}30`
          }}
        >
          {/* Animated Background */}
          <div 
            className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300"
            style={{ backgroundColor: stat.color }}
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 rounded-lg"
                style={{ backgroundColor: `${stat.color}20` }}
              >
                <stat.icon style={{ color: stat.color }} />
              </div>
              <span className="text-sm font-semibold px-2 py-1 rounded-full"
                style={{ 
                  backgroundColor: `${stat.color}20`,
                  color: stat.color
                }}
              >
                {stat.change}
              </span>
            </div>

            <div className="text-2xl font-bold mb-1">{stat.value}</div>
            <div className="text-sm opacity-70">{stat.label}</div>
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}