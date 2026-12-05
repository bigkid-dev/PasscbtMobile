// components/Layout.tsx
"use client";

import type { ReactNode } from "react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  Menu,
  X,
  User,
  LogIn,
  UserPlus,
  ChevronDown,
  Home,
  BookOpen,
  BarChart3,
  Award,
  DollarSign,
  DivideSquare,
} from "lucide-react";
import { fetchWithAutoRefresh } from "@/lib/refreshClient";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileSubmenu, setMobileSubmenu] = useState<string | null>(null);
  const [isVerified, setVerified] = useState(false);
  const [encryptedUserId, setEncryptedUserId] = useState<string | null>(null);

  // Handle scroll effect
  const fetchData = async () => {
    const res = await fetchWithAutoRefresh("/api/witty-auth/check", {
      credentials: "include",
    });
    if (res.ok) {
      const data = await res.json();
      setVerified(data.authenticated);
      setEncryptedUserId(data.userId);
    }
  };

  useEffect(() => {
    console.log(window.location.href.endsWith("/login-student"));
    if (!window.location.href.endsWith("/login-student")) {
      fetchData();
    }
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu when route changes and prevent body scroll when menu is open
  useEffect(() => {
    setIsOpen(false);
    setMobileSubmenu(null);
  }, [pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const navLoggedOut = [
    {
      path: "/",
      label: "Home",
      icon: <Home className="h-4 w-4" />,
    },
    {
      path: "/jamb-prep",
      label: "Courses",
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      path: "/pricing",
      label: "Pricing",
      icon: <DollarSign className="h-4 w-4" />,
    },
    {
      path: "/about-us",
      label: "About",
      icon: <Award className="h-4 w-4" />,
    },
  ];

  const navLoggedIn = [
    {
      path: "/",
      label: "Home",
      icon: <Home className="h-4 w-4" />,
    },
    {
      path: "/dashboard",
      label: "Dashboard",
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      path: "/jamb-prep",
      label: "Courses",
      icon: <BookOpen className="h-4 w-4" />,
    },

    {
      path: "/pricing",
      label: "Pricing",
      icon: <DollarSign className="h-4 w-4" />,
    },
    {
      path: "/about-us",
      label: "About",
      icon: <Award className="h-4 w-4" />,
    },
  ];

  const loggedOutAuth = [
    {
      path: "/login-student",
      label: "Login",
      icon: <LogIn className="h-4 w-4" />,
      variant: "outline" as const,
    },
    {
      path: "/pricing",
      label: "Register",
      icon: <UserPlus className="h-4 w-4" />,
      variant: "primary" as const,
    },
  ];

  const loggedInAuth = [
    {
      path: "/login-student",
      label: "Logout",
      icon: <LogIn className="h-4 w-4" />,
      variant: "outline" as const,
    },
  ];

  const authItems = isVerified ? loggedInAuth : loggedOutAuth;

  const navItems = isVerified ? navLoggedIn : navLoggedOut;

  const isActive = (path: string) => pathname === path;

  const logOut = async () => {
    const res = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    if (res.ok) {
      window.location.href = "/login-student?next=%2Fdashboard";
    }
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Modern Navbar */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-black/95 backdrop-blur-lg border-b border-white/10 py-2"
            : "bg-transparent py-4"
        }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative h-10 w-10 md:h-12 md:w-12">
                <Image
                  src={"/img/passcbt.png"}
                  alt="PASSCBT Logo"
                  fill
                  className="object-contain group-hover:scale-105 transition-transform duration-300"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xl md:text-2xl font-bold text-white leading-tight">
                  PASSCBT
                </span>
                <span
                  className="text-xs text-brand-light opacity-80"
                  style={{ color: "#4DC8BD" }}
                ></span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8">
              {/* Main Nav Items */}
              <div className="flex items-center gap-6">
                {navItems.map((item) => (
                  <div key={item.path} className="relative group">
                    {item.label === "Home" ? (
                      <a
                        href={item.path}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                          isActive(item.path)
                            ? "text-white bg-brand/20"
                            : "text-gray-300 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        {item.icon}
                        {item.label}
                      </a>
                    ) : (
                      <Link
                        href={item.path}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                          isActive(item.path)
                            ? "text-white bg-brand/20"
                            : "text-gray-300 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        {item.icon}
                        {item.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              {/* Separator */}
              <div className="h-6 w-px bg-white/10" />

              {/* Auth Buttons */}

              <div className="flex items-center gap-3">
                {authItems.map((item) => (
                  <div key={item.path}>
                    {item.label === "Logout" ? (
                      <div
                        onClick={logOut}
                        className={`flex items-center gap-2 cursor-pointer px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                          item.variant === "primary"
                            ? "bg-brand hover:bg-brand-dark text-white shadow-lg shadow-brand/20 hover:shadow-brand/30"
                            : "border border-white/20 text-white hover:border-brand hover:bg-brand/10"
                        }`}
                        style={
                          item.variant === "primary"
                            ? { backgroundColor: "#007F73" }
                            : {}
                        }
                      >
                        {item.icon}
                        {item.label}
                      </div>
                    ) : (
                      <Link
                        href={item.path}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                          item.variant === "primary"
                            ? "bg-brand hover:bg-brand-dark text-white shadow-lg shadow-brand/20 hover:shadow-brand/30"
                            : "border border-white/20 text-white hover:border-brand hover:bg-brand/10"
                        }`}
                        style={
                          item.variant === "primary"
                            ? { backgroundColor: "#007F73" }
                            : {}
                        }
                      >
                        {item.icon}
                        {item.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors relative z-50"
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <X className="h-6 w-6 text-white" />
              ) : (
                <Menu className="h-6 w-6 text-white" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu - Fixed to viewport */}
      <div
        className={`lg:hidden fixed inset-0 z-40 transition-opacity duration-300 ${
          isOpen
            ? "opacity-100 visible"
            : "opacity-0 invisible pointer-events-none"
        }`}
        style={{ top: 0, left: 0, right: 0, bottom: 0 }}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />

        {/* Menu Panel */}
        <div
          className={`absolute top-0 right-0 h-full w-80 bg-black border-l border-white/10 transform transition-transform duration-300 ease-in-out ${
            isOpen ? "translate-x-0" : "translate-x-full"
          }`}
          style={{
            boxShadow: "0 0 20px rgba(0,0,0,0.5)",
            overflowY: "auto", // Make menu content scrollable if needed
          }}
        >
          <div className="flex flex-col min-h-full">
            {/* Header */}
            <div className="flex items-center justify-center p-6 border-b border-white/10 sticky top-0 bg-black z-10">
              <div className="flex items-center gap-3">
                <div className="relative h-10 w-10">
                  <Image
                    src={"/img/passcbt.png"}
                    alt="PASSCBT Logo"
                    fill
                    className="object-contain"
                  />
                </div>
                <div>
                  <div className="text-lg font-bold text-center text-white">
                    PASSCBT
                  </div>
                  <div
                    className="text-xs text-brand-light"
                    style={{ color: "#4DC8BD" }}
                  >
                    Score Above 300
                  </div>
                </div>
              </div>
            </div>

            {/* Menu Items - Scrollable content */}
            <div className="flex-1 p-6">
              <div className="space-y-2">
                {navItems.map((item) => (
                  <div key={item.path}>
                    {item.label === "Home" ? (
                      <a
                        href={item.path}
                        className={`flex items-center gap-3 p-4 rounded-xl transition-colors ${
                          isActive(item.path)
                            ? "bg-brand/20 text-white"
                            : "text-gray-300 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        <div
                          className="text-brand"
                          style={{ color: "#007F73" }}
                        >
                          {item.icon}
                        </div>
                        <span className="font-medium">{item.label}</span>
                      </a>
                    ) : (
                      <Link
                        href={item.path}
                        className={`flex items-center gap-3 p-4 rounded-xl transition-colors ${
                          isActive(item.path)
                            ? "bg-brand/20 text-white"
                            : "text-gray-300 hover:text-white hover:bg-white/5"
                        }`}
                      >
                        <div
                          className="text-brand"
                          style={{ color: "#007F73" }}
                        >
                          {item.icon}
                        </div>
                        <span className="font-medium">{item.label}</span>
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              {/* Separator */}
              <div className="my-6 border-t border-white/10" />

              {/* Auth Buttons */}
              <div className="space-y-3">
                {authItems.map((item) => (
                  <div key={item.path}>
                    {item.label === "Logout" ? (
                      <button
                        onClick={logOut}
                        className={`w-full flex items-center justify-center gap-2 p-4 rounded-xl font-semibold transition-all ${
                          item.variant === "primary"
                            ? "bg-brand text-white shadow-lg"
                            : "border border-white/20 text-white"
                        }`}
                        style={
                          item.variant === "primary"
                            ? { backgroundColor: "#007F73" }
                            : {}
                        }
                      >
                        {item.icon}
                        {item.label}
                      </button>
                    ) : (
                      <Link
                        href={item.path}
                        className={`flex items-center justify-center gap-2 p-4 rounded-xl font-semibold transition-all ${
                          item.variant === "primary"
                            ? "bg-brand text-white shadow-lg"
                            : "border border-white/20 text-white"
                        }`}
                        style={
                          item.variant === "primary"
                            ? { backgroundColor: "#007F73" }
                            : {}
                        }
                      >
                        {item.icon}
                        {item.label}
                      </Link>
                    )}
                  </div>
                ))}
              </div>

              {/* Contact Info */}
              <div className="mt-8 p-4 bg-white/5 rounded-xl">
                <p className="text-sm text-gray-400 mb-2">Need help?</p>
                <p className="text-white font-medium">support@passcbt.com</p>
                <p className="text-sm text-gray-400 mt-1">Mon-Fri, 9AM-5PM</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add padding for fixed navbar */}
      <div className="pt-16 lg:pt-20">
        <main className="w-full">{children}</main>
      </div>
    </div>
  );
}
