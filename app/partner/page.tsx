// app/affiliate/signup/page.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  FiUser,
  FiMail,
  FiLock,
  FiPhone,
  FiCreditCard,
  FiTag,
  FiChevronRight,
  FiChevronLeft,
  FiCheckCircle,
} from "react-icons/fi";
import { useRouter } from "next/navigation";
import { FiSearch, FiChevronDown, FiCheck } from "react-icons/fi";
import { Alert } from "@/components/Alert";

interface Bank {
  id: number;
  name: string;
  code: string;
}

interface BankSelectProps {
  value: string;
  onChange: (value: string) => void;
  banks: Bank[];
}

export default function AffiliateSignupPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form states
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acctNo, setAcctNo] = useState("");
  const [bankName, setBankName] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [acctName, setAcctName] = useState("");
  const [banks, setBanks] = useState<Bank[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [bankCode, setBankCode] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [errMsg, setErrMsg] = useState("");

  const router = useRouter();

  useEffect(() => {
    // Fetch user data from an API endpoint that reads the cookie
    const fetchUser = async () => {
      try {
        const response = await fetch("/api/affiliate/me");
        if (response.ok) {
          router.push("/affiliate/dashboard");
          return;
        }
        const data = await response.json();
        // setUser(data.user);
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const fetchBanks = async () => {
    const res = await fetch("/api/affiliate/banks", {
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();
    setBanks(data.data);
  };

  const fetchBankName = async () => {
    try {
      // TODO: wire to your signup endpoint
      const res = await fetch("/api/affiliate/getBankNam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          acctNo,
          bankCode,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setAcctName(data.data.account_name);
      } else {
        setAcctName("");
      }
    } catch (err: any) {
      alert("Unable to create account");
    } finally {
      setLoading(false);
    }
  };

  const signUp = async () => {
    setLoading(true);
    try {
      // TODO: wire to your signup endpoint
      const res = await fetch("/api/affiliate/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone: phoneNumber,
          password,
          acctNo,
          bankName,
          acctName,
          couponCode,
          bankCode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrMsg(data.message);
        return;
      }
      router.push("/partner/dashboard");
    } catch (err: any) {
      alert("Unable to create account");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanks();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (acctNo.length === 10 && bankCode) {
      fetchBankName();
    }
  }, [acctNo]);

  // Filter banks based on search
  const filteredBanks = banks.filter((bank) =>
    bank.name.toLowerCase().includes(search.toLowerCase()),
  );

  // Get selected bank name
  const selectedBank = banks.find((bank) => bank.name === bankName);

  const steps = [
    { number: 1, title: "Personal Info", completed: false },
    { number: 2, title: "Bank Details", completed: false },
    { number: 3, title: "Create Coupon", completed: false },
  ];

  const handleNext = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const handlePrevious = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    // Handle form submission
    console.log({
      firstName,
      lastName,
      phoneNumber,
      email,
      password,
      acctNo,
      bankName,
      couponCode,
    });
    // Simulate API call
    setTimeout(() => setLoading(false), 1500);
  };

  return (
    <div className="min-h-screen bg-[#0A0C10] py-12 px-4 sm:px-6 lg:px-8">
      {errMsg && (
        <Alert
          type="error"
          message={errMsg}
          id={1}
          onClose={() => setErrMsg("")}
        />
      )}
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3E6AE1] to-[#2D4EC0] shadow-lg shadow-[#3E6AE1]/20 mb-4">
            <FiUser className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Become a partner
          </h1>
          <p className="text-gray-400">
            Join our affiliate program and start earning commissions
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            {/* Progress Bar Background */}
            <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-800 -translate-y-1/2" />

            {/* Active Progress Bar */}
            <div
              className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-[#3E6AE1] to-[#3EE1B6] -translate-y-1/2 transition-all duration-300"
              style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
            />

            {/* Step Indicators */}
            {steps.map((step) => (
              <div
                key={step.number}
                className="relative z-10 flex flex-col items-center"
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    step.number <= currentStep
                      ? "bg-[#3E6AE1] border-[#3E6AE1] text-white"
                      : "bg-[#14171C] border-gray-700 text-gray-500"
                  }`}
                >
                  {step.number < currentStep ? (
                    <FiCheckCircle className="w-5 h-5" />
                  ) : (
                    step.number
                  )}
                </div>
                <span
                  className={`text-xs mt-2 ${
                    step.number <= currentStep
                      ? "text-[#3E6AE1]"
                      : "text-gray-600"
                  }`}
                >
                  {step.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6 md:p-8">
          {/* Step 1: Personal Info */}
          {currentStep === 1 && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-[#3E6AE1]/20 flex items-center justify-center text-[#3E6AE1]">
                  1
                </span>
                Personal Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* First Name */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <FiUser className="w-4 h-4 text-gray-500" />
                    First Name
                  </label>
                  <input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full h-12 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 text-white placeholder-gray-600 focus:border-[#3E6AE1] focus:outline-none focus:ring-2 focus:ring-[#3E6AE1]/20 transition-all"
                    placeholder="John"
                  />
                </div>

                {/* Last Name */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                    <FiUser className="w-4 h-4 text-gray-500" />
                    Last Name
                  </label>
                  <input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full h-12 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 text-white placeholder-gray-600 focus:border-[#3E6AE1] focus:outline-none focus:ring-2 focus:ring-[#3E6AE1]/20 transition-all"
                    placeholder="Doe"
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  <FiPhone className="w-4 h-4 text-gray-500" />
                  Phone Number
                </label>
                <input
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full h-12 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 text-white placeholder-gray-600 focus:border-[#3E6AE1] focus:outline-none focus:ring-2 focus:ring-[#3E6AE1]/20 transition-all"
                  placeholder="+234 800 000 0000"
                  type="tel"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  <FiMail className="w-4 h-4 text-gray-500" />
                  Email Address
                </label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 text-white placeholder-gray-600 focus:border-[#3E6AE1] focus:outline-none focus:ring-2 focus:ring-[#3E6AE1]/20 transition-all"
                  placeholder="john@example.com"
                  type="email"
                />
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  <FiLock className="w-4 h-4 text-gray-500" />
                  Password
                </label>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 text-white placeholder-gray-600 focus:border-[#3E6AE1] focus:outline-none focus:ring-2 focus:ring-[#3E6AE1]/20 transition-all"
                  placeholder="Create a password"
                  type="password"
                />
                <p className="text-xs text-gray-600 mt-1">
                  Must be at least 8 characters
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Bank Info */}
          {currentStep === 2 && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-[#3E6AE1]/20 flex items-center justify-center text-[#3E6AE1]">
                  2
                </span>
                Bank Information
              </h2>

              <div className="p-5 bg-[#0A0C10] rounded-xl border border-gray-800/50 mb-5">
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <FiCreditCard className="w-4 h-4 text-[#3E6AE1]" />
                  We'll send your commission payouts to this account
                </p>
              </div>

              {/* Bank Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  Bank Name
                </label>

                {loading ? (
                  <div className="w-full h-12 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 flex items-center text-gray-500">
                    Loading banks...
                  </div>
                ) : (
                  <div className="relative w-full" ref={dropdownRef}>
                    {/* Dropdown Trigger */}
                    <button
                      type="button"
                      onClick={() => setIsOpen(!isOpen)}
                      className="w-full h-12 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 text-left text-white placeholder-gray-600 focus:border-[#3E6AE1] focus:outline-none focus:ring-2 focus:ring-[#3E6AE1]/20 transition-all flex items-center justify-between"
                    >
                      <span
                        className={bankName ? "text-white" : "text-gray-600"}
                      >
                        {selectedBank?.name || "Select your bank"}
                      </span>
                      <FiChevronDown
                        className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                          isOpen ? "transform rotate-180" : ""
                        }`}
                      />
                    </button>

                    {/* Dropdown Menu */}
                    {isOpen && (
                      <div className="absolute z-50 w-full mt-2 bg-[#14171C] border border-gray-800 rounded-xl shadow-2xl overflow-hidden">
                        {/* Search Input */}
                        <div className="p-3 border-b border-gray-800">
                          <div className="relative">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                              type="text"
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                              placeholder="Search banks..."
                              className="w-full h-10 bg-[#0A0C10] border border-gray-800 rounded-lg pl-9 pr-4 text-white placeholder-gray-600 focus:border-[#3E6AE1] focus:outline-none focus:ring-2 focus:ring-[#3E6AE1]/20 transition-all text-sm"
                              autoFocus
                            />
                          </div>
                        </div>

                        {/* Banks List */}
                        <div className="max-h-60 overflow-y-auto">
                          {filteredBanks.length > 0 ? (
                            filteredBanks.map((bank) => (
                              <button
                                key={bank.id}
                                type="button"
                                onClick={() => {
                                  setBankName(bank.name);
                                  setIsOpen(false);
                                  setBankCode(bank.code);
                                  setSearch("");
                                }}
                                className="w-full px-4 py-3 text-left hover:bg-[#1E2128] transition-colors flex items-center justify-between group"
                              >
                                <div>
                                  <span className="text-white text-sm">
                                    {bank.name}
                                  </span>
                                  <span className="text-gray-600 text-xs ml-2">
                                    ({bank.code})
                                  </span>
                                </div>
                                {bankName === bank.name && (
                                  <FiCheck className="w-4 h-4 text-[#3EE1B6]" />
                                )}
                              </button>
                            ))
                          ) : (
                            <div className="px-4 py-8 text-center text-gray-500 text-sm">
                              No banks found matching "{search}"
                            </div>
                          )}
                        </div>

                        {/* Results Count */}
                        <div className="px-4 py-2 bg-[#0A0C10] border-t border-gray-800 text-xs text-gray-600">
                          {filteredBanks.length} banks found
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Account Number */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  Account Number
                </label>
                <input
                  value={acctNo}
                  onChange={(e) => setAcctNo(e.target.value.replace(/\D/g, ""))}
                  className="w-full h-12 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 text-white placeholder-gray-600 focus:border-[#3E6AE1] focus:outline-none focus:ring-2 focus:ring-[#3E6AE1]/20 transition-all"
                  placeholder="10-digit account number"
                  maxLength={10}
                  type="text"
                />
              </div>

              {/* Account Name Preview (would be fetched from API) */}
              {acctNo && acctNo.length === 10 && acctName && (
                <div className="p-3 bg-[#3EE1B6]/10 border border-[#3EE1B6]/20 rounded-lg">
                  <p className="text-sm text-[#3EE1B6] flex items-center gap-2">
                    <FiCheckCircle className="w-4 h-4" />
                    Account verified: {acctName}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Create Coupon */}
          {currentStep === 3 && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-[#3E6AE1]/20 flex items-center justify-center text-[#3E6AE1]">
                  3
                </span>
                Create Your Coupon Code
              </h2>

              <div className="p-5 bg-gradient-to-r from-[#3E6AE1]/10 to-transparent rounded-xl border border-[#3E6AE1]/20 mb-5">
                <p className="text-sm text-gray-300">
                  This code will be used to track your referrals. Share it with
                  friends and earn commission on every sale!
                </p>
              </div>

              {/* Coupon Code */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                  <FiTag className="w-4 h-4 text-gray-500" />
                  Your Affiliate Code
                </label>
                <div className="relative">
                  <input
                    value={couponCode}
                    onChange={(e) =>
                      setCouponCode(
                        e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""),
                      )
                    }
                    className="w-full h-14 bg-[#0A0C10] border-2 border-[#3E6AE1] rounded-xl px-4 text-white placeholder-gray-600 focus:outline-none text-lg font-mono uppercase tracking-wider"
                    placeholder="JOHN10"
                    maxLength={10}
                  />
                  <button
                    onClick={() => navigator.clipboard.writeText(couponCode)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 bg-[#3E6AE1] text-white text-xs font-medium rounded-lg hover:bg-[#2D4EC0] transition-colors"
                  >
                    Generate
                  </button>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Use 3-10 characters, letters and numbers only
                </p>
              </div>

              {/* Preview Card */}
              {couponCode && (
                <div className="mt-6 p-5 bg-gradient-to-br from-[#14171C] to-[#0A0C10] rounded-xl border border-gray-800">
                  <p className="text-sm text-gray-400 mb-3">Preview:</p>
                  <div className="flex items-center justify-between p-4 bg-[#0A0C10] rounded-lg border border-dashed border-[#3E6AE1]">
                    <div>
                      <span className="text-xs text-gray-500">YOUR CODE</span>
                      <p className="text-2xl font-bold text-white font-mono">
                        {couponCode}
                      </p>
                    </div>
                    <div className="px-3 py-1 bg-[#3E6AE1] rounded-full text-xs text-white">
                      18% OFF
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 mt-3">
                    Share this code with friends. You earn 20% commission on
                    every sale.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-800">
            <Button
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className={`px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all ${
                currentStep === 1
                  ? "bg-gray-800 text-gray-500 cursor-not-allowed"
                  : "bg-[#14171C] text-white hover:bg-gray-700 border border-gray-700"
              }`}
            >
              <FiChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            {currentStep < 3 ? (
              <Button
                disabled={
                  currentStep === 2 && (!acctName || acctNo.length !== 10)
                    ? true
                    : false
                }
                onClick={handleNext}
                className="px-6 py-3 bg-gradient-to-r from-[#3E6AE1] to-[#2D4EC0] hover:from-[#2D4EC0] hover:to-[#1E3A8A] text-white font-medium rounded-xl flex items-center gap-2 transition-all transform hover:scale-105"
              >
                Next
                <FiChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={signUp}
                disabled={loading}
                className="relative px-8 py-3 bg-gradient-to-r from-[#3EE1B6] to-[#2D9C8A] hover:from-[#2D9C8A] hover:to-[#1E7A6A] text-white font-medium rounded-xl flex items-center gap-2 transition-all transform hover:scale-105 disabled:opacity-50 overflow-hidden group"
              >
                {loading ? (
                  <>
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
                    Creating Account...
                  </>
                ) : (
                  <>
                    Complete Signup
                    <FiChevronRight className="w-4 h-4" />
                  </>
                )}
                <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </Button>
            )}
          </div>
        </div>

        {/* Login Link */}
        <p className="text-center mt-6 text-sm text-gray-600">
          Already have an affiliate account?{" "}
          <Link
            href="/affiliate/login"
            className="text-[#3E6AE1] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
