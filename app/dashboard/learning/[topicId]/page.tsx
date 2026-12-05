"use client"

import { useState, useEffect, useMemo } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft, Bookmark, BookmarkCheck,
  ChevronRight, Menu, X, AlignLeft,
  Zap, Clock, ChevronLeft,
} from "lucide-react"
import { BlockRenderer } from "@/components/notes/BlockRenderer"
import type { ContentBlock, Board } from "@/lib/noteSchema"

interface Topic {
  id: string
  title: string
  status: string
  syllabusPosition: number
}

interface NoteData {
  topicId: string
  subject: string
  subjectCode: string
  title: string
  examBoards: Board[]
  frequency: string
  estimatedReadMinutes: number
  content: ContentBlock[]
}

// ── Board config ──────────────────────────────────────────────────────────────

const BOARD_COLORS: Record<string, string> = {
  JAMB: "#2563EB",
  WAEC: "#059669",
  NECO: "#D97706",
  GCE: "#7C3AED",
  POST_UTME: "#DC2626",
}

// ── Outline extraction ────────────────────────────────────────────────────────

function extractOutline(blocks: ContentBlock[]) {
  return blocks
    .filter(b => b.type === "section_heading")
    .map((b, i) => ({ id: `heading-${i}`, text: (b as any).data.text }))
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function TopicPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()

  const topicId = params.topicId as string
  const subjectCode = searchParams.get("subject") ?? ""

  const [note, setNote] = useState<NoteData | null>(null)
  const [topics, setTopics] = useState<Topic[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [bookmarked, setBookmarked] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [outlineOpen, setOutlineOpen] = useState(false)
  const [activeBoard, setActiveBoard] = useState<Board | "ALL">("ALL")

  // Fetch note
  useEffect(() => {
    if (!topicId) return
    setLoading(true)
    fetch(`/api/notes?topicId=${topicId}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error)
        else setNote(data)
      })
      .catch(() => setError("Failed to load note"))
      .finally(() => setLoading(false))
  }, [topicId])

  // Fetch topics for sidebar
  useEffect(() => {
    if (!subjectCode) return
    fetch(`/api/mobile/topics?subjectId=${subjectCode}`, { credentials: "include" })
      .then(r => r.json())
      .then(data => setTopics(data.topics ?? []))
      .catch(() => {})
  }, [subjectCode])

  const currentIndex = topics.findIndex(t => t.id === topicId)
  const prevTopic = currentIndex > 0 ? topics[currentIndex - 1] : null
  const nextTopic = currentIndex < topics.length - 1 ? topics[currentIndex + 1] : null

  const outline = useMemo(() =>
    note ? extractOutline(note.content) : [], [note])

  const filteredBlocks = useMemo(() => {
    if (!note) return []
    if (activeBoard === "ALL") return note.content
    return note.content.filter(block => {
      if (block.type === "exam_tip") return block.data.board === activeBoard
      return true
    })
  }, [note, activeBoard])

  const navigateTo = (topicId: string) => {
    router.push(`/dashboard/learning/${topicId}?subject=${subjectCode}`)
  }

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="note-loading">
        <div className="note-loading-spinner" />
        <p>Loading notes…</p>
      </div>
    )
  }

  if (error || !note) {
    return (
      <div className="note-error">
        <p>{error || "Note not found"}</p>
        <Link href="/dashboard/learning">← Back to subjects</Link>
      </div>
    )
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Overlay for mobile drawer */}
      {(drawerOpen || outlineOpen) && (
        <div
          className="note-overlay"
          onClick={() => { setDrawerOpen(false); setOutlineOpen(false) }}
        />
      )}

      {/* Mobile topic drawer */}
      <div className={`note-drawer ${drawerOpen ? "open" : ""}`}>
        <div className="note-drawer-head">
          <span className="note-drawer-title">{note.subject} — Topics</span>
          <button onClick={() => setDrawerOpen(false)} className="note-drawer-close">
            <X size={16} />
          </button>
        </div>
        <div className="note-drawer-body">
          {topics.map((t, i) => (
            <div
              key={t.id}
              className={`note-topic-item ${t.id === topicId ? "active" : ""} ${t.status === "done" ? "done" : ""}`}
              onClick={() => { navigateTo(t.id); setDrawerOpen(false) }}
            >
              <span className="note-topic-num">
                {t.status === "done" ? "✓" : i + 1}
              </span>
              <span className="note-topic-text">{t.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main layout */}
      <div className="note-shell">

        {/* Left — topic list (desktop) */}
        {topics.length > 0 && (
          <aside className="note-left">
            <div className="note-left-top">
              <div className="note-left-subject">{note.subject}</div>
              <div className="note-left-meta">
                {currentIndex + 1} of {topics.length} topics
              </div>
              <div className="note-prog-wrap">
                <div className="note-prog-track">
                  <div
                    className="note-prog-fill"
                    style={{ width: `${((currentIndex + 1) / topics.length) * 100}%` }}
                  />
                </div>
                <span className="note-prog-label">
                  {Math.round(((currentIndex + 1) / topics.length) * 100)}%
                </span>
              </div>
            </div>
            <div className="note-topic-list">
              {topics.map((t, i) => (
                <div
                  key={t.id}
                  className={`note-topic-item ${t.id === topicId ? "active" : ""} ${t.status === "done" ? "done" : ""}`}
                  onClick={() => navigateTo(t.id)}
                >
                  <span className="note-topic-num">
                    {t.status === "done" ? "✓" : i + 1}
                  </span>
                  <span className="note-topic-text">{t.title}</span>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* Main reading column */}
        <main className="note-main">
          {/* Topbar */}
          <div className="note-topbar">
            <div className="note-topbar-left">
              {topics.length > 0 && (
                <button
                  className="note-menu-btn"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open topics"
                >
                  <Menu size={18} />
                </button>
              )}
              <Link href="/dashboard/learning" className="note-back-btn">
                <ArrowLeft size={14} />
                <span>{note.subject}</span>
              </Link>
              {topics.length > 0 && (
                <>
                  <span className="note-topbar-sep" />
                  <span className="note-topbar-counter">
                    {currentIndex + 1} / {topics.length}
                  </span>
                </>
              )}
            </div>
            <div className="note-topbar-actions">
              <button
                className={`note-tb-btn ${bookmarked ? "on" : ""}`}
                onClick={() => setBookmarked(b => !b)}
                aria-label="Bookmark"
              >
                {bookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
              </button>
              <button
                className="note-tb-btn note-outline-btn"
                onClick={() => setOutlineOpen(o => !o)}
                aria-label="Outline"
              >
                <AlignLeft size={15} />
              </button>
            </div>
          </div>

          {/* Mobile progress strip */}
          <div className="note-mobile-progress">
            <span className="note-mp-label">
              {currentIndex + 1}/{topics.length}
            </span>
            <div className="note-mp-track">
              <div
                className="note-mp-fill"
                style={{ width: `${((currentIndex + 1) / topics.length) * 100}%` }}
              />
            </div>
            <span className="note-mp-pct">
              {Math.round(((currentIndex + 1) / topics.length) * 100)}%
            </span>
          </div>

          {/* Reader */}
          <div className="note-reader">

            {/* Board filter chips */}
            {note.examBoards.length > 0 && (
              <div className="note-board-filter">
                <button
                  className={`note-board-chip ${activeBoard === "ALL" ? "active" : ""}`}
                  onClick={() => setActiveBoard("ALL")}
                >
                  All boards
                </button>
                {note.examBoards.map(board => (
                  <button
                    key={board}
                    className={`note-board-chip ${activeBoard === board ? "active" : ""}`}
                    style={activeBoard === board ? { background: BOARD_COLORS[board], borderColor: BOARD_COLORS[board], color: "#fff" } : {}}
                    onClick={() => setActiveBoard(board)}
                  >
                    {board}
                  </button>
                ))}
              </div>
            )}

            {/* Meta chips */}
            <div className="note-meta-row">
              {note.examBoards.map(board => (
                <span
                  key={board}
                  className="note-meta-chip"
                  style={{ background: `${BOARD_COLORS[board]}15`, color: BOARD_COLORS[board] }}
                >
                  {board}
                </span>
              ))}
              {note.frequency === "high" && (
                <span className="note-meta-chip note-chip-freq">
                  <Zap size={10} /> High frequency
                </span>
              )}
              <span className="note-meta-chip note-chip-time">
                <Clock size={10} /> {note.estimatedReadMinutes} min
              </span>
            </div>

            {/* Title */}
            <h1 className="note-title">{note.title}</h1>

            {/* Content blocks */}
            <div className="note-content">
              {filteredBlocks.map((block, i) => (
                <BlockRenderer key={i} block={block} index={i} />
              ))}
            </div>

            {/* Quiz CTA */}
            <div className="note-quiz-cta">
              <div>
                <div className="note-quiz-title">Test your understanding</div>
                <div className="note-quiz-sub">
                  Past {activeBoard === "ALL" ? note.examBoards[0] : activeBoard} questions on {note.title}
                </div>
              </div>
              <button
                className="note-quiz-btn"
                onClick={() =>
                  router.push(
                    `/dashboard/tests?topicId=${topicId}&board=${activeBoard === "ALL" ? note.examBoards[0] : activeBoard}`
                  )
                }
              >
                Start Quiz
              </button>
            </div>

            {/* Prev / Next */}
            <div className="note-nav-btns">
              {prevTopic ? (
                <button className="note-nav-btn" onClick={() => navigateTo(prevTopic.id)}>
                  <ChevronLeft size={15} /> Previous
                </button>
              ) : <span />}
              {nextTopic && (
                <button className="note-nav-btn next" onClick={() => navigateTo(nextTopic.id)}>
                  Next topic <ChevronRight size={15} />
                </button>
              )}
            </div>

          </div>
        </main>

        {/* Right — outline (desktop + mobile slide-in) */}
        <aside className={`note-right ${outlineOpen ? "mobile-open" : ""}`}>
          <div className="note-right-top">On this page</div>
          <div className="note-outline-list">
            {outline.map((item, i) => (
              <div key={i} className="note-ol-item">
                <span className="note-ol-dot" />
                <span className="note-ol-label">{item.text}</span>
              </div>
            ))}
          </div>

          {note.examBoards.length > 0 && (
            <div className="note-right-section">
              <div className="note-right-section-label">Boards</div>
              {note.examBoards.map(board => (
                <div
                  key={board}
                  className="note-board-item"
                  onClick={() => setActiveBoard(b => b === board ? "ALL" : board)}
                >
                  <span
                    className="note-board-dot"
                    style={{ background: BOARD_COLORS[board] }}
                  />
                  <span className="note-board-label">{board}</span>
                </div>
              ))}
            </div>
          )}
        </aside>

      </div>

      {/* Mobile tab bar */}
      <div className="note-tabbar">
        <button className="note-tab-item" onClick={() => setDrawerOpen(true)}>
          <Menu size={20} />
          <span>Topics</span>
        </button>
        <button className="note-tab-item active">
          <Bookmark size={20} />
          <span>Reading</span>
        </button>
        <button className="note-tab-item" onClick={() => setOutlineOpen(o => !o)}>
          <AlignLeft size={20} />
          <span>Outline</span>
        </button>
        <button
          className="note-tab-item"
          onClick={() => router.push(`/dashboard/tests?topicId=${topicId}`)}
        >
          <Zap size={20} />
          <span>Quiz</span>
        </button>
      </div>
    </>
  )
}
