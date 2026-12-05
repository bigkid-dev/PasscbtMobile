"use client"

import React from "react"
import ReactMarkdown from "react-markdown"

interface Props {
  data: { items: string[] }
}

export function SummaryBlock({ data }: Props) {
  if (!data.items.length) return null
  return (
    <div className="note-summary">
      <div className="note-summary-label">Summary</div>
      <ul className="note-summary-list">
        {data.items.map((item, i) => (
          <li key={i} className="note-summary-item">
            <span className="note-summary-bullet" />
            <div className="note-summary-text">
              <ReactMarkdown>{item}</ReactMarkdown>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
