"use client";

import { useState } from "react";
import { useStudentStore } from "@/store/studentStore";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginStudentPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { setStudent } = useStudentStore();

  const router = useRouter();

  const loginAdmin = async () => {
    if (!email.trim() || !password.trim()) {
      alert("Enter registration number and Password");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
        return;
      }
      // IMPORTANT: store login session in localStorage or cookie
      localStorage.setItem("student", JSON.stringify(data));
      setStudent(data);
      alert("Login successful");
      router.push("/take-exam");
    } catch (e) {
      console.error(e);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Login Admin</h1>
        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          {/* email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              email
            </label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your registration email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Enter your password *
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your password"
            />
          </div>
          <div className="mt-8 text-right">
            <p className="font-medium">
              dont have an account
              <Link className="text-blue-400" href={"/register-student"}>
                {"  "}Register
              </Link>
            </p>
          </div>
          <button
            onClick={loginAdmin}
            className="w-full mt-6 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white px-6 py-3 rounded-md font-medium transition-colors"
          >
            {loading ? "logging You in..." : "Login"}
          </button>
        </div>
      </div>
    </div>
  );
}
