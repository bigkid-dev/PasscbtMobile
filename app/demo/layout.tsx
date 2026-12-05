"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  FiHome,
  FiBook,
  FiFileText,
  FiTrendingUp,
  FiSettings,
  FiUser,
  FiSun,
  FiMoon,
  FiChevronLeft,
  FiChevronRight,
  FiChevronDown,
  FiChevronUp,
  FiCalendar,
  FiMenu, // Added for mobile menu
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const COLORS = {
  primary: "#3E6AE1",
  accent: "#FF4D4D",
  dark: "#171A20",
  darker: "#0C0F15",
  light: "#F5F5F7",
  gray: "#5C5D61",
  white: "#FFFFFF",
} as const;

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    tests: false,
  });
  const pathname = usePathname();
  const router = useRouter();

  // Check if mobile on mount and when window resizes
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const navItems = [
    {
      label: "Overview",
      icon: FiHome,
      path: "/demo",
      badge: null,
      subNav: null,
    },
    {
      label: "Study Plan",
      icon: FiCalendar,
      path: "/demo/plan",
      badge: null,
      subNav: [
        { label: "timeline", href: "/demo/plan" },
        { label: "generate", href: "/demo/plan/generate" },
      ],
    },
    {
      label: "Learning",
      icon: FiBook,
      path: "/demo/learning",
      badge: null,
      subNav: null,
    },
    {
      label: "Tests",
      icon: FiFileText,
      path: "/demo/tests",
      badge: "5",
      subNav: [
        { label: "JAMB Standard", href: "/demo/tests/jamb" },
        { label: "WAEC Practice", href: "/demo/tests/waec" },
        { label: "NECO Practice", href: "/demo/tests/neco" },
        { label: "GCE Practice", href: "/demo/tests/gce" },,
        { label: "Knowledge Test", href: "/demo/tests/knowledge" },
        { label: "Speed Test", href: "/demo/tests/speed" },
        { label: "2026 AI - Predicted", href: "/demo/tests/ai-predicted" },
      ],
    },
    {
      label: "Analytics",
      icon: FiTrendingUp,
      path: "/demo/analytics",
      badge: null,
      subNav: null,
    },
    {
      label: "Settings",
      icon: FiSettings,
      path: "/demo/settings",
      badge: null,
      subNav: null,
    },
  ];

  const toggleMode = () => setIsDarkMode((prev) => !prev);

  const toggleSubNav = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Close mobile sidebar when route changes
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Background div that covers entire viewport */}
      <div
        className="fixed inset-0 -z-10 transition-colors duration-300"
        style={{
          backgroundColor: isDarkMode ? COLORS.darker : COLORS.light,
        }}
      />

      <div
        className="min-h-screen transition-colors duration-300 flex relative"
        style={{
          color: isDarkMode ? COLORS.white : COLORS.dark,
        }}
      >
        {/* Mobile Menu Button - Only shows on mobile */}
        <button
          onClick={() => setIsMobileSidebarOpen(true)}
          className="fixed top-4 left-4 z-50 p-3 rounded-lg md:hidden"
          style={{
            backgroundColor: isDarkMode
              ? `${COLORS.dark}EE`
              : `${COLORS.white}EE`,
            backdropFilter: "blur(10px)",
            border: `1px solid ${
              isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"
            }`,
          }}
          aria-label="Open menu"
        >
          <FiMenu size={24} />
        </button>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isMobile && isMobileSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
            />
          )}
        </AnimatePresence>

        {/* Sidebar */}
        <motion.aside
          initial={false}
          animate={{
            x: isMobile ? (isMobileSidebarOpen ? 0 : "-100%") : 0,
            width: isMobile
              ? "280px" // Fixed width on mobile
              : isSidebarCollapsed
                ? "80px"
                : "256px",
          }}
          transition={{ type: "spring", damping: 20 }}
          className={`fixed md:sticky top-0 h-screen flex flex-col border-r transition-all duration-300 z-50 ${
            isMobile ? "shadow-2xl" : ""
          }`}
          style={{
            borderColor: isDarkMode
              ? "rgba(255,255,255,0.1)"
              : "rgba(0,0,0,0.1)",
            backgroundColor: isDarkMode
              ? `${COLORS.dark}EE`
              : `${COLORS.white}EE`,
            backdropFilter: "blur(10px)",
            left: 0,
          }}
        >
          {/* Logo & Collapse Toggle */}
          <div className="p-6 flex items-center justify-between">
            {!isSidebarCollapsed && !isMobile && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mr-3"
                  style={{ backgroundColor: COLORS.primary }}
                >
                  <span className="text-white font-bold text-lg">D</span>
                </div>
                <span className="font-bold text-xl">DEMO</span>
              </motion.div>
            )}

            {(isSidebarCollapsed || isMobile) && (
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mx-auto"
                style={{ backgroundColor: COLORS.primary }}
              >
                <span className="text-white font-bold text-lg">D</span>
              </div>
            )}

            {/* Desktop collapse button */}
            {!isMobile && (
              <button
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                className="p-2 rounded-lg hover:bg-opacity-10"
                style={{
                  backgroundColor: isDarkMode
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(0,0,0,0.05)",
                }}
              >
                {isSidebarCollapsed ? (
                  <FiChevronRight size={20} />
                ) : (
                  <FiChevronLeft size={20} />
                )}
              </button>
            )}

            {/* Mobile close button */}
            {isMobile && (
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-2 rounded-lg hover:bg-opacity-10"
                style={{
                  backgroundColor: isDarkMode
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(0,0,0,0.05)",
                }}
              >
                <FiChevronLeft size={20} />
              </button>
            )}
          </div>

          {/* User & Theme */}
          <div
            className="p-4 border-t flex-shrink-0"
            style={{
              borderColor: isDarkMode
                ? "rgba(255,255,255,0.1)"
                : "rgba(0,0,0,0.1)",
            }}
          >
            <div
              className={`flex items-center ${isSidebarCollapsed && !isMobile ? "justify-center" : "justify-between"}`}
            >
              {(!isSidebarCollapsed || isMobile) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center"
                >
                  <div
                    className="w-10 h-10 rounded-full overflow-hidden border-2"
                    style={{ borderColor: COLORS.primary }}
                  >
                    <div
                      className="w-full h-full"
                      style={{
                        background: `linear-gradient(135deg, ${COLORS.primary}, ${COLORS.accent})`,
                      }}
                    />
                  </div>
                  <div className="ml-3">
                    <p className="font-medium">Welcome</p>
                    <p className="text-sm opacity-70">User</p>
                  </div>
                </motion.div>
              )}

              {/* <button
                onClick={toggleMode}
                className="p-3 rounded-full hover:bg-opacity-10 transition-colors"
                style={{
                  backgroundColor: isDarkMode
                    ? "rgba(255,255,255,0.1)"
                    : "rgba(0,0,0,0.05)",
                }}
                aria-label="Toggle theme"
              >
                {isDarkMode ? (
                  <FiSun className="text-yellow-400" size={20} />
                ) : (
                  <FiMoon className="text-gray-600" size={20} />
                )}
              </button> */}
            </div>
          </div>

          {/* Navigation */}
          <nav
            className="flex-1 px-4 overflow-y-auto"
            style={{ scrollbarWidth: "thin" }}
          >
            <ul className="space-y-2">
              {navItems.map((item) => {
                const isActive = pathname === item.path;
                const isTestsSection = item.label === "Tests";
                const isExpanded = expandedSections[item.label.toLowerCase()];
                const shouldShowSubNav = !isMobile && isExpanded; // Don't auto-expand on mobile

                return (
                  <li key={item.label} className="relative">
                    <div className="flex flex-col">
                      {isTestsSection ? (
                        // Tests section with collapsible button
                        <>
                          <button
                            onClick={() => {
                              if (!isMobile && !isSidebarCollapsed) {
                                toggleSubNav(item.label.toLowerCase());
                              } else if (isMobile) {
                                // On mobile, just navigate to the main tests page
                                router.push(item.path);
                              }
                            }}
                            className={`flex items-center p-4 rounded-xl transition-all duration-200 group relative w-full text-left ${
                              isActive ? "shadow-lg" : "hover:shadow-md"
                            } ${isSidebarCollapsed && !isMobile ? "justify-center" : ""}`}
                            style={{
                              backgroundColor: isActive
                                ? `${COLORS.primary}${isDarkMode ? "40" : "20"}`
                                : "transparent",
                              color: isActive
                                ? COLORS.primary
                                : isDarkMode
                                  ? COLORS.white
                                  : COLORS.dark,
                            }}
                            disabled={isSidebarCollapsed && !isMobile}
                          >
                            <item.icon
                              size={22}
                              className={
                                isSidebarCollapsed && !isMobile ? "mx-auto" : ""
                              }
                            />

                            <AnimatePresence>
                              {(!isSidebarCollapsed || isMobile) && (
                                <motion.div
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: -10 }}
                                  className="flex-1 ml-4 flex items-center justify-between"
                                >
                                  <span className="font-medium">
                                    {item.label}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    {item.badge && (
                                      <span
                                        className="px-2 py-1 text-xs rounded-full"
                                        style={{
                                          backgroundColor: COLORS.accent,
                                          color: COLORS.white,
                                        }}
                                      >
                                        {item.badge}
                                      </span>
                                    )}
                                    {!isMobile && !isSidebarCollapsed && (
                                      <motion.div
                                        animate={{
                                          rotate: isExpanded ? 180 : 0,
                                        }}
                                        transition={{ duration: 0.3 }}
                                        style={{
                                          color: isActive
                                            ? COLORS.primary
                                            : isDarkMode
                                              ? "rgba(255,255,255,0.5)"
                                              : "rgba(0,0,0,0.5)",
                                        }}
                                      >
                                        <FiChevronDown size={16} />
                                      </motion.div>
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {/* Active indicator */}
                            {isActive && (
                              <motion.div
                                layoutId="activeTab"
                                className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
                                style={{ backgroundColor: COLORS.primary }}
                              />
                            )}
                          </button>

                          {/* Collapsible SubNav - Hide on mobile */}
                          <AnimatePresence>
                            {!isMobile &&
                              !isSidebarCollapsed &&
                              isExpanded &&
                              item.subNav && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="ml-12 mt-1 mb-3 overflow-hidden"
                                >
                                  <div
                                    className="space-y-1 pl-3 border-l-2"
                                    style={{
                                      borderColor: isDarkMode
                                        ? "rgba(255,255,255,0.15)"
                                        : "rgba(0,0,0,0.1)",
                                    }}
                                  >
                                    {item.subNav.map((subItem) => {
                                      const isSubActive =
                                        pathname === subItem.href;
                                      return (
                                        <Link
                                          key={subItem.label}
                                          href={subItem.href}
                                          className="block py-2.5 px-3 rounded-lg transition-all duration-200 hover:translate-x-1"
                                          style={{
                                            backgroundColor: isSubActive
                                              ? `${COLORS.primary}${isDarkMode ? "20" : "10"}`
                                              : "transparent",
                                            color: isSubActive
                                              ? COLORS.primary
                                              : isDarkMode
                                                ? "rgba(255,255,255,0.7)"
                                                : "rgba(0,0,0,0.6)",
                                            fontSize: "0.875rem",
                                          }}
                                        >
                                          <div className="flex items-center justify-between">
                                            <span className="font-medium">
                                              {subItem.label}
                                            </span>
                                            <div
                                              className={`w-1.5 h-1.5 rounded-full transition-opacity ${
                                                isSubActive
                                                  ? "opacity-100"
                                                  : "opacity-0 group-hover:opacity-100"
                                              }`}
                                              style={{
                                                backgroundColor: COLORS.primary,
                                              }}
                                            />
                                          </div>
                                        </Link>
                                      );
                                    })}
                                  </div>

                                  {/* Tesla-style accent line */}
                                  <div
                                    className="mt-3 h-px w-full opacity-20"
                                    style={{
                                      background: `linear-gradient(90deg, transparent, ${COLORS.primary}, transparent)`,
                                    }}
                                  />
                                </motion.div>
                              )}
                          </AnimatePresence>
                        </>
                      ) : (
                        // Regular navigation items
                        <Link
                          href={item.path}
                          onClick={() =>
                            isMobile && setIsMobileSidebarOpen(false)
                          }
                          className={`flex items-center p-4 rounded-xl transition-all duration-200 group relative ${
                            isActive ? "shadow-lg" : "hover:shadow-md"
                          } ${isSidebarCollapsed && !isMobile ? "justify-center" : ""}`}
                          style={{
                            backgroundColor: isActive
                              ? `${COLORS.primary}${isDarkMode ? "40" : "20"}`
                              : "transparent",
                            color: isActive
                              ? COLORS.primary
                              : isDarkMode
                                ? COLORS.white
                                : COLORS.dark,
                          }}
                        >
                          <item.icon
                            size={22}
                            className={
                              isSidebarCollapsed && !isMobile ? "mx-auto" : ""
                            }
                          />

                          <AnimatePresence>
                            {(!isSidebarCollapsed || isMobile) && (
                              <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                className="flex-1 ml-4 flex items-center justify-between"
                              >
                                <span className="font-medium">
                                  {item.label}
                                </span>
                                {item.badge && (
                                  <span
                                    className="px-2 py-1 text-xs rounded-full"
                                    style={{
                                      backgroundColor: COLORS.accent,
                                      color: COLORS.white,
                                    }}
                                  >
                                    {item.badge}
                                  </span>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Active indicator */}
                          {isActive && (
                            <motion.div
                              layoutId="activeTab"
                              className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
                              style={{ backgroundColor: COLORS.primary }}
                            />
                          )}
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </nav>
        </motion.aside>

        {/* Main Content - grows beyond 100vh */}
        <div className="flex-1 md:ml-0">
          <AnimatePresence mode="wait">
            <motion.main
              key={pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="min-h-screen p-4 md:p-8 pt-16 md:pt-8" // Added top padding for mobile menu button
            >
              {children}
            </motion.main>
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
