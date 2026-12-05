"use client"

import React from "react"
import ReactMarkdown from "react-markdown"

interface Props {
  data: {
    columns: number
    items: Array<{ iconName?: string; title: string; markdown: string }>
  }
}

export function FactGridBlock({ data }: Props) {
  return (
    <div className="note-fact-grid" style={{ gridTemplateColumns: `repeat(${Math.min(data.columns, 2)}, 1fr)` }}>
      {data.items.map((item, i) => (
        <div key={i} className="note-fact-card">
          <div className="note-fact-name">{item.title}</div>
          <div className="note-fact-desc">
            <ReactMarkdown>{item.markdown}</ReactMarkdown>
          </div>
        </div>
      ))}
    </div>
  )
}
