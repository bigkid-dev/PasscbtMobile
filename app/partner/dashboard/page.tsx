// app/affiliate/dashboard/page.tsx
"use client";

import { useState, useEffect } from "react";
import {
  FiDollarSign,
  FiUsers,
  FiCopy,
  FiExternalLink,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiTrendingUp,
  FiDownload,
  FiEye,
} from "react-icons/fi";

// Types
interface Affiliate {
  firstName: string;
  lastName: string;
  email: string;
  acctBalance: number;
  sales: number;
  couponCode: string;
  couponExpired: boolean;
  acctNo: string;
  bankName: string;
  acctName: string;
  createdAt: string;
}

interface userInfoType {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  acctBalance: number;
  sales: number;
  couponCode: string;
  acctName: string;
  acctNo: string;
  bankName: string;
  pendingAmount: number;
  transactions: TransactionNew[];
}

interface TransactionNew {
  id: string;
  customerName: string;
  productName: string;
  createdAt: string;
  type: "Subscribe" | "withdrawal";
  isPending?: boolean;
  amount?: number;
  hasPaid: boolean;
}

interface Transaction {
  id: string;
  date: string;
  amount: number;
  type: "commission" | "withdrawal";
  status: "completed" | "pending" | "failed";
  customer: string;
  product: string;
}

interface RecentSale {
  name: string;
  amount: number;
  date: string;
  status: "completed" | "pending" | "failed";
}

// Mock data with proper typing
const mockAffiliate: Affiliate = {
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  acctBalance: 12500.75,
  sales: 47,
  couponCode: "JOHN20",
  couponExpired: false,
  acctNo: "0123456789",
  bankName: "GTBank",
  acctName: "JOHN DOE",
  createdAt: "2024-01-15",
};

const mockTransactions: Transaction[] = [
  {
    id: "1",
    date: "2024-03-15",
    amount: 2500,
    type: "commission",
    status: "completed",
    customer: "Michael A.",
    product: "Premium Plan",
  },
  {
    id: "2",
    date: "2024-03-14",
    amount: 1800,
    type: "commission",
    status: "completed",
    customer: "Sarah O.",
    product: "Annual Subscription",
  },
  {
    id: "3",
    date: "2024-03-12",
    amount: 3500,
    type: "commission",
    status: "pending",
    customer: "David K.",
    product: "Premium Plan",
  },
  {
    id: "4",
    date: "2024-03-10",
    amount: 1200,
    type: "withdrawal",
    status: "completed",
    customer: "Self",
    product: "Withdrawal",
  },
  {
    id: "5",
    date: "2024-03-08",
    amount: 2200,
    type: "commission",
    status: "completed",
    customer: "Grace E.",
    product: "Study Bundle",
  },
  {
    id: "6",
    date: "2024-03-05",
    amount: 3000,
    type: "commission",
    status: "completed",
    customer: "Peter O.",
    product: "Premium Plan",
  },
  {
    id: "7",
    date: "2024-03-03",
    amount: 950,
    type: "commission",
    status: "failed",
    customer: "Blessing U.",
    product: "Mini Plan",
  },
  {
    id: "8",
    date: "2024-03-01",
    amount: 5000,
    type: "withdrawal",
    status: "completed",
    customer: "Self",
    product: "Withdrawal",
  },
  {
    id: "9",
    date: "2024-02-28",
    amount: 1650,
    type: "commission",
    status: "completed",
    customer: "Chidi N.",
    product: "Monthly Plan",
  },
  {
    id: "10",
    date: "2024-02-25",
    amount: 2800,
    type: "commission",
    status: "pending",
    customer: "Amara T.",
    product: "Annual Subscription",
  },
];

const mockRecentSales: RecentSale[] = [
  {
    name: "Michael A.",
    amount: 2500,
    date: "2 hours ago",
    status: "completed",
  },
  { name: "Sarah O.", amount: 1800, date: "1 day ago", status: "completed" },
  { name: "David K.", amount: 3500, date: "3 days ago", status: "pending" },
  { name: "Grace E.", amount: 2200, date: "1 week ago", status: "completed" },
  { name: "Peter O.", amount: 3000, date: "1 week ago", status: "completed" },
];

