'use client'

import { useState } from 'react'
import { FiSearch, FiFilter, FiX } from 'react-icons/fi'
import { motion, AnimatePresence } from 'framer-motion'

interface TopicSearchProps {
  onSearch: (query: string) => void
  onSubjectChange: (subject: string) => void
  subjects: Array<{ id: number; name: string; color: string }>
}

export default function TopicSearch({ onSearch, onSubjectChange, subjects }: TopicSearchProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const handleSearch = (value: string) => {
    setSearchQuery(value)
    onSearch(value)
  }

  return (
    <div className="relative">
      <div className="flex items-center space-x-4">
        {/* Search Bar */}
        <div className="flex-1 relative">
          <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search topics, concepts, or keywords..."
            className="w-full pl-12 pr-4 py-4 rounded-2xl border focus:outline-none focus:ring-2 focus:ring-opacity-50"
            style={{ 
              backgroundColor: 'rgba(255,255,255,0.05)',
              borderColor: 'rgba(62, 106, 225, 0.3)'
            }}
          />
          {searchQuery && (
            <button
              onClick={() => handleSearch('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2"
            >
              <FiX />
            </button>
          )}
        </div>

        {/* Filter Toggle */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="px-6 py-4 rounded-2xl flex items-center space-x-2 hover:scale-105 transition-all"
          style={{ 
            backgroundColor: 'rgba(62, 106, 225, 0.1)',
            border: '1px solid rgba(62, 106, 225, 0.3)'
          }}
        >
          <FiFilter />
          <span>Filters</span>
        </button>
      </div>

      {/* Filters Dropdown */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full mt-4 w-full p-6 rounded-2xl shadow-2xl z-50"
            style={{ 
              backgroundColor: '#171A20',
              border: '1px solid rgba(62, 106, 225, 0.3)'
            }}
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button
                onClick={() => onSubjectChange('all')}
                className="p-4 rounded-xl text-center hover:scale-105 transition-all"
                style={{ 
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}
              >
                All Subjects
              </button>
              {subjects.map((subject) => (
                <button
                  key={subject.id}
                  onClick={() => onSubjectChange(subject.name)}
                  className="p-4 rounded-xl text-center hover:scale-105 transition-all"
                  style={{ 
                    backgroundColor: `${subject.color}20`,
                    border: `1px solid ${subject.color}40`
                  }}
                >
                  {subject.name}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}