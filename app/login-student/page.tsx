"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AiFillCaretRight } from "react-icons/ai";
import { useAlert } from "@/components/ui/AlertProvider";
import { Loader } from "@/components/Loader";

export default function Login({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [next, setNext] = useState<string>("");
  const router = useRouter();
  const { success, info } = useAlert();
  const [token, setToken] = useState("")

  // Use useEffect to safely access URL parameters
  useEffect(() => {
    const getNext = async () => {
      const params = await searchParams;
      const next =
        params?.next &&
        params.next.startsWith("/") &&
        !params.next.startsWith("//") &&
        !params.next.includes(":")
          ? params.next
          : "";
      setNext(next); // Store next value in state
    };

    getNext();
  }, [searchParams]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    setLoading(true);
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        router.push(next || "/dashboard");
        router.refresh(); // Update middleware/server state awareness
      } else {
        setError(data.message || "Invalid email or password");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex rounded-4xl items-center justify-center min-h-screen px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="bg-white shadow-sm rounded-lg p-8">
          <div className="text-center w-full flex flex-col mb-6 items-center">
            <h2 className="mt-6 text-1xl font-semibold text-gray-900">
              Sign in
            </h2>
            <p className="text-sm text-center w-3/4 text-gray-500 mt-2">
              Access your dashboard and continue your preparation
            </p>
          </div>
          {error && (
            <div className="bg-red-100 text-red-700 p-2 rounded text-sm mb-4">
              {error}
            </div>
          )}

          {/* Email/Password Form */}
          <form className="space-y-4" onSubmit={handleEmailLogin}>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 pl-4 text-gray-700 block w-full px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div className="text-sm text-right">
              <a
                href="/forgot-password"
                className="font-medium text-indigo-600 hover:text-indigo-500"
              >
                Forgot your password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-1.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-gray-700 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>{loading ? "Signing in..." : "Continue"}</span>
              {!loading && (
                <AiFillCaretRight className="text-base leading-none" />
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <a
              href="/sign-up"
              className="font-medium text-indigo-600 hover:text-indigo-500"
            >
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
