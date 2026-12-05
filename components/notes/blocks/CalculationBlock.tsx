"use client"

import React, { useState, useEffect, useRef } from "react"

interface Props {
  data: {
    question: string
    solution: string
    answer: string
    year?: string | null
    hasMath?: boolean
  }
}

export function CalculationBlock({ data }: Props) {
  const [showSolution, setShowSolution] = useState(false)
  const solutionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (showSolution && data.hasMath && solutionRef.current) {
      if (window.MathJax?.typesetPromise) {
        window.MathJax.typesetPromise([solutionRef.current]).catch(() => {})
      }
    }
  }, [showSolution, data.hasMath])

  return (
    <div className="note-calculation">
      <div className="note-calc-header">
        <span className="note-calc-label">Practice Question</span>
        {data.year && <span className="note-calc-year">{data.year}</span>}
      </div>
      <p className="note-calc-question">{data.question}</p>
      {!showSolution ? (
        <button
          className="note-calc-reveal"
          onClick={() => setShowSolution(true)}
        >
          Show solution
        </button>
      ) : (
        <div ref={solutionRef} className="note-calc-solution">
          <div className="note-calc-solution-label">Solution</div>
          <div
            className="note-calc-solution-body"
            dangerouslySetInnerHTML={{ __html: data.solution }}
          />
          <div className="note-calc-answer">
            Answer: <strong>{data.answer}</strong>
          </div>
        </div>
      )}
    </div>
  )
}
