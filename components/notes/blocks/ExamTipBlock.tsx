"use client"

import React from "react"
import ReactMarkdown from "react-markdown"
import type { Board } from "@/lib/noteSchema"

interface Props {
  data: { board: Board; markdown: string }
}

const BOARD_CONFIG: Record<Board, { label: string; className: string }> = {
  JAMB:      { label: "JAMB Exam Tip",     className: "note-tip-jamb" },
  WAEC:      { label: "WAEC Exam Tip",     className: "note-tip-waec" },
  NECO:      { label: "NECO Exam Tip",     className: "note-tip-neco" },
  GCE:       { label: "GCE Exam Tip",      className: "note-tip-gce" },
  POST_UTME: { label: "Post-UTME Tip",     className: "note-tip-utme" },
}

export function ExamTipBlock({ data }: Props) {
  const config = BOARD_CONFIG[data.board] ?? BOARD_CONFIG.JAMB
  return (
    <div className={`note-exam-tip ${config.className}`}>
      <div className="note-tip-board">{config.label}</div>
      <div className="note-tip-text">
        <ReactMarkdown>{data.markdown}</ReactMarkdown>
      </div>
    </div>
  )
}
