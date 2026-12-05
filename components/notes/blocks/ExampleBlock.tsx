"use client"

import React from "react"
import ReactMarkdown from "react-markdown"

interface Props {
  data: { markdown: string }
}

export function ExampleBlock({ data }: Props) {
  return (
    <div className="note-example">
      <div className="note-example-icon">📍</div>
      <div>
        <div className="note-example-label">Real World Example</div>
        <div className="note-example-text">
          <ReactMarkdown>{data.markdown}</ReactMarkdown>
        </div>
      </div>
    </div>
  )
}
