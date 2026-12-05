import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { Batch, FeePayment, PendingFee, Student } from "../../types";
import {
  Printer,
  Users,
  CreditCard,
  Award,
  Clock,
  Search,
  Filter,
  X,
  ExternalLink,
} from "lucide-react";

export const ReportsView: React.FC = () => {
  const [activeReport, setActiveReport] = useState<"roster" | "fees" | "unpaid" | "belts">("fees");
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<FeePayment[]>([]);
  const [pendingFees, setPendingFees] = useState<PendingFee[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters for Fee Collections (Payment History)
  const [feeSearch, setFeeSearch] = useState("");
  const [feeStudentId, setFeeStudentId] = useState<string>("all");
  const [feeMonth, setFeeMonth] = useState<string>("all");
  const [feeMethod, setFeeMethod] = useState<string>("all");

  // Filters for Unpaid Students
  const [unpaidSearch, setUnpaidSearch] = useState("");
  const [unpaidBatch, setUnpaidBatch] = useState<string>("all");
  const [unpaidStatus, setUnpaidStatus] = useState<string>("all");

  // Filters for Student Roster
  const [rosterSearch, setRosterSearch] = useState("");
  const [rosterBatch, setRosterBatch] = useState<string>("all");
  const [rosterStatus, setRosterStatus] = useState<string>("all");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getStudents({ pageSize: 200 }),
      api.getFeeHistory(),
      api.getPendingFees(),
      api.getBatches(),
    ])
      .then(([studs, fees, pending, b]) => {
        setStudents(studs.items);
        setPayments(fees);
        setPendingFees(pending);
        setBatches(b);
      })
      .finally(() => setLoading(false));
  }, []);

  // Unique months & methods from payments for filter dropdowns
  const uniqueMonths = Array.from(new Set(payments.map((p) => p.monthFor).filter(Boolean)));
  const uniqueMethods = Array.from(new Set(payments.map((p) => p.paymentMethod).filter(Boolean)));

  // Filtered Fee Collections
  const filteredPayments = payments.filter((p) => {
    if (feeStudentId !== "all" && p.studentId.toString() !== feeStudentId) return false;
    if (feeMonth !== "all" && p.monthFor !== feeMonth) return false;
    if (feeMethod !== "all" && p.paymentMethod !== feeMethod) return false;
    if (feeSearch.trim()) {
      const q = feeSearch.toLowerCase();
      const match =
        p.receiptNumber.toLowerCase().includes(q) ||
        p.studentName.toLowerCase().includes(q) ||
        p.studentCustomId.toLowerCase().includes(q) ||
        (p.transactionReference || "").toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const filteredFeeTotal = filteredPayments.reduce((acc, p) => acc + p.amount, 0);

  // Filtered Unpaid Students
  const filteredUnpaid = pendingFees.filter((item) => {
    if (unpaidBatch !== "all" && (item.batchName || "Unassigned") !== unpaidBatch) return false;
    if (unpaidStatus === "overdue" && item.daysOverdue <= 0) return false;
    if (unpaidStatus === "due" && item.daysOverdue > 0) return false;
    if (unpaidSearch.trim()) {
      const q = unpaidSearch.toLowerCase();
      const match =
        item.studentName.toLowerCase().includes(q) ||
        item.studentCustomId.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.parentName.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const filteredUnpaidTotal = filteredUnpaid.reduce((acc, item) => acc + item.dueAmount, 0);

  // Filtered Roster
  const filteredRoster = students.filter((s) => {
    if (rosterBatch !== "all" && (s.batchName || "Unassigned") !== rosterBatch) return false;
    if (rosterStatus !== "all" && s.status !== rosterStatus) return false;
    if (rosterSearch.trim()) {
      const q = rosterSearch.toLowerCase();
      const match =
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        s.parentName.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const selectedStudentObj =
    feeStudentId !== "all" ? students.find((s) => s.id.toString() === feeStudentId) : null;

  const getWhatsAppReminderUrl = (item: PendingFee) => {
    const digits = (item.phone || "").replace(/\D/g, "");
    const formattedPhone = digits.length === 10 ? `91${digits}` : digits;
    const text = encodeURIComponent(
      `Namaskaram ${item.parentName}! Friendly reminder from Veera Silambam Academy: Training fee of ₹${item.dueAmount.toLocaleString()} for ${item.studentName} (${item.dueMonth}) is due. Please pay at the academy or via UPI on our website. Thank you!`
    );
    return `https://wa.me/${formattedPhone}?text=${text}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
            ACADEMY REPORTS
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Check any student&apos;s payment history, filter unpaid students, and print statements.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-all shadow-md"
        >
          <Printer className="w-4 h-4 text-amber-400" />
          <span>Print Current Report</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2 print:hidden">
        <button
          onClick={() => setActiveReport("fees")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeReport === "fees"
              ? "bg-slate-800 text-amber-400 border border-slate-700"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Payment History ({payments.length})</span>
        </button>

        <button
          onClick={() => setActiveReport("unpaid")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeReport === "unpaid"
              ? "bg-slate-800 text-red-400 border border-red-900/50"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Unpaid Students ({pendingFees.length})</span>
        </button>

        <button
          onClick={() => setActiveReport("roster")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeReport === "roster"
              ? "bg-slate-800 text-amber-400 border border-slate-700"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Student Directory ({students.length})</span>
        </button>

        <button
          onClick={() => setActiveReport("belts")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeReport === "belts"
              ? "bg-slate-800 text-amber-400 border border-slate-700"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Belt Progression</span>
        </button>
      </div>

      {/* PRINT REPORT CONTAINER */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl print:bg-white print:border-none print:p-0 print:text-black">
        {/* Printable Header */}
        <div className="text-center pb-6 border-b border-slate-800 print:border-black mb-6">
          <h2 className="text-2xl font-black uppercase tracking-wider text-white print:text-black">
            VEERA SILAMBAM ACADEMY
          </h2>
          <p className="text-xs text-amber-400 font-bold uppercase tracking-widest print:text-slate-600">
            {activeReport === "roster" && "Official Student Directory & Batch Roster"}
            {activeReport === "fees" &&
              (selectedStudentObj
                ? `Payment History — ${selectedStudentObj.fullName} (${selectedStudentObj.studentId})`
                : "Complete Fee Collection Statement")}
            {activeReport === "unpaid" && "Pending & Unpaid Student Fee Report"}
            {activeReport === "belts" && "Belt Rank Distribution & Progression Summary"}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 print:text-slate-500">
            Generated on: {new Date().toLocaleDateString()} • Tirunelveli, Tamil Nadu
          </p>
        </div>

        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Loading report data...</div>
        ) : (
          <>
            {/* REPORT 1: PAYMENT HISTORY & FILTERS */}
            {activeReport === "fees" && (
              <div className="space-y-5">
                {/* Filter Bar */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 print:hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center space-x-1.5">
                      <Filter className="w-3.5 h-3.5" />
                      <span>Filter Payment History (Select a Student to view their history)</span>
                    </span>
                    {(feeSearch || feeStudentId !== "all" || feeMonth !== "all" || feeMethod !== "all") && (
                      <button
                        onClick={() => {
                          setFeeSearch("");
                          setFeeStudentId("all");
                          setFeeMonth("all");
                          setFeeMethod("all");
                        }}
                        className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Clear Filters</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="Search Receipt #, Name, UTR..."
                        value={feeSearch}
                        onChange={(e) => setFeeSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <select
                      value={feeStudentId}
                      onChange={(e) => setFeeStudentId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="all">All Students</option>
                      {students.map((s) => (
                        <option key={s.id} value={s.id.toString()}>
                          {s.fullName} ({s.studentId})
                        </option>
                      ))}
                    </select>

                    <select
                      value={feeMonth}
                      onChange={(e) => setFeeMonth(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="all">All Months</option>
                      {uniqueMonths.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>

                    <select
                      value={feeMethod}
                      onChange={(e) => setFeeMethod(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="all">All Methods</option>
                      {uniqueMethods.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Total Summary */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 print:bg-slate-100 print:border-black">
                  <div>
                    <span className="font-bold text-sm text-slate-300 print:text-black uppercase">
                      {selectedStudentObj
                        ? `Total Paid by ${selectedStudentObj.fullName}:`
                        : "Total Collections (Filtered):"}
                    </span>
                    <span className="text-xs text-slate-400 ml-2 print:text-slate-600">
                      ({filteredPayments.length} payment{filteredPayments.length === 1 ? "" : "s"})
                    </span>
                  </div>
                  <span className="text-2xl font-black text-emerald-400 print:text-black">
                    ₹{filteredFeeTotal.toLocaleString()}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 print:border-black text-slate-400 print:text-black uppercase font-bold">
                      <tr>
                        <th className="py-2.5 px-3">Receipt #</th>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Student Name</th>
                        <th className="py-2.5 px-3">Fee Type</th>
                        <th className="py-2.5 px-3">Month</th>
                        <th className="py-2.5 px-3">Method</th>
                        <th className="py-2.5 px-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 print:divide-slate-300">
                      {filteredPayments.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-10 text-center text-slate-500">
                            No payments match your selected filters.
                          </td>
                        </tr>
                      ) : (
                        filteredPayments.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-800/40">
                            <td className="py-2.5 px-3 font-mono font-bold text-amber-400 print:text-black">
                              {p.receiptNumber}
                            </td>
                            <td className="py-2.5 px-3 text-slate-300 print:text-black">
                              {p.paymentDate.split("T")[0]}
                            </td>
                            <td className="py-2.5 px-3">
                              <button
                                type="button"
                                title="Click to filter this student's payment history"
                                onClick={() => setFeeStudentId(p.studentId.toString())}
                                className="font-bold text-white hover:text-amber-400 text-left print:text-black"
                              >
                                {p.studentName}
                                <span className="block text-[10px] font-mono text-slate-400 font-normal">
                                  {p.studentCustomId}
                                </span>
                              </button>
                            </td>
                            <td className="py-2.5 px-3 text-slate-300 print:text-black">{p.feeType}</td>
                            <td className="py-2.5 px-3 text-slate-300 print:text-black">{p.monthFor}</td>
                            <td className="py-2.5 px-3 text-slate-300 print:text-black">
                              {p.paymentMethod}
                              {p.transactionReference && (
                                <span className="block text-[10px] font-mono text-slate-400">
                                  UTR: {p.transactionReference}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right font-black text-emerald-400 print:text-black">
                              ₹{p.amount.toLocaleString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* REPORT 2: UNPAID STUDENTS & FILTERS */}
            {activeReport === "unpaid" && (
              <div className="space-y-5">
                {/* Filter Bar */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 print:hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center space-x-1.5">
                      <Filter className="w-3.5 h-3.5" />
                      <span>Filter Unpaid Students</span>
                    </span>
                    {(unpaidSearch || unpaidBatch !== "all" || unpaidStatus !== "all") && (
                      <button
                        onClick={() => {
                          setUnpaidSearch("");
                          setUnpaidBatch("all");
                          setUnpaidStatus("all");
                        }}
                        className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Clear Filters</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="Search Name, ID, Phone..."
                        value={unpaidSearch}
                        onChange={(e) => setUnpaidSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <select
                      value={unpaidBatch}
                      onChange={(e) => setUnpaidBatch(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="all">All Batches</option>
                      {batches.map((b) => (
                        <option key={b.id} value={b.name}>
                          {b.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={unpaidStatus}
                      onChange={(e) => setUnpaidStatus(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="all">All Statuses</option>
                      <option value="overdue">Overdue Only</option>
                      <option value="due">Due This Month</option>
                    </select>
                  </div>
                </div>

                {/* Unpaid Summary */}
                <div className="p-4 rounded-xl bg-slate-950 border border-red-900/40 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 print:bg-slate-100 print:border-black">
                  <div>
                    <span className="font-bold text-sm text-red-300 print:text-black uppercase">
                      Total Unpaid Fees:
                    </span>
                    <span className="text-xs text-slate-400 ml-2 print:text-slate-600">
                      ({filteredUnpaid.length} unpaid student{filteredUnpaid.length === 1 ? "" : "s"})
                    </span>
                  </div>
                  <span className="text-2xl font-black text-red-400 print:text-black">
                    ₹{filteredUnpaidTotal.toLocaleString()}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 print:border-black text-slate-400 print:text-black uppercase font-bold">
                      <tr>
                        <th className="py-2.5 px-3">Student ID</th>
                        <th className="py-2.5 px-3">Student Name</th>
                        <th className="py-2.5 px-3">Batch</th>
                        <th className="py-2.5 px-3">Parent & Phone</th>
                        <th className="py-2.5 px-3">Due Month</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Due Amount</th>
                        <th className="py-2.5 px-3 text-right print:hidden">Remind</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 print:divide-slate-300">
                      {filteredUnpaid.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-10 text-center text-emerald-400 font-semibold">
                            🎉 No unpaid students match your filters!
                          </td>
                        </tr>
                      ) : (
                        filteredUnpaid.map((item) => (
                          <tr key={item.studentId} className="hover:bg-slate-800/40">
                            <td className="py-2.5 px-3 font-mono font-bold text-amber-400 print:text-black">
                              {item.studentCustomId}
                            </td>
                            <td className="py-2.5 px-3 font-bold text-white print:text-black">
                              {item.studentName}
                            </td>
                            <td className="py-2.5 px-3 text-slate-300 print:text-black">
                              {item.batchName || "Unassigned"}
                            </td>
                            <td className="py-2.5 px-3 text-slate-300 print:text-black">
                              {item.parentName} ({item.phone})
                            </td>
                            <td className="py-2.5 px-3 text-slate-300 print:text-black">
                              {item.dueMonth}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  item.daysOverdue > 0
                                    ? "bg-red-950 text-red-400 border border-red-800"
                                    : "bg-amber-950 text-amber-300 border border-amber-800"
                                }`}
                              >
                                {item.daysOverdue > 0
                                  ? `${item.daysOverdue}d Overdue`
                                  : "Due This Month"}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-black text-red-400 print:text-black">
                              ₹{item.dueAmount.toLocaleString()}
                            </td>
                            <td className="py-2.5 px-3 text-right print:hidden">
                              <a
                                href={getWhatsAppReminderUrl(item)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px]"
                              >
                                <ExternalLink className="w-3 h-3" />
                                <span>WA Web</span>
                              </a>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* REPORT 3: STUDENT ROSTER & FILTERS */}
            {activeReport === "roster" && (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs print:hidden">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Search Name, ID, Phone..."
                      value={rosterSearch}
                      onChange={(e) => setRosterSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <select
                    value={rosterBatch}
                    onChange={(e) => setRosterBatch(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="all">All Batches</option>
                    {batches.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={rosterStatus}
                    onChange={(e) => setRosterStatus(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 print:border-black text-slate-400 print:text-black uppercase font-bold">
                      <tr>
                        <th className="py-2.5 px-3">ID</th>
                        <th className="py-2.5 px-3">Student Name</th>
                        <th className="py-2.5 px-3">Gender</th>
                        <th className="py-2.5 px-3">Belt Rank</th>
                        <th className="py-2.5 px-3">Batch</th>
                        <th className="py-2.5 px-3">Parent & Contact</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 print:divide-slate-300">
                      {filteredRoster.map((s) => (
                        <tr key={s.id}>
                          <td className="py-2.5 px-3 font-mono font-bold text-amber-400 print:text-black">{s.studentId}</td>
                          <td className="py-2.5 px-3 font-bold text-white print:text-black">{s.fullName}</td>
                          <td className="py-2.5 px-3 text-slate-300 print:text-black">{s.gender}</td>
                          <td className="py-2.5 px-3 font-medium text-amber-300 print:text-black">{s.beltLevel}</td>
                          <td className="py-2.5 px-3 text-slate-300 print:text-black">{s.batchName || "Unassigned"}</td>
                          <td className="py-2.5 px-3 text-slate-300 print:text-black">
                            {s.parentName} ({s.phone})
                          </td>
                          <td className="py-2.5 px-3 text-slate-300 print:text-black">{s.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* REPORT 4: BELT PROGRESSION SUMMARY */}
            {activeReport === "belts" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    "White",
                    "Yellow",
                    "Yellow & Green",
                    "Green",
                    "Green & Blue",
                    "Blue",
                    "Blue & Red",
                    "Red",
                    "Red & Black",
                    "Black",
                  ].map((belt) => {
                    const count = students.filter((s) => s.beltLevel === belt).length;
                    return (
                      <div
                        key={belt}
                        className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-center print:bg-white print:border-black"
                      >
                        <div className="text-xs text-slate-400 print:text-slate-600 font-semibold">{belt}</div>
                        <div className="text-xl font-black text-amber-400 print:text-black mt-1">{count}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 print:border-black text-slate-400 print:text-black uppercase font-bold">
                      <tr>
                        <th className="py-2.5 px-3">Student ID</th>
                        <th className="py-2.5 px-3">Student Name</th>
                        <th className="py-2.5 px-3">Current Belt</th>
                        <th className="py-2.5 px-3">Joining Date</th>
                        <th className="py-2.5 px-3">Batch</th>
                        <th className="py-2.5 px-3">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 print:divide-slate-300">
                      {students.map((s) => (
                        <tr key={s.id}>
                          <td className="py-2.5 px-3 font-mono font-bold text-amber-400 print:text-black">{s.studentId}</td>
                          <td className="py-2.5 px-3 font-bold text-white print:text-black">{s.fullName}</td>
                          <td className="py-2.5 px-3 font-bold text-amber-300 print:text-black">{s.beltLevel}</td>
                          <td className="py-2.5 px-3 text-slate-300 print:text-black">{s.joiningDate.split("T")[0]}</td>
                          <td className="py-2.5 px-3 text-slate-300 print:text-black">{s.batchName || "Unassigned"}</td>
                          <td className="py-2.5 px-3 text-slate-400 print:text-black">{s.notes || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
