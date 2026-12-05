'use client'

import { useState } from 'react'
import DashboardHeader from '@/components/dashboard/DashboardHeader'
import { FiClock, FiBarChart, FiPlay } from 'react-icons/fi'

const testData = [
  { id: 1, title: 'Physics Mock Test', subject: 'Science', duration: '45min', questions: 30, completed: true, score: 85 },
  { id: 2, title: 'Chemistry Advanced', subject: 'Science', duration: '60min', questions: 40, completed: false, score: null },
  { id: 3, title: 'Mathematics Final', subject: 'Science', duration: '90min', questions: 50, completed: true, score: 92 },
  { id: 4, title: 'Biology Basics', subject: 'Science', duration: '30min', questions: 25, completed: false, score: null },
]

export default function TestsPage() {
  const [activeTab, setActiveTab] = useState('all')

  return (
    <div className="p-6 space-y-6">
      <DashboardHeader 
        title="Tests & Assessments" 
        subtitle="Take tests and track your progress"
        actionButton={
          <button className="px-6 py-3 rounded-lg font-semibold text-white"
            style={{ backgroundColor: '#3E6AE1' }}>
            <FiPlay className="inline mr-2" />
            Start New Test
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex space-x-2 p-1 rounded-xl bg-opacity-10"
        style={{ backgroundColor: 'rgba(62, 106, 225, 0.1)' }}>
        {['all', 'pending', 'completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === tab 
                ? 'text-white' 
                : 'text-opacity-70 hover:text-opacity-100'
            }`}
            style={{ 
              backgroundColor: activeTab === tab ? '#3E6AE1' : 'transparent'
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Test Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {testData.map((test) => (
          <div 
            key={test.id}
            className="rounded-2xl p-6 border border-opacity-20 hover:shadow-xl transition-all duration-300"
            style={{ 
              borderColor: test.completed ? '#10B981' : '#3E6AE1',
              backgroundColor: 'rgba(255,255,255,0.05)'
            }}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold mb-2">{test.title}</h3>
                <span className="px-3 py-1 rounded-full text-sm"
                  style={{ 
                    backgroundColor: test.subject === 'Science' 
                      ? 'rgba(62, 106, 225, 0.2)' 
                      : 'rgba(255, 77, 77, 0.2)',
                    color: test.subject === 'Science' ? '#3E6AE1' : '#FF4D4D'
                  }}
                >
                  {test.subject}
                </span>
              </div>
              {test.completed && (
                <div className="text-right">
                  <div className="text-2xl font-bold" style={{ color: '#10B981' }}>
                    {test.score}%
                  </div>
                  <div className="text-sm opacity-70">Score</div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between mt-6">
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <FiClock className="mr-2 opacity-70" />
                  <span>{test.duration}</span>
                </div>
                <div className="flex items-center">
                  <FiBarChart className="mr-2 opacity-70" />
                  <span>{test.questions} Qs</span>
                </div>
              </div>

              <button className={`px-6 py-2 rounded-lg font-medium ${
                test.completed 
                  ? 'bg-green-500 bg-opacity-20 text-green-400' 
                  : 'text-white'
              }`}
                style={!test.completed ? { backgroundColor: '#3E6AE1' } : {}}
              >
                {test.completed ? 'Review' : 'Start Test'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}