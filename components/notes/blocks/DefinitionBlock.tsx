"use client"

import React from "react"
import ReactMarkdown from "react-markdown"

interface Props {
  data: { term: string; markdown: string }
}

export function DefinitionBlock({ data }: Props) {
  return (
    <div className="note-callout note-callout-purple">
      <div className="note-callout-accent" />
      <div className="note-callout-body">
        <div className="note-callout-label">Definition</div>
        <div className="note-callout-term">{data.term}</div>
        <div className="note-callout-text">
          <ReactMarkdown>{data.markdown}</ReactMarkdown>
        </div>
      </div>
    </div>
  )
}
