import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { DashboardStats } from "../../types";
import {
  Users,
  UserCheck,
  UserPlus,
  IndianRupee,
  AlertTriangle,
  TrendingUp,
  PlusCircle,
  CreditCard,
  CalendarCheck,
  RefreshCw,
  ArrowRight,
} from "lucide-react";

interface DashboardViewProps {
  onNavigateTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigateTab }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || "Could not load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center space-x-3 text-amber-400">
          <RefreshCw className="w-6 h-6 animate-spin" />
          <span className="font-semibold text-sm">Loading Academy Dashboard...</span>
        </div>
      </div>
    );
  }

  const maxRevenue = stats?.sixMonthRevenue.reduce(
    (max, r) => (r.totalAmount > max ? r.totalAmount : max),
    1000
  ) || 1000;

  return (
    <div className="space-y-8">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
            ACADEMY DASHBOARD
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time overview of students, revenue collections, and active training sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={() => onNavigateTab("students")}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-md transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Student</span>
          </button>

          <button
            onClick={() => onNavigateTab("fees")}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-md transition-all"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Collect Fee</span>
          </button>

          <button
            onClick={() => onNavigateTab("attendance")}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-all"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Mark Attendance</span>
          </button>

          <button
            onClick={fetchStats}
            title="Refresh Data"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-950/50 border border-red-800 text-red-200 text-sm">
          {error}
        </div>
      )}

      {/* 5 KPI METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Students */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Enrolled</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">
            {stats?.totalStudents ?? 0}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">All registered students</div>
        </div>

        {/* Active Students */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Trainees</span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400">
            {stats?.activeStudents ?? 0}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Attending regular batches</div>
        </div>

        {/* New Admissions */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">New Admissions</span>
            <UserPlus className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-400">
            {stats?.newAdmissionsThisMonth ?? 0}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Joined this month</div>
        </div>

        {/* Fees Collected This Month */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Fees Collected</span>
            <IndianRupee className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">
            ₹{(stats?.feesCollectedThisMonth ?? 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-400 font-medium mt-1">Current month receipts</div>
        </div>

        {/* Pending Fees */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-amber-900/40 bg-amber-950/10">
          <div className="flex items-center justify-between text-amber-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Fees</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-400">
            ₹{(stats?.pendingFeesAmount ?? 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-amber-300 font-medium mt-1">
            {stats?.pendingFeesCount ?? 0} students due
          </div>
        </div>
      </div>

      {/* 6-MONTH REVENUE CHART */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-amber-400" />
              <span>6-Month Fee Revenue Trend</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Monthly tuition and admission fees collected across the academy
            </p>
          </div>
          <button
            onClick={() => onNavigateTab("fees")}
            className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1"
          >
            <span>View All Fee Records</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Visual Bar Graph */}
        <div className="pt-4 pb-2">
          <div className="grid grid-cols-6 gap-2 sm:gap-6 items-end h-52 sm:h-64 border-b border-slate-800 pb-2">
            {stats?.sixMonthRevenue.map((item, idx) => {
              const heightPct = maxRevenue > 0 ? Math.max(10, Math.round((item.totalAmount / maxRevenue) * 100)) : 10;
              return (
                <div key={idx} className="flex flex-col items-center h-full justify-end group">
                  <div className="text-[10px] sm:text-xs font-bold text-amber-400 opacity-90 mb-1 group-hover:scale-110 transition-transform">
                    ₹{item.totalAmount >= 1000 ? `${(item.totalAmount / 1000).toFixed(1)}k` : item.totalAmount}
                  </div>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[48px] rounded-t-xl bg-gradient-to-t from-amber-600 to-amber-400 hover:from-amber-500 hover:to-amber-300 transition-all shadow-lg shadow-amber-500/10 cursor-pointer relative"
                    title={`${item.monthName}: ₹${item.totalAmount.toLocaleString()} (${item.paymentCount} payments)`}
                  />
                  <div className="text-[10px] sm:text-xs text-slate-400 font-medium mt-3 text-center truncate w-full">
                    {item.monthName}
                  </div>
                  <div className="text-[9px] text-slate-500 hidden sm:block">
                    {item.paymentCount} rec.
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RECENT ADMISSIONS & RECENT PAYMENTS TABLES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Admissions */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-400" />
              <span>Recent Admissions</span>
            </h3>
            <button
              onClick={() => onNavigateTab("students")}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-medium">
                  <th className="pb-2.5">ID</th>
                  <th className="pb-2.5">Student</th>
                  <th className="pb-2.5">Belt</th>
                  <th className="pb-2.5">Batch</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {stats?.recentStudents?.length ? (
                  stats.recentStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-2.5 font-mono text-amber-400 font-semibold">{s.studentId}</td>
                      <td className="py-2.5 font-medium text-white">{s.fullName}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 border border-slate-700 text-slate-200">
                          {s.beltLevel}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-400">{s.batchName || "Unassigned"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-slate-500">
                      No students enrolled yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Fee Payments */}
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-400" />
              <span>Recent Fee Payments</span>
            </h3>
            <button
              onClick={() => onNavigateTab("fees")}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-medium">
                  <th className="pb-2.5">Receipt #</th>
                  <th className="pb-2.5">Student</th>
                  <th className="pb-2.5">Amount</th>
                  <th className="pb-2.5">Method</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {stats?.recentPayments?.length ? (
                  stats.recentPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-2.5 font-mono text-slate-300">{p.receiptNumber}</td>
                      <td className="py-2.5 font-medium text-white">{p.studentName}</td>
                      <td className="py-2.5 font-bold text-emerald-400">₹{p.amount.toLocaleString()}</td>
                      <td className="py-2.5 text-slate-400">{p.paymentMethod}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-slate-500">
                      No payments recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
