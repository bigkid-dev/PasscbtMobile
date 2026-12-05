"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FiMail,
  FiLock,
  FiLogIn,
  FiEye,
  FiEyeOff,
  FiAlertCircle,
} from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/Alert";

export default function AffiliateLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const router = useRouter();

  // Check if user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/affiliate/me");
        if (response.ok) {
          router.push("/partner/dashboard");
        }
      } catch (error) {
        console.error("Error checking auth:", error);
      }
    };

    checkAuth();
  }, [router]);

  // Load saved email if "Remember Me" was checked previously
  useEffect(() => {
    const savedEmail = localStorage.getItem("affiliate_remembered_email");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrMsg("");

    try {
      const res = await fetch("/api/affiliate/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrMsg(data.message);
        return;
      }

      // Save email if "Remember Me" is checked
      if (rememberMe) {
        localStorage.setItem("affiliate_remembered_email", email);
      } else {
        localStorage.removeItem("affiliate_remembered_email");
      }

      // Redirect to dashboard
      router.push("/affiliate/dashboard");
    } catch (error) {
      setErrMsg("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0C10] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {errMsg && (
        <div className="fixed top-4 right-4 z-50 max-w-md w-full">
          <Alert
            type="error"
            message={errMsg}
            id={1}
            onClose={() => setErrMsg("")}
          />
        </div>
      )}

      <div className="max-w-md w-full">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Welcome Back!</h2>
          <p className="text-gray-400">Sign in to your affiliate dashboard</p>
        </div>

        {/* Login Form */}
        <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-8 shadow-xl">
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <FiMail className="w-4 h-4 text-gray-500" />
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-[#3E6AE1]/20 to-transparent rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 text-white placeholder-gray-600 focus:border-[#3E6AE1] focus:outline-none focus:ring-2 focus:ring-[#3E6AE1]/20 transition-all relative z-10"
                  placeholder="john@example.com"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <FiLock className="w-4 h-4 text-gray-500" />
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-[#3E6AE1]/20 to-transparent rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 text-white placeholder-gray-600 focus:border-[#3E6AE1] focus:outline-none focus:ring-2 focus:ring-[#3E6AE1]/20 transition-all relative z-10"
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-400 transition-colors z-20"
                >
                  {showPassword ? (
                    <FiEyeOff className="w-5 h-5" />
                  ) : (
                    <FiEye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            {/* <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 bg-[#0A0C10] border border-gray-700 rounded focus:ring-[#3E6AE1] focus:ring-2 text-[#3E6AE1] cursor-pointer"
                  disabled={loading}
                />
                <span className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">
                  Remember me
                </span>
              </label>
              <Link
                href="/affiliate/forgot-password"
                className="text-sm text-[#3E6AE1] hover:text-[#2D4EC0] transition-colors"
              >
                Forgot password?
              </Link>
            </div> */}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-gradient-to-r from-[#3E6AE1] to-[#2D4EC0] hover:from-[#2D4EC0] hover:to-[#1E3A8A] text-white font-medium rounded-xl transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 relative overflow-hidden group"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>Signing in...</span>
                </div>
              ) : (
                <>
                  <span className="relative z-10">Sign In</span>
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Sign Up Link */}
        <p className="text-center mt-6 text-sm text-gray-600">
          Don't have an affiliate account?{" "}
          <Link
            href="/affiliate/signup"
            className="text-[#3E6AE1] hover:text-[#2D4EC0] transition-colors font-medium"
          >
            Become a partner
          </Link>
        </p>

        {/* Back to Home */}
        <div className="text-center mt-4">
          <Link
            href="/"
            className="text-xs text-gray-600 hover:text-gray-500 transition-colors"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
