"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  FiBook,
  FiFileText,
  FiZap,
  FiTrendingUp,
  FiClock,
  FiCpu,
  FiChevronDown,
  FiCalendar,
} from "react-icons/fi";

interface SubNavItem {
  label: string;
  href: string;
  icon: React.ElementType;
}

interface TabItem {
  label: string;
  icon: React.ElementType;
  path: string;
  badge?: string | null;
  subNav?: SubNavItem[] | null;
}

const navItems: TabItem[] = [
  {
    label: "Learning",
    icon: FiBook,
    path: "/dashboard/learning",
    badge: null,
    subNav: null,
  },
  {
    label: "Tests",
    icon: FiFileText,
    path: "",
    badge: "5",
    subNav: [
      {
        label: "Jamb Standard Test",
        href: "/dashboard/tests/jamb",
        icon: FiTrendingUp,
      },
      {
        label: "Knowledge Test",
        href: "/dashboard/tests/knowledge",
        icon: FiZap,
      },
      { label: "Speed Test", href: "/dashboard/tests/speed", icon: FiClock },
      {
        label: "2026 AI - Predicted",
        href: "/dashboard/tests/prediction",
        icon: FiCpu,
      },
      {
        label: "Learning",
        icon: FiBook,
        href: "/dashboard/learning",
      },
      {
        label: "Study Plan",
        icon: FiCalendar,
        href: "/dashboard/plan",
      },
    ],
  },
];

export function StylishTabs() {
  const router = useRouter();
  const pathname = usePathname();
  const [showTestsSubNav, setShowTestsSubNav] = useState(false);

  // Check if any test sub-nav link is active
  const isTestActive = () => {
    return (
      navItems[1].subNav?.some((subItem) => pathname === subItem.href) || false
    );
  };

  const handleLearningClick = () => {
    router.push("/dashboard/learning");
    setShowTestsSubNav(false);
  };

  const handleTestsClick = () => {
    setShowTestsSubNav(!showTestsSubNav);
    // Only navigate if we're not already on a test page
  };

  const handleSubNavClick = (href: string) => {
    router.push(href);
  };

  return (
    <div className="w-full space-y-4">
      {/* Main Tabs */}
      <div
        style={{
          background: "linear-gradient(135deg, #0C0F15 0%, #171A20 100%)",
          border: "1px solid rgba(62, 106, 225, 0.3)",
        }}
        className="flex gap-2  p-1.5 rounded-2xl shadow-sm border"
      >
        {/* Learning Tab */}
        <button
          onClick={handleLearningClick}
          className={`
            relative flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl
            transition-all duration-200 font-medium text-sm
            text-gray-300 hover:text-gray-700 hover:bg-gray-50
          `}
        >
          <FiBook className="text-base text-gray-400" />
          <span>Learning</span>
        </button>

        {/* Tests Tab */}
        <button
          onClick={handleTestsClick}
          className={`
            relative flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl
            transition-all duration-200 font-medium text-sm
            ${
              isTestActive()
                ? "text-white shadow-sm"
                : "text-gray-300 hover:text-gray-700 hover:bg-gray-50"
            }
          `}
          style={
            isTestActive()
              ? {
                  background: "linear-gradient(90deg, #3E6AE1, #667EEA)",
                }
              : {}
          }
        >
          <FiFileText
            className={`text-base ${isTestActive() ? "text-white" : "text-gray-400"}`}
          />
          <span>Tests</span>
          <FiChevronDown
            className={`text-sm transition-transform duration-200 ${showTestsSubNav ? "rotate-180" : ""}`}
          />
          {!isTestActive() && (
            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full text-xs font-medium flex items-center justify-center bg-gray-200 text-gray-600">
              5
            </span>
          )}
        </button>
      </div>

      {/* Sub Navigation - Tests Dropdown */}

      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
        <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
          {navItems[1].subNav?.map((subItem) => {
            const SubIcon = subItem.icon;
            const isActive = pathname === subItem.href;

            return (
              <button
                key={subItem.label}
                onClick={() => handleSubNavClick(subItem.href)}
                className={`
                    group flex flex-col items-center gap-2 p-3 rounded-xl
                    transition-all duration-200 cursor-pointer
                    ${
                      isActive
                        ? "bg-gradient-to-br from-[#3E6AE1]/5 to-[#667EEA]/5"
                        : "hover:bg-gray-50"
                    }
                  `}
              >
                {/* Icon Container */}
                <div
                  className={`
                      w-11 h-11 rounded-xl flex items-center justify-center
                      transition-all duration-200
                      ${
                        isActive
                          ? "bg-gradient-to-br from-[#3E6AE1] to-[#667EEA] text-white shadow-sm"
                          : "bg-gray-100 text-gray-600 group-hover:bg-gray-200"
                      }
                    `}
                >
                  <SubIcon className="text-lg" />
                </div>

                {/* Label */}
                <span
                  className={`
                    text-xs font-medium text-center
                    ${isActive ? "text-[#3E6AE1]" : "text-gray-500"}
                  `}
                >
                  {subItem.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
