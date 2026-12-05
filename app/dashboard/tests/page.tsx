"use client";

import { useState, useEffect } from "react";
import {
  Play, Clock, Zap, Brain, Target, ChevronDown,
  CheckCircle, BookOpen, RotateCcw, Settings2,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import useStore from "@/store/useStore";
import { fetchSubjectQuestions, getUserId } from "./testLayout";
import { syllabusList } from "@/lib/data";
import { selectRandomQuestions } from "@/lib/algorithm/questionSelector";
import { Loader } from "@/components/Loader";
import { SectionLoader } from "@/components/dashboard/Preloader";
import { TestExamCard } from "@/components/dashboard/TestExamCard";

type BoardType = "JAMB" | "WAEC" | "NECO" | "GCE" | "POST_UTME";
type ModeType = "standard" | "speed" | "knowledge" | "prediction";

const BOARDS: { value: BoardType; label: string; color: string }[] = [
  { value: "JAMB",      label: "JAMB",      color: "#3B82F6" },
  { value: "WAEC",      label: "WAEC",      color: "#10B981" },
  { value: "NECO",      label: "NECO",      color: "#F59E0B" },
  { value: "GCE",       label: "GCE",       color: "#8B5CF6" },
  { value: "POST_UTME", label: "Post-UTME", color: "#F43F5E" },
];

const MODES: { value: ModeType; label: string; sub: string; icon: any; examType: string }[] = [
  { value: "standard",   label: "Full Practice",   sub: "40 questions · timed",        icon: Target, examType: "STANDARD" },
  { value: "knowledge",  label: "Topic Quiz",       sub: "By syllabus topic",            icon: Brain,  examType: "KNOWLEDGE" },
  { value: "speed",      label: "Speed Round",      sub: "10 sec per question",          icon: Zap,    examType: "SPEED" },
  { value: "prediction", label: "AI Predicted",     sub: "2026 likely questions",        icon: BookOpen, examType: "AI_PREDICTED" },
];

const questionCache = new Map<string, { questions: any[]; timestamp: number }>();

export default function PracticePage() {
  const userId = useStore((s: any) => s.userId);

  const [board, setBoard] = useState<BoardType>("JAMB");
  const [mode, setMode] = useState<ModeType>("standard");
  const [speedTime, setSpeedTime] = useState(20);
  const [showPrefs, setShowPrefs] = useState(false);
  const [activeTab, setActiveTab] = useState<"start" | "history">("start");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("");

  const boardColor = BOARDS.find((b) => b.value === board)?.color ?? "#3B82F6";
  const modeConfig = MODES.find((m) => m.value === mode)!;

  const { data: subjects = [], isLoading: subjLoading } = useQuery({
    queryKey: ["user-subjects-practice", userId],
    queryFn: async () => {
      const uid = await getUserId();
      const res = await fetch(`/api/users/info/${uid}`);
      return res.ok ? res.json() : [];
    },
    enabled: !!userId,
  });

  const { data: history = [], isLoading: histLoading } = useQuery({
    queryKey: ["exam-history", userId, modeConfig.examType],
    queryFn: async () => {
      const uid = await getUserId();
      const res = await fetch(`/api/exams/user/${uid}?testType=${modeConfig.examType}`);
      return res.ok ? res.json() : [];
    },
    enabled: !!userId && activeTab === "history",
  });

  async function getCached(code: string, b: BoardType) {
    const key = `${code}_${b}`;
    const cached = questionCache.get(key);
    if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) return cached.questions;
    const qs = await fetchSubjectQuestions(code, b);
    questionCache.set(key, { questions: qs, timestamp: Date.now() });
    return qs;
  }

  function filterByMode(questions: any[], code: string, type: ModeType) {
    const syllabus = syllabusList[code] || [];
    let filtered = questions;
    if (type === "speed") filtered = questions.filter((q: any) => q.difficulty === "Easy");
    if (type === "prediction") filtered = questions.filter((q: any) => q.year && new Date(q.year).getFullYear() >= 2025);
    const count = code === "ENG" ? 60 : type === "speed" ? 20 : 40;
    return selectRandomQuestions(filtered.length > 0 ? filtered : questions, { count: Math.min(count, filtered.length || questions.length), syllabus, subject: code });
  }

  async function handleStartSubject(subjectCode: string) {
    setLoading(true);
    setProgress(0);
    setProgressMsg("Fetching questions…");
    try {
      const qs = await getCached(subjectCode, board);
      if (!qs.length) { alert(`No ${board} questions for this subject yet.`); return; }
      setProgress(50);
      setProgressMsg("Creating exam…");
      const selected = filterByMode(qs, subjectCode, mode);
      const res = await fetch("/api/exams/create", {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: subjectCode, count: selected.length, questions: selected, userId, testType: modeConfig.examType, board }),
      });
      const data = await res.json();
      setProgress(90);
      if (data.success) {
        setProgress(100);
        const url = mode === "speed"
          ? `/take-exam/${data.examId}/speed?sub=${subjectCode}&time=${speedTime}&board=${board}`
          : `/take-exam/${data.examId}?sub=${subjectCode}&time=40&board=${board}`;
        setTimeout(() => { window.location.href = url; }, 300);
      } else {
        alert(data.error || "Failed to start exam");
      }
    } catch (e) {
      alert("Something went wrong. Try again.");
    } finally {
      setLoading(false);
      setProgress(0);
    }
  }

  async function handleStartAll() {
    setLoading(true);
    setProgress(5);
    setProgressMsg("Initialising…");
    try {
      const all = await Promise.all((subjects as any[]).map((s: any) => getCached(s.code, board)));
      setProgress(30);
      const examIds: any[] = [];
      for (let i = 0; i < (subjects as any[]).length; i++) {
        const subject = (subjects as any[])[i];
        const qs = all[i];
        if (!qs.length) continue;
        const selected = filterByMode(qs, subject.code, mode);
        const res = await fetch("/api/exams/create", {
          method: "POST", credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject: subject.code, count: selected.length, questions: selected, userId, testType: modeConfig.examType, board }),
        });
        const data = await res.json();
        if (data.success) examIds.push({ code: subject.code, id: data.examId });
        setProgress(30 + ((i + 1) / (subjects as any[]).length) * 55);
        setProgressMsg(`Created ${subject.code} (${i + 1}/${(subjects as any[]).length})`);
      }
      if (examIds.length) {
        setProgress(90);
        const res = await fetch("/api/exams/all", {
          method: "POST", credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, examsId: examIds }),
        });
        const data = await res.json();
        if (res.ok) { setProgress(100); setTimeout(() => { window.location.href = `/take-exam/${data.examId}/all`; }, 300); }
      }
    } catch (e) {
      alert("Failed to start. Try again.");
    } finally {
      setLoading(false);
      setProgress(0);
    }
  }

  return (
    <div style={{ maxWidth: 900, display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Loading overlay */}
      {loading && (
        <div className="modal-backdrop">
          <div className="modal" style={{ maxWidth: 360, textAlign: "center" }}>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Starting your exam</div>
              <div style={{ fontSize: 13, color: "var(--t3)" }}>{progressMsg}</div>
            </div>
            <div className="progress-track" style={{ marginBottom: 16, height: 6 }}>
              <div className="progress-fill" style={{ width: `${progress}%`, background: boardColor }} />
            </div>
            <Loader />
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Practice</h1>
        <p style={{ color: "var(--t2)", fontSize: 13 }}>Choose a board and mode, then pick a subject.</p>
      </div>

      {/* Board selector */}
      <div className="card" style={{ padding: 18 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--t3)", marginBottom: 12 }}>
          Exam Board
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {BOARDS.map((b) => (
            <button
              key={b.value}
              onClick={() => { setBoard(b.value); questionCache.clear(); }}
              style={{
                padding: "7px 16px", borderRadius: "var(--r-md)", fontSize: 13, fontWeight: 600,
                cursor: "pointer", transition: "all 0.15s",
                background: board === b.value ? b.color : "var(--elevated)",
                color: board === b.value ? "#fff" : "var(--t2)",
                border: `1.5px solid ${board === b.value ? b.color : "var(--border)"}`,
              }}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mode selector */}
      <div className="card" style={{ padding: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase", color: "var(--t3)" }}>
            Mode
          </div>
          {mode === "speed" && (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ fontSize: 12, color: "var(--t3)" }}>Time per question:</span>
              <select
                value={speedTime}
                onChange={(e) => setSpeedTime(Number(e.target.value))}
                style={{ padding: "4px 10px", borderRadius: "var(--r-sm)", background: "var(--elevated)", border: "1px solid var(--border)", color: "var(--t1)", fontSize: 12 }}
              >
                {[10, 15, 20, 30, 45, 60].map((s) => (
                  <option key={s} value={s}>{s}s</option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
          {MODES.map((m) => (
            <button
              key={m.value}
              onClick={() => setMode(m.value)}
              style={{
                padding: "12px 10px", borderRadius: "var(--r-md)", cursor: "pointer",
                textAlign: "left", transition: "all 0.15s",
                background: mode === m.value ? `${boardColor}14` : "var(--elevated)",
                border: `1.5px solid ${mode === m.value ? boardColor : "var(--border)"}`,
              }}
            >
              <m.icon size={16} color={mode === m.value ? boardColor : "var(--t3)"} style={{ marginBottom: 8 }} />
              <div style={{ fontSize: 12, fontWeight: 600, color: mode === m.value ? "var(--t1)" : "var(--t2)" }}>{m.label}</div>
              <div style={{ fontSize: 11, color: "var(--t3)", marginTop: 2 }}>{m.sub}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, borderBottom: "1px solid var(--border)", paddingBottom: 0 }}>
        {(["start", "history"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "8px 18px", fontSize: 13, fontWeight: 500, cursor: "pointer",
              background: "none", border: "none", borderBottom: `2px solid ${activeTab === tab ? boardColor : "transparent"}`,
              color: activeTab === tab ? "var(--t1)" : "var(--t2)", transition: "all 0.15s",
            }}
          >
            {tab === "start" ? "Subjects" : "History"}
          </button>
        ))}
      </div>

      {activeTab === "start" ? (
        <>
          {/* Start full test */}
          {mode !== "prediction" && (subjects as any[]).length > 0 && (
            <button
              onClick={handleStartAll}
              disabled={loading}
              style={{
                width: "100%", padding: "14px 20px", borderRadius: "var(--r-lg)",
                background: `${boardColor}14`, border: `1.5px solid ${boardColor}`,
                color: boardColor, fontSize: 14, fontWeight: 600, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 10, justifyContent: "center",
                transition: "opacity 0.15s",
              }}
            >
              <Play size={16} />
              Start Full {BOARDS.find(b => b.value === board)?.label} Practice ({(subjects as any[]).length} subjects)
            </button>
          )}

          {/* Subject grid */}
          {subjLoading ? <SectionLoader /> : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
              {(subjects as any[]).map((subject: any) => (
                <SubjectPracticeCard
                  key={subject.code}
                  subject={subject}
                  board={board}
                  boardColor={boardColor}
                  mode={mode}
                  loading={loading}
                  onStart={() => handleStartSubject(subject.code)}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <div>
          {histLoading ? <SectionLoader /> : (history as any[]).length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 0", color: "var(--t3)" }}>
              <ClipboardList size={36} style={{ margin: "0 auto 12px", opacity: 0.4 }} />
              <div style={{ fontSize: 14 }}>No practice history yet</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>Complete a test and it will appear here</div>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
              {(history as any[]).map((exam: any) => (
                <TestExamCard
                  key={exam.id}
                  exam={exam}
                  testType={modeConfig.examType}
                  onContinue={!exam.isCompleted ? () => { window.location.href = `/take-exam/${exam.id}`; } : undefined}
                  onReview={exam.isCompleted ? () => { window.location.href = `/dashboard/results/${exam.id}`; } : undefined}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ClipboardList({ size, style }: any) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={style}>
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><line x1="12" y1="11" x2="16" y2="11" /><line x1="12" y1="16" x2="16" y2="16" /><line x1="8" y1="11" x2="8.01" y2="11" /><line x1="8" y1="16" x2="8.01" y2="16" />
    </svg>
  );
}

function SubjectPracticeCard({ subject, board, boardColor, mode, loading, onStart }: any) {
  return (
    <div className="card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: "var(--r-md)",
          background: `${subject.color ?? boardColor}18`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 20, flexShrink: 0,
        }}>
          {subject.icon ?? "📚"}
        </div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{subject.name}</div>
          <div style={{ fontSize: 11, color: "var(--t3)" }}>{subject.code}</div>
        </div>
      </div>
      <button
        onClick={onStart}
        disabled={loading}
        className="btn-primary"
        style={{ background: boardColor, width: "100%", justifyContent: "center", height: 36, fontSize: 13 }}
      >
        <Play size={13} />
        Start Practice
      </button>
    </div>
  );
}
