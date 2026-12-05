"use client"

import React from "react"
import DOMPurify from "isomorphic-dompurify"

interface Props {
  data: {
    title: string
    html?: string
    description?: string
    caption?: string
  }
}

export function DiagramBlock({ data }: Props) {
  const clean = data.html
    ? DOMPurify.sanitize(data.html, { ADD_TAGS: ["svg", "use", "defs", "marker"], ADD_ATTR: ["viewBox", "xmlns", "d", "fill", "stroke", "stroke-width", "marker-end", "refX", "refY", "orient", "markerWidth", "markerHeight", "x1", "y1", "x2", "y2", "cx", "cy", "r", "transform", "text-anchor", "font-family", "font-size", "font-weight", "stroke-dasharray", "stroke-linecap", "stroke-linejoin"] })
    : ""

  return (
    <div className="note-diagram">
      <div className="note-diagram-header">
        <span className="note-diagram-tag">Diagram</span>
        <span className="note-diagram-name">{data.title}</span>
      </div>
      <div className="note-diagram-body">
        {clean ? (
          <div
            className="note-diagram-html"
            dangerouslySetInnerHTML={{ __html: clean }}
          />
        ) : data.description ? (
          <div className="note-diagram-placeholder">
            <div className="note-diagram-placeholder-icon">📊</div>
            <p>{data.description}</p>
          </div>
        ) : null}
      </div>
      {data.caption && (
        <div className="note-diagram-caption">{data.caption}</div>
      )}
    </div>
  )
}
