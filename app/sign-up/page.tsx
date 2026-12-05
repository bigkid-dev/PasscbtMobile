"use client";

import { useState, useEffect } from "react";
import { FcGoogle } from "react-icons/fc";
import { AiFillCaretRight } from "react-icons/ai";
import { LuChevronsUpDown } from "react-icons/lu";
import { useRouter } from "next/navigation";

const Loader = () => {
  return (
    <div className="h-6 w-6 rounded-full animate-spin  border-2 border-emerald-400 border-t-emerald-400/30"></div>
  );
};

export default function SignupPage() {
  const [error, setError] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState(""); // ✅ added
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [savedPlan, setSavedPlan] = useState<string | null>(null);
  const [savedPeriod, setSavedPeriod] = useState<string | null>(null);

  const router = useRouter();

  const handleGoogleSignup = async () => {
    // TODO: wire to your Google OAuth signup endpoint
  };

  useEffect(() => {
    const plan = localStorage.getItem("selectedPlan");
    const period = localStorage.getItem("selectedPeriod");

    setSavedPlan(plan);
    setSavedPeriod(period);
  }, []);

  const handleEmailSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    setLoading(true);
    e.preventDefault();
    setError("");

    try {
      // TODO: wire to your signup endpoint
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          password,
          plan: savedPlan,
          period: savedPeriod,
        }),
      });
      if (res.ok) {
        router.push("/onboarding");
      } else {
        const data = await res.json();
        setError(data.message);
      }
    } catch (err: any) {
      setError(err?.message ?? "Unable to create account");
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
              Sign up
            </h2>
            <p className="text-sm text-center w-3/4 text-gray-500 mt-2">
              Create your account to access your dashboard and start preparing
            </p>
          </div>

          {error && (
            <div className="bg-red-100 text-red-700 p-2 rounded text-sm mb-4">
              {error}
            </div>
          )}

          {/* Social Buttons */}
          {/* <button
            type="button"
            onClick={handleGoogleSignup}
            className="w-full inline-flex gap-2 justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <FcGoogle />
            Sign up with Google
          </button> */}

          {/* <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or</span>
            </div>
          </div> */}

          {/* Signup Form */}
          <form className="space-y-4" onSubmit={handleEmailSignup}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  First name
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="mt-1 block font-light text-sm text-gray-700 w-full px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Last name
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="mt-1 block font-light text-sm text-gray-700 w-full px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block font-light text-sm text-gray-700 w-full px-3 py-1 border  border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* ✅ Phone number field */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Phone number
              </label>
              <div className="mt-1 flex w-full border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                <div className="text-gray-700 cursor-pointer pl-2 flex items-center rounded hover:bg-gray-200 text-sm w-1/5">
                  NG{" "}
                  <span>
                    <LuChevronsUpDown />
                  </span>
                </div>
                <span className="text-gray-700 flex items-center text-sm w-1/5">
                  +234
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter your Phone Number"
                  inputMode="tel"
                  autoComplete="tel"
                  className="block my-2 w-full px-3 text-gray-700 text-sm  rounded-md  focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <p className="mt-1 text-xs text-gray-500">
                Include country code (e.g. +234…).
              </p>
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
                className="mt-1 block font-light text-sm text-gray-700 w-full px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                Use at least 8 characters (mix letters + numbers is better).
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 block font-light text-sm text-gray-700 w-full px-3 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
              {password !== confirmPassword && (
                <p className="mt-1 text-xs text-red-300">
                  password do not match.
                </p>
              )}
            </div>

            <button
              disabled={
                !email ||
                !firstName ||
                !lastName ||
                !phone ||
                !password ||
                !confirmPassword ||
                !(password === confirmPassword)
              }
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-1.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-gray-700 hover:bg-gray-800"
            >
              {loading ? (
                <Loader />
              ) : (
                <>
                  <span>Create account</span>
                  <AiFillCaretRight className="text-base leading-none" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <a
              href="/login"
              className="font-medium text-indigo-600 hover:text-indigo-500"
            >
              Sign in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
