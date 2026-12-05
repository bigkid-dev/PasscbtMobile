'use client'

import { motion } from 'framer-motion'
import { FiBook, FiClock, FiBarChart } from 'react-icons/fi'
import { useRouter } from 'next/navigation'

interface SyllabusGridProps {
  searchQuery: string
  selectedSubject: string
}

export default function SyllabusGrid({ searchQuery, selectedSubject }: SyllabusGridProps) {
  const router = useRouter()
  
  const topics = [
    {
      id: '1',
      title: 'Quantum Mechanics Basics',
      subject: 'Physics',
      description: 'Introduction to quantum principles and wave-particle duality',
      duration: '15 min',
      difficulty: 'Intermediate',
      icon: '⚛️',
      color: '#3E6AE1',
      chapters: 4
    },
    {
      id: '2',
      title: 'Organic Compounds',
      subject: 'Chemistry',
      description: 'Study of carbon-based compounds and their reactions',
      duration: '12 min',
      difficulty: 'Beginner',
      icon: '🧪',
      color: '#10B981',
      chapters: 3
    },
    {
      id: '3',
      title: 'Calculus Fundamentals',
      subject: 'Mathematics',
      description: 'Limits, derivatives, and basic integration techniques',
      duration: '20 min',
      difficulty: 'Advanced',
      icon: '📐',
      color: '#FF4D4D',
      chapters: 5
    },
    {
      id: '4',
      title: 'Cell Biology',
      subject: 'Biology',
      description: 'Structure and function of cellular components',
      duration: '10 min',
      difficulty: 'Beginner',
      icon: '🧬',
      color: '#8B5CF6',
      chapters: 3
    },
    {
      id: '5',
      title: 'Thermodynamics',
      subject: 'Physics',
      description: 'Laws of energy transfer and entropy',
      duration: '18 min',
      difficulty: 'Intermediate',
      icon: '🔥',
      color: '#3E6AE1',
      chapters: 4
    },
    {
      id: '6',
      title: 'Chemical Bonds',
      subject: 'Chemistry',
      description: 'Ionic, covalent, and metallic bonding principles',
      duration: '14 min',
      difficulty: 'Beginner',
      icon: '🔗',
      color: '#10B981',
      chapters: 3
    },
  ]

  const filteredTopics = topics.filter(topic => {
    const matchesSearch = topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         topic.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesSubject = selectedSubject === 'all' || topic.subject === selectedSubject
    return matchesSearch && matchesSubject
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Full Syllabus</h2>
        <span className="text-sm opacity-70">
          {filteredTopics.length} topics found
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTopics.map((topic, index) => (
          <motion.div
            key={topic.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ 
              y: -8,
              transition: { duration: 0.2 }
            }}
            onClick={() => router.push(`/dashboard/learning/${topic.id}`)}
            className="rounded-2xl p-5 cursor-pointer group relative overflow-hidden"
            style={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              border: `1px solid ${topic.color}40`,
              boxShadow: `0 4px 20px ${topic.color}20`
            }}
          >
            {/* Background Glow Effect */}
            <div 
              className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300"
              style={{ backgroundColor: topic.color }}
            />

            {/* Subject Badge */}
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 rounded-full text-xs font-medium"
                style={{ 
                  backgroundColor: `${topic.color}20`,
                  color: topic.color
                }}
              >
                {topic.subject}
              </span>
              <span className="text-2xl">{topic.icon}</span>
            </div>

            {/* Content */}
            <h3 className="text-lg font-semibold mb-2 group-hover:text-white transition-colors">
              {topic.title}
            </h3>
            
            <p className="text-sm opacity-80 mb-4">
              {topic.description}
            </p>

            {/* Meta Info */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <FiClock className="mr-1" size={14} />
                  <span>{topic.duration}</span>
                </div>
                <div className="flex items-center">
                  <FiBook className="mr-1" size={14} />
                  <span>{topic.chapters} chapters</span>
                </div>
              </div>
              
              <div className="flex items-center">
                <FiBarChart className="mr-1" size={14} />
                <span>{topic.difficulty}</span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="h-1 rounded-full bg-white bg-opacity-10 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.random() * 30 + 20}%` }}
                  transition={{ duration: 1, delay: index * 0.1 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: topic.color }}
                />
              </div>
              <div className="text-xs opacity-70 mt-1 text-right">
                {Math.floor(Math.random() * 30 + 20)}% complete
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredTopics.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="text-xl font-semibold mb-2">No topics found</h3>
          <p className="opacity-70">
            Try adjusting your search or filter to find what you're looking for.
          </p>
        </motion.div>
      )}
    </div>
  )
}