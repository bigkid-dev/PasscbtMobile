"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Bell, Shield, CreditCard, LogOut,
  User, Moon, Sun, ChevronRight, Loader,
  CheckCircle, XCircle,
} from "lucide-react";
import useStore from "@/store/useStore";
import { useQuery } from "@tanstack/react-query";

export default function SettingsPage() {
  const router = useRouter();
  const userId = useStore((s: any) => s.userId);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [cancelMsg, setCancelMsg] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("passcbt-theme") as "dark" | "light" | null;
    if (saved) setTheme(saved);
  }, []);

  const { data: subStatus } = useQuery({
    queryKey: ["subscription-status"],
    queryFn: async () => {
      const res = await fetch("/api/mobile/paystack/subscription", { credentials: "include" });
      return res.json();
    },
  });

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("passcbt-theme", next);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login-student");
  };

  const handleCancelSubscription = async () => {
    if (!subStatus?.subscriptionCode || !subStatus?.subscriptionToken) {
      setCancelMsg("No active subscription found.");
      return;
    }
    if (!confirm("Cancel your subscription? You will lose access at the end of the billing period.")) return;
    setCancelLoading(true);
    try {
      const res = await fetch("/api/mobile/paystack/subscription", {
        method: "DELETE", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: subStatus.subscriptionCode, token: subStatus.subscriptionToken }),
      });
      const data = await res.json();
      setCancelMsg(data.success ? "Subscription cancelled." : (data.error ?? "Failed to cancel."));
    } finally {
      setCancelLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 640, display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Settings</h1>
        <p style={{ color: "var(--t2)", fontSize: 13 }}>Manage your account and preferences.</p>
      </div>

      {/* Appearance */}
      <section className="card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--t3)", marginBottom: 16 }}>
          Appearance
        </h2>
        <SettingRow
          icon={theme === "dark" ? Moon : Sun}
          label="Theme"
          description={theme === "dark" ? "Dark mode" : "Light mode"}
          action={
            <button className="btn-ghost" onClick={toggleTheme} style={{ fontSize: 12 }}>
              Switch to {theme === "dark" ? "light" : "dark"}
            </button>
          }
        />
      </section>

      {/* Subscription */}
      <section className="card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--t3)", marginBottom: 16 }}>
          Subscription
        </h2>
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            {subStatus?.active ? (
              <span className="badge badge-green">Active — ₦1,000/month</span>
            ) : (
              <span className="badge badge-danger">No active subscription</span>
            )}
          </div>
          {subStatus?.nextPaymentDate && (
            <p style={{ fontSize: 12, color: "var(--t3)" }}>
              Next payment: {new Date(subStatus.nextPaymentDate).toLocaleDateString()}
            </p>
          )}
          {cancelMsg && (
            <p style={{ fontSize: 12, color: "var(--t3)", marginTop: 8 }}>{cancelMsg}</p>
          )}
        </div>
        {!subStatus?.active ? (
          <a href="/pricing" className="btn-primary" style={{ textDecoration: "none", display: "inline-flex" }}>
            Subscribe — ₦1,000/month
          </a>
        ) : (
          <button
            onClick={handleCancelSubscription}
            disabled={cancelLoading}
            className="btn-ghost"
            style={{ fontSize: 12, color: "var(--danger)", borderColor: "rgba(244,63,94,0.2)" }}
          >
            {cancelLoading ? <Loader size={13} /> : null}
            Cancel subscription
          </button>
        )}
      </section>

      {/* Account */}
      <section className="card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--t3)", marginBottom: 16 }}>
          Account
        </h2>
        <SettingRow
          icon={LogOut}
          label="Sign out"
          description="Sign out of your account"
          action={
            <button
              onClick={handleLogout}
              className="btn-ghost"
              style={{ fontSize: 12, color: "var(--danger)", borderColor: "rgba(244,63,94,0.2)" }}
            >
              Sign out
            </button>
          }
        />
      </section>
    </div>
  );
}

function SettingRow({ icon: Icon, label, description, action }: {
  icon: any; label: string; description: string; action: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
      <div style={{ width: 34, height: 34, borderRadius: "var(--r-md)", background: "var(--elevated)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon size={15} color="var(--t2)" />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 12, color: "var(--t3)" }}>{description}</div>
      </div>
      {action}
    </div>
  );
}
