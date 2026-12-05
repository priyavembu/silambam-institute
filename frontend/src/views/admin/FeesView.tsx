import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { FeePayment, PendingFee, Student } from "../../types";
import {
  CreditCard,
  PlusCircle,
  Clock,
  CheckCircle,
  Printer,
  Search,
  MessageSquare,
  AlertTriangle,
  RefreshCw,
  X,
  Shield,
  Send,
  ExternalLink,
} from "lucide-react";

export const FeesView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"history" | "pending">("history");
  const [payments, setPayments] = useState<FeePayment[]>([]);
  const [pendingFees, setPendingFees] = useState<PendingFee[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchReceipt, setSearchReceipt] = useState("");

  // Modals
  const [isCollectModalOpen, setIsCollectModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<FeePayment | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Form State
  const [collectForm, setCollectForm] = useState({
    studentId: "",
    amount: "1200",
    feeType: "Monthly Tuition",
    monthFor: new Date().toLocaleString("en-US", { month: "long", year: "numeric" }),
    paymentMethod: "UPI",
    notes: "",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [hist, pending, studList] = await Promise.all([
        api.getFeeHistory(),
        api.getPendingFees(),
        api.getStudents({ status: "Active", pageSize: 100 }),
      ]);
      setPayments(hist);
      setPendingFees(pending);
      setStudents(studList.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCollectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectForm.studentId) {
      alert("Please select a student.");
      return;
    }

    try {
      const result = await api.collectFee({
        studentId: parseInt(collectForm.studentId, 10),
        amount: parseFloat(collectForm.amount),
        feeType: collectForm.feeType,
        monthFor: collectForm.monthFor,
        paymentMethod: collectForm.paymentMethod,
        notes: collectForm.notes || undefined,
      });

      setIsCollectModalOpen(false);
      setSelectedReceipt(result);
      fetchData();
    } catch (err: any) {
      alert(err.message || "Could not record fee payment.");
    }
  };

  const [isSendingBulk, setIsSendingBulk] = useState(false);

  const handleSendWhatsAppReceipt = async (paymentId: number) => {
    try {
      const res = await api.sendWhatsAppReceipt(paymentId);
      setStatusMessage(res.message);
      fetchData();
      setTimeout(() => setStatusMessage(null), 5000);
    } catch (err: any) {
      alert(err.message || "Failed to trigger WhatsApp message.");
    }
  };

  const handleSendWhatsAppReminder = async (studentId: number) => {
    try {
      const res = await api.sendWhatsAppReminder(studentId);
      setStatusMessage(res.message);
      setTimeout(() => setStatusMessage(null), 5000);
    } catch (err: any) {
      alert(err.message || "Failed to trigger reminder.");
    }
  };

  const handleSendBulkReminders = async () => {
    if (pendingFees.length === 0) {
      alert("No pending fees found. All active students are up to date!");
      return;
    }
    const confirmSend = window.confirm(
      `Are you sure you want to send WhatsApp fee payment reminders to ALL ${pendingFees.length} students with pending fees?`
    );
    if (!confirmSend) return;

    setIsSendingBulk(true);
    try {
      const res = await api.sendBulkWhatsAppReminders();
      setStatusMessage(res.message);
      setTimeout(() => setStatusMessage(null), 8000);
      fetchData();
    } catch (err: any) {
      alert(err.message || "Failed to send bulk reminders.");
    } finally {
      setIsSendingBulk(false);
    }
  };

  const getDirectWhatsAppUrl = (
    phone: string,
    studentName: string,
    parentName: string,
    month: string,
    amount: number
  ) => {
    const digits = phone.replace(/\D/g, "");
    const formattedPhone = digits.length === 10 ? `91${digits}` : digits;
    const text = encodeURIComponent(
      `Namaskaram ${parentName}! Friendly reminder from Veera Silambam Academy: Training fee of ₹${amount.toLocaleString()} for ${studentName} (${month}) is due. Please pay at the academy or via UPI. Thank you!`
    );
    return `https://wa.me/${formattedPhone}?text=${text}`;
  };

  const getDirectReceiptWhatsAppUrl = (p: FeePayment) => {
    const digits = (p.studentPhone || "").replace(/\D/g, "");
    const formattedPhone = digits.length === 10 ? `91${digits}` : digits;
    const text = encodeURIComponent(
      `Namaskaram! Fee Receipt from Veera Silambam Academy:\n` +
      `Receipt No: ${p.receiptNumber}\n` +
      `Student: ${p.studentName} (${p.studentCustomId})\n` +
      `Fee Type: ${p.feeType} (${p.monthFor})\n` +
      `Amount Paid: ₹${p.amount.toLocaleString()}\n` +
      `Method: ${p.paymentMethod}\n` +
      `Thank you for your payment!`
    );
    return `https://wa.me/${formattedPhone}?text=${text}`;
  };

  const handleFreeWhatsAppWebReceipt = async (p: FeePayment) => {
    window.open(getDirectReceiptWhatsAppUrl(p), "_blank", "noopener,noreferrer");
    try {
      await api.markReceiptSent(p.id, "Live (WhatsApp Web)");
      setStatusMessage(`Opened WhatsApp Web for ${p.studentName}'s receipt (${p.receiptNumber}). Just click Send in WhatsApp!`);
      fetchData();
      setTimeout(() => setStatusMessage(null), 6000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleVerifyPayment = async (paymentId: number) => {
    try {
      await api.verifyFeePayment(paymentId);
      setStatusMessage("Online UPI payment verified and approved!");
      fetchData();
      setTimeout(() => setStatusMessage(null), 5000);
    } catch (err: any) {
      alert(err.message || "Failed to verify payment.");
    }
  };

  const filteredPayments = payments.filter(
    (p) =>
      p.receiptNumber.toLowerCase().includes(searchReceipt.toLowerCase()) ||
      p.studentName.toLowerCase().includes(searchReceipt.toLowerCase()) ||
      p.studentCustomId.toLowerCase().includes(searchReceipt.toLowerCase())
  );


  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
            FEES & REVENUE
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Collect payments, track monthly dues, print official receipts, and manage accounts.
          </p>
        </div>

        <button
          onClick={() => {
            const firstStudent = students.length > 0 ? students[0] : null;
            setCollectForm({
              studentId: firstStudent ? firstStudent.id.toString() : "",
              amount: firstStudent && firstStudent.monthlyFee ? firstStudent.monthlyFee.toString() : "1200",
              feeType: "Monthly Tuition",
              monthFor: new Date().toLocaleString("en-US", { month: "long", year: "numeric" }),
              paymentMethod: "UPI",
              notes: "",
            });
            setIsCollectModalOpen(true);
          }}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all"
        >

          <PlusCircle className="w-4 h-4" />
          <span>Collect Fee Payment</span>
        </button>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-200 text-xs sm:text-sm flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <MessageSquare className="w-4 h-4 text-amber-400" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-amber-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab("history")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "history"
              ? "bg-emerald-950/60 text-emerald-400 border border-emerald-700"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>✅ Paid — Send Receipt ({payments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("pending")}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "pending"
              ? "bg-amber-950/50 text-amber-400 border border-amber-700"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>⏳ Unpaid — Send Reminder ({pendingFees.length})</span>
        </button>
      </div>

      {/* TAB 1: PAYMENT HISTORY */}
      {activeTab === "history" && (
        <div className="space-y-4">
          <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center max-w-md">
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Search by receipt #, student name, or ID..."
              value={searchReceipt}
              onChange={(e) => setSearchReceipt(e.target.value)}
              className="bg-transparent text-white text-xs placeholder-slate-500 focus:outline-none w-full"
            />
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Receipt #</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Fee Type & Month</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Method</th>
                    <th className="py-3 px-4">Receipt Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-amber-500" />
                        Loading payments...
                      </td>
                    </tr>
                  ) : filteredPayments.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-500">
                        No fee payments found.
                      </td>
                    </tr>
                  ) : (
                    filteredPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                          {p.receiptNumber}
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">
                          {p.paymentDate.split("T")[0]}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{p.studentName}</div>
                          <div className="text-[11px] font-mono text-slate-400">
                            {p.studentCustomId}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-white font-medium">{p.feeType}</span>
                          <span className="text-slate-400 text-[11px] block">{p.monthFor}</span>
                        </td>
                        <td className="py-3.5 px-4 font-black text-emerald-400 text-sm">
                          ₹{p.amount.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-slate-300 space-y-1">
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-slate-800 border border-slate-700 inline-block">
                            {p.paymentMethod}
                          </span>
                          {p.paymentStatus === "Pending Verification" && (
                            <div className="text-[10px] text-amber-300 font-semibold">
                              ⏳ Pending Verification
                            </div>
                          )}
                          {p.transactionReference && (
                            <div className="text-[10px] font-mono text-slate-400">
                              UTR: {p.transactionReference}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {p.receiptSent ? (
                            <div className="space-y-0.5">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  p.receiptSentStatus?.startsWith("Live")
                                    ? "bg-emerald-950/80 text-emerald-400 border-emerald-700"
                                    : "bg-amber-950/80 text-amber-300 border-amber-700"
                                }`}
                              >
                                {p.receiptSentStatus?.startsWith("Live")
                                  ? `✓ ${p.receiptSentStatus}`
                                  : `🧪 ${p.receiptSentStatus || "Simulated"}`}
                              </span>
                              {p.receiptSentAt && (
                                <div className="text-[10px] text-slate-500">
                                  {new Date(p.receiptSentAt).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] bg-slate-800/80 text-slate-400 border border-slate-700">
                              Not Sent
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                          {p.paymentStatus === "Pending Verification" && (
                            <button
                              title="Verify & Approve Online UPI Payment"
                              onClick={() => handleVerifyPayment(p.id)}
                              className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px]"
                            >
                              ✓ Verify
                            </button>
                          )}
                          <button
                            title="View / Print Receipt"
                            onClick={() => setSelectedReceipt(p)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                          >
                            <Printer className="w-3.5 h-3.5 text-amber-400" />
                          </button>
                          <button
                            title="Send FREE via WhatsApp Web (No API cost)"
                            onClick={() => handleFreeWhatsAppWebReceipt(p)}
                            className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] inline-flex items-center space-x-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>WA Web</span>
                          </button>
                          <button
                            title="Send via Cloud API / Email"
                            onClick={() => handleSendWhatsAppReceipt(p.id)}
                            className="p-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-800 text-emerald-400"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PENDING & OVERDUE */}
      {activeTab === "pending" && (
        <div className="space-y-4">
          {/* Pending Overview & Bulk Reminder Action Bar */}
          <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-900/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <h2 className="text-base font-bold text-white">Pending Fees Overview</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  {pendingFees.length} Pending
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Total Uncollected Dues:{" "}
                <span className="text-amber-300 font-bold">
                  ₹{pendingFees.reduce((sum, item) => sum + item.dueAmount, 0).toLocaleString()}
                </span>
              </p>
            </div>

            {pendingFees.length > 0 && (
              <button
                onClick={handleSendBulkReminders}
                disabled={isSendingBulk}
                className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className={`w-4 h-4 ${isSendingBulk ? "animate-pulse" : ""}`} />
                <span>
                  {isSendingBulk
                    ? "Dispatching Reminders..."
                    : `📢 Send Reminders to ALL Due Students (${pendingFees.length})`}
                </span>
              </button>
            )}
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Batch</th>
                    <th className="py-3 px-4">Parent Phone</th>
                    <th className="py-3 px-4">Due Month</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Overdue Days</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {pendingFees.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-emerald-400 font-semibold">
                        🎉 All active students are up-to-date with their fees!
                      </td>
                    </tr>
                  ) : (
                    pendingFees.map((item) => (
                      <tr key={item.studentId} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{item.studentName}</div>
                          <div className="text-[11px] font-mono text-amber-400">
                            {item.studentCustomId}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">{item.batchName || "Unassigned"}</td>
                        <td className="py-3.5 px-4 text-slate-300">
                          {item.phone} ({item.parentName})
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-white">{item.dueMonth}</td>
                        <td className="py-3.5 px-4 font-bold text-amber-400">
                          ₹{item.dueAmount.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              item.daysOverdue > 0
                                ? "bg-red-950/80 text-red-400 border border-red-800"
                                : "bg-amber-950/80 text-amber-400 border border-amber-800"
                            }`}
                          >
                            {item.daysOverdue > 0 ? `${item.daysOverdue} days overdue` : "Due this month"}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-1 sm:space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => {
                              setCollectForm({
                                studentId: item.studentId.toString(),
                                amount: item.dueAmount.toString(),
                                feeType: "Monthly Tuition",
                                monthFor: item.dueMonth,
                                paymentMethod: "UPI",
                                notes: "",
                              });
                              setIsCollectModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px]"
                          >
                            Collect
                          </button>
                          <button
                            onClick={() => handleSendWhatsAppReminder(item.studentId)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold text-[11px] border border-slate-700"
                            title="Send Automated Cloud API Reminder"
                          >
                            Send API
                          </button>
                          <a
                            href={getDirectWhatsAppUrl(
                              item.phone,
                              item.studentName,
                              item.parentName,
                              item.dueMonth,
                              item.dueAmount
                            )}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center px-2.5 py-1 rounded-lg bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 font-semibold text-[11px] border border-emerald-800"
                            title="Open prefilled chat directly in WhatsApp Web or App"
                          >
                            Direct WA ↗
                          </a>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* COLLECT FEE PAYMENT MODAL */}
      {isCollectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl text-white relative">
            <button
              onClick={() => setIsCollectModalOpen(false)}
              className="absolute top-6 right-6 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-emerald-400" />
              <span>Collect Fee Payment</span>
            </h3>

            <form onSubmit={handleCollectSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Select Student *</label>
                <select
                  required
                  value={collectForm.studentId}
                  onChange={(e) => {
                    const sid = e.target.value;
                    const found = students.find((s) => s.id.toString() === sid);
                    setCollectForm({
                      ...collectForm,
                      studentId: sid,
                      amount: found && found.monthlyFee ? found.monthlyFee.toString() : collectForm.amount,
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                >
                  <option value="">-- Choose Student --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.studentId} • Fee: ₹{(s.monthlyFee || 1200).toLocaleString()})
                    </option>
                  ))}
                </select>

              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Fee Type</label>
                <select
                  value={collectForm.feeType}
                  onChange={(e) => setCollectForm({ ...collectForm, feeType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                >
                  <option value="Monthly Tuition">Monthly Tuition Fee</option>
                  <option value="Admission Fee">Admission / Registration Fee</option>
                  <option value="Belt Exam Fee">Belt Exam / Grading Fee</option>
                  <option value="Uniform & Stick">Uniform & Silambam Stick</option>
                  <option value="Tournament Fee">Tournament / Championship Fee</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Fee Amount (₹) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={collectForm.amount}
                  onChange={(e) => setCollectForm({ ...collectForm, amount: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-base font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">For Month *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. October 2026"
                  value={collectForm.monthFor}
                  onChange={(e) => setCollectForm({ ...collectForm, monthFor: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Payment Method</label>
                <select
                  value={collectForm.paymentMethod}
                  onChange={(e) => setCollectForm({ ...collectForm, paymentMethod: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                >
                  <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                  <option value="Cash">Cash</option>
                  <option value="Bank Transfer">Bank Transfer / IMPS / NEFT</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Payment Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="Transaction ref # or comments"
                  value={collectForm.notes}
                  onChange={(e) => setCollectForm({ ...collectForm, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsCollectModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  Save & Issue Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE RECEIPT MODAL */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm print:p-0 print:bg-white">
          <div className="bg-slate-900 border border-amber-500/40 rounded-3xl max-w-lg w-full p-8 shadow-2xl text-white relative print:border-none print:shadow-none print:p-4 print:text-black print:bg-white">
            <button
              onClick={() => setSelectedReceipt(null)}
              className="absolute top-6 right-6 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white print:hidden"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt Header */}
            <div className="text-center pb-4 border-b border-slate-800 print:border-black">
              <h2 className="text-2xl font-black uppercase text-white print:text-black">
                VEERA SILAMBAM ACADEMY
              </h2>
              <p className="text-[10px] text-amber-400 uppercase font-semibold tracking-widest print:text-slate-600">
                Official Fee Payment Receipt
              </p>
              <p className="text-[11px] text-slate-400 mt-1 print:text-slate-600">
                12/4 East Car Street, Tirunelveli • Tel: +91 98765 43210
              </p>
            </div>

            {/* Receipt Meta */}
            <div className="flex justify-between py-4 text-xs border-b border-slate-800 print:border-slate-300">
              <div>
                <span className="text-slate-400 print:text-slate-600 block">Receipt Number:</span>
                <span className="font-mono font-bold text-amber-400 print:text-black">
                  {selectedReceipt.receiptNumber}
                </span>
              </div>
              <div className="text-right">
                <span className="text-slate-400 print:text-slate-600 block">Date:</span>
                <span className="font-semibold text-white print:text-black">
                  {selectedReceipt.paymentDate.split("T")[0]}
                </span>
              </div>
            </div>

            {/* Student & Payment Details */}
            <div className="py-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400 print:text-slate-600">Student Name:</span>
                <span className="font-bold text-white print:text-black">{selectedReceipt.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 print:text-slate-600">Student ID:</span>
                <span className="font-mono text-slate-300 print:text-black">{selectedReceipt.studentCustomId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 print:text-slate-600">Fee Particulars:</span>
                <span className="font-semibold text-white print:text-black">{selectedReceipt.feeType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 print:text-slate-600">Month:</span>
                <span className="font-semibold text-white print:text-black">{selectedReceipt.monthFor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 print:text-slate-600">Payment Mode:</span>
                <span className="font-semibold text-white print:text-black">{selectedReceipt.paymentMethod}</span>
              </div>
              {selectedReceipt.notes && (
                <div className="flex justify-between">
                  <span className="text-slate-400 print:text-slate-600">Notes / Ref:</span>
                  <span className="text-slate-300 print:text-black">{selectedReceipt.notes}</span>
                </div>
              )}
            </div>

            {/* Total Box */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center my-4 print:bg-slate-100 print:border-black">
              <span className="font-bold text-sm uppercase text-slate-300 print:text-black">Total Paid:</span>
              <span className="text-2xl font-black text-emerald-400 print:text-black">
                ₹{selectedReceipt.amount.toLocaleString()}
              </span>
            </div>

            <div className="pt-6 border-t border-slate-800 flex justify-between items-end text-[11px] text-slate-400 print:border-slate-400 print:text-slate-600">
              <div>
                Received By: <span className="text-white font-medium print:text-black">{selectedReceipt.receivedBy || "Admin"}</span>
              </div>
              <div className="text-right">
                <div className="h-8 border-b border-slate-700 w-28 mb-1 print:border-black"></div>
                <span>Authorized Signatory</span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 flex gap-3 print:hidden">
              <button
                onClick={() => window.print()}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4 text-amber-400" />
                <span>Print Receipt</span>
              </button>
              <button
                onClick={() => handleSendWhatsAppReceipt(selectedReceipt.id)}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Send WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
