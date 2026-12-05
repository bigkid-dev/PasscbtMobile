"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen, ClipboardList, BarChart2, Play,
  ArrowRight, TrendingUp, Clock, CheckCircle,
  Zap, Trophy, Target,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import useStore from "@/store/useStore";
import { useSubjects } from "@/hookes/useSubjects";
import { useUserProgress, useLeaderboard } from "@/hookes/useMetrics";
import { subjectData } from "@/lib/data";

export default function DashboardPage() {
  const userId = useStore((s: any) => s.userId);
  const router = useRouter();

  const { data: subjects = [], isLoading: subjLoading } = useSubjects();
  const { data: progress = [] } = useUserProgress();
  const { data: leaderboard = [] } = useLeaderboard();

  const { data: recentExams = [] } = useQuery({
    queryKey: ["recent-exams", userId],
    queryFn: async () => {
      if (!userId) return [];
      const res = await fetch(`/api/exams/user/${userId}?testType=STANDARD`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.slice(0, 4);
    },
    enabled: !!userId,
  });

  const completedExams = recentExams.filter((e: any) => e.isCompleted);
  const avgScore = completedExams.length
    ? Math.round(completedExams.reduce((a: number, e: any) => a + (e.score || 0), 0) / completedExams.length)
    : 0;

  const myRank = (leaderboard as any[]).findIndex((e: any) => e.userId === userId) + 1;

  const stats = [
    { label: "Avg Score",     value: avgScore ? `${avgScore}%` : "—",         icon: TrendingUp, color: "var(--green)" },
    { label: "Tests Taken",   value: completedExams.length || "0",             icon: ClipboardList, color: "var(--info)" },
    { label: "Subjects",      value: subjects.length || "0",                   icon: BookOpen, color: "var(--warn)" },
    { label: "Leaderboard",   value: myRank ? `#${myRank}` : "—",            icon: Trophy, color: "#8B5CF6" },
  ];

  return (
    <div style={{ maxWidth: 1100, display: "flex", flexDirection: "column", gap: 28 }}>
      {/* Welcome */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
            Good {getGreeting()} 👋
          </h1>
          <p style={{ color: "var(--t2)", fontSize: 14 }}>
            Here's what's happening with your studies today.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => router.push("/dashboard/tests")}
          style={{ gap: 8 }}
        >
          <Play size={15} />
          Start Practice
        </button>
      </div>

      {/* Stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: "var(--r-md)", background: `${s.color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <s.icon size={17} color={s.color} />
              </div>
            </div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Two column */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 20 }}>
        {/* Subjects */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Your Subjects</h2>
            <Link href="/dashboard/learning" style={{ fontSize: 12, color: "var(--green)", textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
            {subjLoading
              ? Array(4).fill(0).map((_, i) => (
                  <div key={i} style={{ height: 100, borderRadius: "var(--r-lg)", background: "var(--raised)", border: "1px solid var(--border)", opacity: 0.5 }} />
                ))
              : (subjects as any[]).slice(0, 6).map((subject: any) => {
                  const meta = subjectData.find((s) => s.code === subject.code);
                  const prog = (progress as any[]).find((p: any) => p.subjectId === subject.id);
                  const pct = prog?.progress ?? 0;
                  return (
                    <Link
                      key={subject.id}
                      href={`/dashboard/learning?subject=${subject.code}`}
                      className="subject-card"
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: "var(--r-md)",
                          background: `${meta?.color ?? "var(--green)"}18`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 18, flexShrink: 0,
                        }}>
                          {meta?.icon ?? "📚"}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--t1)" }}>{subject.name}</div>
                          <div style={{ fontSize: 11, color: "var(--t3)" }}>{meta?.topics ?? 0} topics</div>
                        </div>
                      </div>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                          <span style={{ fontSize: 11, color: "var(--t3)" }}>Progress</span>
                          <span style={{ fontSize: 11, color: "var(--green)", fontWeight: 600 }}>{pct}%</span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </Link>
                  );
                })}
          </div>
        </div>

        {/* Right col */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Quick actions */}
          <div className="card" style={{ padding: 18 }}>
            <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: "var(--t2)" }}>
              QUICK ACTIONS
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <QuickAction icon={Target} label="JAMB Practice" sub="40 questions" href="/dashboard/tests/jamb" color="var(--green)" />
              <QuickAction icon={Zap} label="Speed Test" sub="10 sec per question" href="/dashboard/tests/speed" color="var(--warn)" />
              <QuickAction icon={BookOpen} label="Study Notes" sub="Read by topic" href="/dashboard/learning" color="var(--info)" />
              <QuickAction icon={BarChart2} label="My Analytics" sub="View performance" href="/dashboard/analytics" color="#8B5CF6" />
            </div>
          </div>

          {/* Recent tests */}
          {completedExams.length > 0 && (
            <div className="card" style={{ padding: 18 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: "var(--t2)" }}>RECENT TESTS</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {completedExams.slice(0, 3).map((exam: any) => (
                  <div key={exam.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: "var(--r-md)",
                      background: scoreColor(exam.score) + "18",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}>
                      <CheckCircle size={14} color={scoreColor(exam.score)} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: "var(--t1)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {exam.subject?.name ?? exam.title}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--t3)" }}>
                        {exam.totalQuestions ?? "—"} questions
                      </div>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: scoreColor(exam.score) }}>
                      {exam.score}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuickAction({ icon: Icon, label, sub, href, color }: {
  icon: any; label: string; sub: string; href: string; color: string;
}) {
  return (
    <Link href={href} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: "var(--r-md)", textDecoration: "none", transition: "background 0.12s", cursor: "pointer" }}
      className="hover:bg-[var(--elevated)]"
    >
      <div style={{ width: 30, height: 30, borderRadius: "var(--r-sm)", background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={14} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--t1)" }}>{label}</div>
        <div style={{ fontSize: 11, color: "var(--t3)" }}>{sub}</div>
      </div>
      <ArrowRight size={13} color="var(--t3)" style={{ marginLeft: "auto" }} />
    </Link>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

function scoreColor(score: number) {
  if (score >= 70) return "var(--green)";
  if (score >= 50) return "var(--warn)";
  return "var(--danger)";
}
