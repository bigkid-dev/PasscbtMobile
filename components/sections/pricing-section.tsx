"use client";

import { useState } from "react";
import { Check, Loader, Shield, Zap } from "lucide-react";
import { useRouter } from "next/navigation";

const PLAN_FEATURES = [
  "All exam boards — JAMB, WAEC, NECO, GCE",
  "Unlimited practice questions",
  "AI-predicted 2026 exam questions",
  "Detailed explanations for every answer",
  "Performance analytics & weak area detection",
  "Study notes for all topics",
  "Personalized study plan",
  "Speed tests & knowledge quizzes",
  "Leaderboard & progress tracking",
];

export default function PricingPageContent() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [coupon, setCoupon] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showCoupon, setShowCoupon] = useState(false);

  const AMOUNT = 1000; // ₦1,000/month

  const handleSubscribe = async () => {
    if (!email || !email.includes("@")) {
      setError("Enter a valid email address");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/mobile/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          plan: "utme",
          period: "monthly",
          email,
          coupon: coupon || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Something went wrong"); return; }
      window.location.href = data.authorization_url;
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--base)", display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 16px" }}>
      <div style={{ maxWidth: 1000, width: "100%" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div className="badge badge-green" style={{ marginBottom: 16, display: "inline-flex" }}>
            Simple pricing
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 700, marginBottom: 12, letterSpacing: "-0.03em" }}>
            One plan. Everything included.
          </h1>
          <p style={{ color: "var(--t2)", fontSize: 16, maxWidth: 480, margin: "0 auto" }}>
            No tiers. No hidden fees. One flat monthly payment gives you full access to everything.
          </p>
        </div>

        {/* Single pricing card */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, maxWidth: 820, margin: "0 auto" }}>
          {/* Features */}
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--t3)", marginBottom: 20 }}>
              What you get
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {PLAN_FEATURES.map((f) => (
                <div key={f} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <div style={{ width: 20, height: 20, borderRadius: "50%", background: "rgba(0,200,150,0.14)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                    <Check size={11} color="var(--green)" strokeWidth={3} />
                  </div>
                  <span style={{ fontSize: 14, color: "var(--t2)" }}>{f}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Payment card */}
          <div className="card" style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 6, marginBottom: 4 }}>
                <span style={{ fontSize: 42, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.03em" }}>₦1,000</span>
                <span style={{ color: "var(--t3)", fontSize: 14, paddingBottom: 6 }}>/month</span>
              </div>
              <p style={{ fontSize: 13, color: "var(--t3)" }}>
                Billed monthly · Cancel anytime
              </p>
            </div>

            <div className="divider" style={{ margin: 0 }} />

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "var(--t3)", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  Email address
                </label>
                <input
                  type="email"
                  className="input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {showCoupon ? (
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "var(--t3)", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Coupon code
                  </label>
                  <input
                    className="input"
                    placeholder="Enter coupon"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  />
                </div>
              ) : (
                <button
                  onClick={() => setShowCoupon(true)}
                  style={{ fontSize: 12, color: "var(--t3)", background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: 0 }}
                >
                  Have a coupon code?
                </button>
              )}

              {error && (
                <div style={{ fontSize: 12, color: "var(--danger)", padding: "8px 12px", background: "rgba(244,63,94,0.08)", borderRadius: "var(--r-md)", border: "1px solid rgba(244,63,94,0.2)" }}>
                  {error}
                </div>
              )}

              <button
                className="btn-primary"
                onClick={handleSubscribe}
                disabled={loading}
                style={{ height: 44, fontSize: 14, width: "100%", justifyContent: "center" }}
              >
                {loading ? <Loader size={16} className="animate-spin" /> : <Zap size={15} />}
                {loading ? "Redirecting…" : "Subscribe — ₦1,000/month"}
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "center" }}>
              <Shield size={12} color="var(--t3)" />
              <span style={{ fontSize: 11, color: "var(--t3)" }}>
                Secured by Paystack · Auto-renews monthly
              </span>
            </div>
          </div>
        </div>

        <p style={{ textAlign: "center", fontSize: 12, color: "var(--t3)", marginTop: 40 }}>
          Your subscription auto-renews at ₦1,000/month. Cancel from settings at any time.
        </p>
      </div>
    </div>
  );
}
