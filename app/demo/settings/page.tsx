"use client";

import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { FiBell, FiGlobe, FiShield, FiDatabase } from "react-icons/fi";

export default function SettingsPage() {
  const settings = [
    {
      category: "Preferences",
      icon: FiBell,
      items: [
        { label: "Email Notifications", enabled: true },
        { label: "Push Notifications", enabled: false },
        { label: "Study Reminders", enabled: true },
      ],
    },
    {
      category: "Account",
      icon: FiShield,
      items: [
        { label: "Privacy Settings", enabled: true },
        { label: "Two-Factor Auth", enabled: false },
        { label: "Data Export", enabled: true },
      ],
    },
  ];

  const logout = async () => {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      console.log(res.status);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <DashboardHeader
        title="Settings"
        subtitle="Customize your dashboard experience"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {settings.map((section) => (
          <div
            key={section.category}
            className="rounded-2xl p-6 border border-opacity-20"
            style={{
              borderColor: "rgba(255,255,255,0.1)",
              backgroundColor: "rgba(255,255,255,0.03)",
            }}
          >
            <div className="flex items-center mb-6">
              <section.icon
                size={24}
                className="mr-3"
                style={{ color: "#3E6AE1" }}
              />
              <h3 className="text-xl font-semibold">{section.category}</h3>
            </div>

            <div className="space-y-4">
              {section.items.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between py-3 border-b border-opacity-10"
                >
                  <span>{item.label}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      defaultChecked={item.enabled}
                    />
                    <div className="w-11 h-6 bg-gray-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={logout}
        className="p-2 rounded-lg bg-red-400 hover:bg-red-300 transition-colors"
      >
        Log Out
      </button>
    </div>
  );
}
