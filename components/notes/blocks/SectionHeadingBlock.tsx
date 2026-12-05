"use client"

import React from "react"

interface Props {
  data: { text: string }
}

export function SectionHeadingBlock({ data }: Props) {
  // Strip leading #s if they came through
  const text = data.text.replace(/^#+\s*/, "")
  return (
    <div className="note-section-heading">
      <div className="note-sh-line" />
      <span className="note-sh-text">{text}</span>
      <div className="note-sh-line" />
    </div>
  )
}
