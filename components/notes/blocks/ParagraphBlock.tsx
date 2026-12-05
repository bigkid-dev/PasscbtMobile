"use client"

import React from "react"
import ReactMarkdown from "react-markdown"

interface Props {
  data: { markdown: string; hasMath?: boolean }
}

export function ParagraphBlock({ data }: Props) {
  return (
    <div className="note-paragraph">
      <ReactMarkdown
        components={{
          p: ({ children }) => <p>{children}</p>,
          strong: ({ children }) => <strong>{children}</strong>,
          em: ({ children }) => <em className="note-em">{children}</em>,
          ul: ({ children }) => <ul className="note-ul">{children}</ul>,
          ol: ({ children }) => <ol className="note-ol">{children}</ol>,
          li: ({ children }) => <li>{children}</li>,
          code: ({ children }) => <code className="note-code">{children}</code>,
        }}
      >
        {data.markdown}
      </ReactMarkdown>
    </div>
  )
}
