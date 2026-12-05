'use client'

import { FiSun, FiMoon, FiBookmark, FiVolume2, FiVolumeX } from 'react-icons/fi'
import { motion } from 'framer-motion'
import { useState, useEffect, useCallback } from 'react'

interface ReadingControlsProps {
  fontSize: number
  onFontSizeChange: (size: number) => void
  readingMode: 'day' | 'night'
  onReadingModeChange: () => void
  onBookmark: () => void
  isBookmarked: boolean
  content?: string // Optional: if you want to pass content directly
}

export default function ReadingControls({
  fontSize,
  onFontSizeChange,
  readingMode,
  onReadingModeChange,
  onBookmark,
  isBookmarked
}: ReadingControlsProps) {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [supported, setSupported] = useState(true)

  // Check if browser supports speech synthesis
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.speechSynthesis) {
      setSupported(false)
    }

    // Cleanup on unmount
    return () => {
      if (typeof window !== 'undefined') {
        window.speechSynthesis?.cancel()
      }
    }
  }, [])

  // Get all visible content from the page
  const getVisibleContent = useCallback(() => {
    if (typeof window === 'undefined') return ''

    // Find all visible sections (they have the ring-2 class when completed)
    const sections = document.querySelectorAll('[id^="section-"]')
    let fullText = ''

    sections.forEach((section) => {
      // Get section title
      const title = section.querySelector('h2')
      if (title) {
        fullText += title.textContent + '. '
      }

      // Get main content
      const content = section.querySelector('.whitespace-pre-wrap')
      if (content && content.textContent) {
        fullText += content.textContent + '. '
      }

      // Get exam tips (yellow section)
      const examTips = section.querySelector('.bg-yellow-500\\/20, .bg-yellow-500\\/10')?.closest('div')?.querySelector('p')
      if (examTips && examTips.textContent) {
        fullText += 'Exam tip: ' + examTips.textContent + '. '
      }

      // Get memory tricks (green section)
      const memoryTrick = section.querySelector('.bg-green-500\\/20, .bg-green-500\\/10')?.closest('div')?.querySelector('p')
      if (memoryTrick && memoryTrick.textContent) {
        fullText += 'Memory trick: ' + memoryTrick.textContent + '. '
      }

      // Get key terms
      const keyTerms = section.querySelectorAll('.flex.flex-wrap.gap-2 span')
      if (keyTerms.length > 0) {
        fullText += 'Key terms include: '
        keyTerms.forEach((term, index) => {
          fullText += term.textContent
          if (index < keyTerms.length - 1) fullText += ', '
        })
        fullText += '. '
      }
    })

    return fullText.trim()
  }, [])

  const handleSpeak = useCallback(() => {
    if (typeof window === 'undefined' || !supported) return

    if (isSpeaking) {
      if (isPaused) {
        window.speechSynthesis.resume()
        setIsPaused(false)
      } else {
        window.speechSynthesis.pause()
        setIsPaused(true)
      }
      return
    }

    const text = getVisibleContent()
    if (!text) return

    // Stop any ongoing speech
    window.speechSynthesis.cancel()

    // Create utterance
    const utterance = new SpeechSynthesisUtterance(text)
    
    // Configure for natural reading
    utterance.rate = 0.9 // Slightly slower for better comprehension
    utterance.pitch = 1.0
    utterance.volume = 1
    
    // Try to get a natural sounding voice
    const voices = window.speechSynthesis.getVoices()
    const preferredVoice = voices.find(voice => 
      voice.name.includes('Google') || 
      voice.name.includes('Microsoft') ||
      voice.name.includes('Samantha') ||
      voice.name.includes('Daniel')
    ) || voices.find(voice => voice.lang.includes('en'))
    
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    // Handle events
    utterance.onstart = () => {
      setIsSpeaking(true)
      setIsPaused(false)
    }
    
    utterance.onend = () => {
      setIsSpeaking(false)
      setIsPaused(false)
    }
    
    utterance.onerror = () => {
      setIsSpeaking(false)
      setIsPaused(false)
    }
    
    utterance.onpause = () => setIsPaused(true)
    utterance.onresume = () => setIsPaused(false)

    window.speechSynthesis.speak(utterance)
  }, [isSpeaking, isPaused, getVisibleContent, supported])

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.speechSynthesis.cancel()
      setIsSpeaking(false)
      setIsPaused(false)
    }
  }, [])

  // Dynamic styles based on reading mode
  const styles = {
    day: {
      container: {
        backgroundColor: 'rgba(255,255,255,0.9)',
        border: '1px solid rgba(0,0,0,0.1)',
        color: '#1F2937'
      },
      button: {
        hover: 'hover:bg-gray-200',
        text: 'text-gray-700'
      },
      divider: 'bg-gray-300',
      active: 'bg-gray-200'
    },
    night: {
      container: {
        backgroundColor: 'rgba(17,24,39,0.9)',
        border: '1px solid rgba(255,255,255,0.1)',
        color: '#F9FAFB'
      },
      button: {
        hover: 'hover:bg-gray-800',
        text: 'text-gray-200'
      },
      divider: 'bg-gray-700',
      active: 'bg-gray-800'
    }
  }

  const currentStyle = readingMode === 'day' ? styles.day : styles.night

  if (!supported) {
    return (
      <motion.div 
        className="flex items-center space-x-2 px-4 py-3 rounded-xl backdrop-blur-sm"
        style={{ 
          backgroundColor: currentStyle.container.backgroundColor,
          border: currentStyle.container.border,
          color: currentStyle.container.color
        }}
      >
        <span className="text-sm opacity-70">🔇 Voice not supported</span>
      </motion.div>
    )
  }

  return (
    <motion.div 
      className="flex items-center space-x-2 px-4 py-3 rounded-xl backdrop-blur-sm"
      style={{ 
        backgroundColor: currentStyle.container.backgroundColor,
        border: currentStyle.container.border,
        color: currentStyle.container.color
      }}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
    >
      {/* Text Size */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => onFontSizeChange(Math.max(12, fontSize - 1))}
          className={`px-3 py-1 rounded-lg ${currentStyle.button.hover} transition-colors font-medium`}
          style={{ color: currentStyle.container.color }}
        >
          A-
        </button>
        <span className="text-sm w-8 text-center font-medium" style={{ color: currentStyle.container.color }}>
          {fontSize}
        </span>
        <button
          onClick={() => onFontSizeChange(Math.min(24, fontSize + 1))}
          className={`px-3 py-1 rounded-lg ${currentStyle.button.hover} transition-colors font-medium`}
          style={{ color: currentStyle.container.color }}
        >
          A+
        </button>
      </div>

      {/* Divider */}
      <div className={`w-px h-6 ${currentStyle.divider} mx-2`} />

      {/* Theme Toggle */}
      {/* <button
        onClick={onReadingModeChange}
        className={`p-2 rounded-lg ${currentStyle.button.hover} transition-colors`}
        style={{ color: currentStyle.container.color }}
      >
        {readingMode === 'day' ? <FiMoon /> : <FiSun />}
      </button> */}

      {/* Bookmark */}
      <button
        onClick={onBookmark}
        className={`p-2 rounded-lg ${currentStyle.button.hover} transition-colors`}
        style={{ color: isBookmarked ? '#FFD700' : currentStyle.container.color }}
      >
        <FiBookmark />
      </button>

      {/* Audio Controls */}
      <div className="flex items-center space-x-1">
        <button
          onClick={handleSpeak}
          className={`p-2 rounded-lg ${currentStyle.button.hover} transition-colors relative`}
          style={{ 
            color: isSpeaking ? '#3E6AE1' : currentStyle.container.color,
            backgroundColor: isSpeaking ? (readingMode === 'day' ? 'rgba(62, 106, 225, 0.1)' : 'rgba(62, 106, 225, 0.2)') : 'transparent'
          }}
          title={isSpeaking ? (isPaused ? 'Resume' : 'Pause') : 'Read aloud'}
        >
          {isSpeaking ? (
            isPaused ? <FiVolumeX /> : <FiVolume2 className="animate-pulse" />
          ) : (
            <FiVolume2 />
          )}
        </button>
        
        {isSpeaking && (
          <button
            onClick={stopSpeaking}
            className={`p-2 rounded-lg ${currentStyle.button.hover} transition-colors text-xs`}
            title="Stop"
          >
            ⏹️
          </button>
        )}
      </div>
    </motion.div>
  )
}