export default function AffiliateDashboardPage() {
  const [showWithdrawModal, setShowWithdrawModal] = useState<boolean>(false);
  const [withdrawAmount, setWithdrawAmount] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [selectedPeriod, setSelectedPeriod] = useState<string>("month");
  const [affiliate, setAffiliate] = useState<Affiliate>(mockAffiliate);
  const [transactions, setTransactions] =
    useState<Transaction[]>(mockTransactions);
  const [recentSales, setRecentSales] = useState<RecentSale[]>(mockRecentSales);
  const [pagination, setPagination] = useState(1);
  const [affiliateData, setAffiliateData] = useState();
  const [stats, setStats] = useState();
  const [quickStats, setQuickStats] = useState();
  const [userInfo, setUserInfo] = useState<userInfoType | null>(null);

  // Derived stats with proper typing
  const totalEarnings: number = transactions
    .filter(
      (t: Transaction) => t.type === "commission" && t.status === "completed",
    )
    .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

  const pendingEarnings: number = transactions
    .filter(
      (t: Transaction) => t.type === "commission" && t.status === "pending",
    )
    .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

  const totalWithdrawn: number = transactions
    .filter(
      (t: Transaction) => t.type === "withdrawal" && t.status === "completed",
    )
    .reduce((sum: number, t: Transaction) => sum + t.amount, 0);

  const copyToClipboard = (): void => {
    navigator.clipboard.writeText(userInfo?.couponCode!);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyLinkToClipboard = (): void => {
    navigator.clipboard.writeText(
      `www.passcbt.com/pricing?affl=${userInfo?.couponCode!}`,
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWithdraw = (): void => {
    if (withdrawAmount) {
      alert(`Withdrawal of ₦${withdrawAmount} requested`);
      setShowWithdrawModal(false);
      setWithdrawAmount("");
    }
  };

  const getStatusColor = (status: TransactionNew["hasPaid"]): string => {
    switch (status) {
      case true:
        return "bg-green-500/20 text-green-400";
      case false:
        return "bg-yellow-500/20 text-yellow-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  const getStatusIcon = (status: TransactionNew["hasPaid"]) => {
    switch (status) {
      case true:
        return <FiCheckCircle className="w-3 h-3" />;
      case false:
        return <FiClock className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const fetchUserInfo = async () => {
    try {
      const response = await fetch("/api/affiliate/me");
      const data = await response.json();
      setUserInfo(data.user);
      // Update your state with real data
      console.log(data, "affiliate");
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  // In your dashboard component
  useEffect(() => {
    fetchUserInfo();
    const fetchDashboardData = async () => {
      try {
        const response = await fetch("/api/affiliate/dashboard");
        const data = await response.json();

        // Update your state with real data
        setAffiliateData(data.affiliate);
        setStats(data.stats);
        setRecentSales(data.recentSales);
        setQuickStats(data.quickStats);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    };

    fetchDashboardData();
  }, []);

  // For transactions with filters
  const fetchTransactions = async (period: string, page: number) => {
    const response = await fetch(
      `/api/affiliate/transactions?period=${period}&page=${page}`,
    );
    const data = await response.json();
    setTransactions(data.transactions);
    setPagination(data.pagination);
  };

  return (
    <div className="min-h-screen bg-[#0A0C10] text-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header with Withdraw Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Affiliate Dashboard
            </h1>
            <p className="text-gray-400 mt-1">
              Welcome back, {userInfo && userInfo.firstName}! 👋
            </p>
          </div>

          {/* <button
            onClick={() => setShowWithdrawModal(true)}
            className="px-6 py-3 bg-gradient-to-r from-[#3EE1B6] to-[#2D9C8A] hover:from-[#2D9C8A] hover:to-[#1E7A6A] text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105 shadow-lg shadow-[#3EE1B6]/20"
          >
            <FiDollarSign className="w-5 h-5" />
            Withdraw Funds
          </button> */}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {/* Balance Card */}
          <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#3E6AE1]/20 flex items-center justify-center">
                <FiDollarSign className="w-6 h-6 text-[#3E6AE1]" />
              </div>
              <span className="text-xs text-gray-500">Available</span>
            </div>
            <p className="text-2xl font-bold text-white">
              ₦{userInfo && userInfo.acctBalance! | 0}{" "}
            </p>
            <p className="text-sm text-gray-400 mt-1">Total Paid</p>
          </div>

          {/* Total Earnings */}
          <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#3EE1B6]/20 flex items-center justify-center">
                <FiTrendingUp className="w-6 h-6 text-[#3EE1B6]" />
              </div>
              <span className="text-xs text-gray-500">Lifetime</span>
            </div>
            <p className="text-2xl font-bold text-white">
              ₦{userInfo && userInfo.acctBalance! | 0}{" "}
            </p>
            <p className="text-sm text-gray-400 mt-1">Total Earnings</p>
          </div>

          {/* Pending Earnings */}
          <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#FF9800]/20 flex items-center justify-center">
                <FiClock className="w-6 h-6 text-[#FF9800]" />
              </div>
              <span className="text-xs text-gray-500">Pending</span>
            </div>
            <p className="text-2xl font-bold text-white">
              ₦{userInfo?.pendingAmount! || 0}
            </p>
            <p className="text-sm text-gray-400 mt-1">Pending Approval</p>
          </div>

          {/* Total Sales */}
          <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-[#E14E3E]/20 flex items-center justify-center">
                <FiUsers className="w-6 h-6 text-[#E14E3E]" />
              </div>
              <span className="text-xs text-gray-500">Referrals</span>
            </div>
            <p className="text-2xl font-bold text-white">
              {userInfo?.sales! | 0}
            </p>
            <p className="text-sm text-gray-400 mt-1">Total Sales</p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            {/* Coupon Code Card */}
            <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white">
                  Your Affiliate Code
                </h2>
                <span
                  className={`px-3 py-1 text-xs font-medium rounded-full ${
                    affiliate.couponExpired
                      ? "bg-red-500/20 text-red-400"
                      : "bg-green-500/20 text-green-400"
                  }`}
                ></span>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <input
                      readOnly
                      value={userInfo ? userInfo.couponCode : ""}
                      className="w-full h-14 bg-[#0A0C10] border-2 border-[#3E6AE1] rounded-xl px-4 text-white font-mono text-xl tracking-wider"
                    />
                    <button
                      onClick={copyToClipboard}
                      className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 bg-[#3E6AE1] text-white text-sm font-medium rounded-lg hover:bg-[#2D4EC0] transition-colors flex items-center gap-2"
                    >
                      {copied ? (
                        <>
                          <FiCheckCircle className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <FiCopy className="w-4 h-4" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <button
                  onClick={copyLinkToClipboard}
                  className="px-6 py-3 bg-[#0A0C10] border border-gray-700 rounded-xl text-gray-300 hover:text-white hover:border-[#3E6AE1] transition-all flex items-center justify-center gap-2"
                >
                  <FiExternalLink className="w-5 h-5" />
                  Copy Link
                </button>
              </div>

              <p className="text-sm text-gray-500 mt-4">
                Share this code with friends. They get 1000 off, you earn 18%
                commission on every sale.
              </p>
            </div>

            {/* Bank Details Card */}
            <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">
                Bank Account Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Account Name</p>
                  <p className="text-white font-medium">
                    {userInfo ? userInfo.acctName : ""}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Account Number</p>
                  <p className="text-white font-medium">
                    {userInfo ? userInfo.acctNo : ""}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Bank Name</p>
                  <p className="text-white font-medium">
                    {userInfo?.bankName!}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-800">
                <p className="text-xs text-gray-600">
                  Member since{" "}
                  {new Date(affiliate.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            {/* Transaction History */}
            <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-white">
                  Transaction History
                </h2>
                <div className="flex items-center gap-2">
                  <select
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className="bg-[#0A0C10] border border-gray-800 rounded-lg px-3 py-2 text-sm text-gray-300 focus:border-[#3E6AE1] focus:outline-none"
                  >
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                    <option value="year">This Year</option>
                    <option value="all">All Time</option>
                  </select>
                  <button className="p-2 bg-[#0A0C10] border border-gray-800 rounded-lg text-gray-400 hover:text-white">
                    <FiDownload className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 border-b border-gray-800">
                      <th className="pb-3 font-medium">Date</th>
                      <th className="pb-3 font-medium">Customer</th>
                      <th className="pb-3 font-medium">Product</th>
                      <th className="pb-3 font-medium">Amount</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {userInfo &&
                      userInfo.transactions.map((tx) => (
                        <tr key={tx.id} className="text-sm">
                          <td className="py-3 text-gray-400">
                            {new Date(tx.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </td>
                          <td className="py-3 text-white">{tx.customerName}</td>
                          <td className="py-3 text-gray-300">
                            {tx.productName}
                          </td>
                          <td className="py-3 text-white font-medium">
                            ₦{tx.amount!.toLocaleString()}
                          </td>
                          <td className="py-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${getStatusColor(tx.hasPaid)}`}
                            >
                              {getStatusIcon(tx.hasPaid)}
                              {tx.hasPaid}
                            </span>
                          </td>
                          <td className="py-3">
                            <button className="text-gray-500 hover:text-[#3E6AE1]">
                              <FiEye className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

              <button className="w-full mt-4 py-3 text-center text-sm text-[#3E6AE1] hover:text-[#2D4EC0] transition-colors">
                View All Transactions →
              </button>
            </div>
          </div>

          {/* Right Column - 1/3 width */}
          <div className="space-y-6">
            {/* Recent Sales */}
            <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">
                Recent Sales
              </h2>

              <div className="space-y-4">
                {/* {recentSales.map((sale, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between"
                  >
                    <div>
                      <p className="text-white font-medium">{sale.name}</p>
                      <p className="text-xs text-gray-500">{sale.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-medium">
                        ₦{sale.amount.toLocaleString()}
                      </p>
                      <span
                        className={`text-xs ${
                          sale.status === "completed"
                            ? "text-green-400"
                            : sale.status === "pending"
                              ? "text-yellow-400"
                              : "text-red-400"
                        }`}
                      >
                        {sale.status}
                      </span>
                    </div>
                  </div>
                ))} */}
              </div>
            </div>

            {/* Earnings Summary */}
            <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">
                Earnings Summary
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Paid Commission</span>
                  <span className="text-white font-medium">
                    ₦{userInfo?.acctBalance! || 0}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Pending commission</span>
                  <span className="text-yellow-400 font-medium">
                    ₦{userInfo?.pendingAmount! || 0}
                  </span>
                </div>
                <div className="border-t border-gray-800 pt-3 mt-1">
                  <div className="flex justify-between">
                    <span className="text-gray-300 font-medium">
                      Total Expected Earnings
                    </span>
                    <span className="text-xl font-bold text-white">
                      ₦
                      {(userInfo?.pendingAmount! || 0) +
                        (userInfo?.acctBalance! || 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-[#14171C] rounded-2xl border border-gray-800/50 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">
                Quick Stats
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-[#0A0C10] rounded-xl">
                  <p className="text-2xl font-bold text-white">
                    {userInfo?.sales! || 0}
                  </p>
                  <p className="text-xs text-gray-500">Total Sales</p>
                </div>
                <div className="text-center p-3 bg-[#0A0C10] rounded-xl">
                  <p className="text-2xl font-bold text-white">17%</p>
                  <p className="text-xs text-gray-500">Commission</p>
                </div>
                <div className="text-center p-3 bg-[#0A0C10] rounded-xl">
                  <p className="text-2xl font-bold text-white">8</p>
                  <p className="text-xs text-gray-500">This Month</p>
                </div>
                <div className="text-center p-3 bg-[#0A0C10] rounded-xl">
                  <p className="text-2xl font-bold text-white">
                    ₦
                    {((userInfo?.acctBalance! || 0) / (userInfo?.sales! || 0)) |
                      0}
                  </p>
                  <p className="text-xs text-gray-500">Avg. Sale</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Withdrawal Modal */}
        {showWithdrawModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-[#14171C] rounded-2xl border border-gray-800 max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-white mb-2">
                Withdraw Funds
              </h3>
              <p className="text-sm text-gray-400 mb-6">
                Enter amount to withdraw to your bank account
              </p>

              <div className="mb-6">
                <label className="text-sm text-gray-300 block mb-2">
                  Amount (₦)
                </label>
                <input
                  type="number"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full h-14 bg-[#0A0C10] border border-gray-800 rounded-xl px-4 text-white text-2xl font-bold focus:border-[#3E6AE1] focus:outline-none"
                />
                <p className="text-xs text-gray-600 mt-2">
                  Available balance: ₦{affiliate.acctBalance.toLocaleString()}
                </p>
              </div>

              <div className="bg-[#0A0C10] rounded-xl p-4 mb-6">
                <p className="text-xs text-gray-500 mb-2">Will be sent to:</p>
                <p className="text-white font-medium">{affiliate.acctName}</p>
                <p className="text-sm text-gray-400">
                  {affiliate.acctNo} • {affiliate.bankName}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowWithdrawModal(false)}
                  className="flex-1 py-3 bg-[#0A0C10] border border-gray-700 rounded-xl text-gray-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  onClick={handleWithdraw}
                  disabled={!withdrawAmount || Number(withdrawAmount) <= 0}
                  className="flex-1 py-3 bg-gradient-to-r from-[#3EE1B6] to-[#2D9C8A] text-white rounded-xl font-medium hover:from-[#2D9C8A] hover:to-[#1E7A6A] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Withdraw
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
