"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CLASSES } from "@/utils/types"; // keep using your constants
import { generateRegNumber } from "@/utils/helpers";
import Link from "next/link";

export default function RegisterStudentPage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [studentClass, setStudentClass] = useState("JSS1");
  const [pin, setPin] = useState("");
  const [email, setEmail] = useState("");
  const [passkey, setPasskey] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [phoneNo, setPhoneNo] = useState("");

  const canSubmit =
    firstName.trim() &&
    lastName.trim() &&
    studentClass.trim() &&
    pin.trim() &&
    confirmPin.trim();

  const registerAdmin = async () => {
    if (pin !== confirmPin) {
      alert("PINs do not match");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/admin/register", {
        method: "POST",
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phoneNo,
          passkey,
          pin,
        }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message);
        return;
      } else {
        alert(`Admin Account created`);
      }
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
        <h1 className="text-3xl font-bold text-gray-900 mb-8"></h1>

        <div className="bg-white rounded-lg shadow-md p-6 space-y-4">
          {/* Surname */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Surname *
            </label>
            <input
              required
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your surname"
            />
          </div>

          {/* First name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              First Name *
            </label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your first name"
            />
          </div>

          {/* Email name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your email domain"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number *
            </label>
            <input
              type="tel"
              required
              value={phoneNo}
              onChange={(e) => setPhoneNo(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter your phone number"
            />
          </div>

          {/* Passkey */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Passkey *
            </label>
            <input
              type="text"
              value={passkey}
              onChange={(e) => setPasskey(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter Admin Passkey"
              required
            />
          </div>

          {/* Password */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password *
              </label>
              <input
                type="password"
                value={pin}
                required
                minLength={5}
                onChange={(e) => {
                  setPin(e.target.value);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g JohnDoe123"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password *
              </label>
              <input
                type="password"
                value={confirmPin}
                minLength={5}
                required
                onChange={(e) => {
                  setConfirmPin(e.target.value);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g JohnDoe123"
              />
            </div>
          </div>
          <div className="mt-8 text-right">
            <p className="font-medium">
              already have an account
              <Link className="text-blue-400" href={"/login-student"}>
                {"  "}Login
              </Link>
            </p>
          </div>

          <button
            disabled={
              !firstName ||
              !lastName ||
              !email ||
              !passkey ||
              !phoneNo ||
              !pin ||
              !confirmPin
            }
            onClick={registerAdmin}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white px-6 py-3 rounded-md font-medium transition-colors"
          >
            {loading ? "Registering..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
