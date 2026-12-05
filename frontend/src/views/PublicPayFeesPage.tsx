import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { api } from "../services/api";
import { FeePayment, PublicFeeLookup } from "../types";
import {
  Search,
  QrCode,
  Smartphone,
  Copy,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  IndianRupee,
} from "lucide-react";

interface PublicPayFeesPageProps {
  onBackHome: () => void;
}

export const PublicPayFeesPage: React.FC<PublicPayFeesPageProps> = ({ onBackHome }) => {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [studentInfo, setStudentInfo] = useState<PublicFeeLookup | null>(null);

  const [utr, setUtr] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<FeePayment | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setLookupError(null);
    setStudentInfo(null);
    setSubmittedReceipt(null);

    try {
      const data = await api.publicLookupFee(query.trim());
      setStudentInfo(data);
    } catch (err: any) {
      setLookupError(err.message || "Could not find student. Please check your Student ID or Phone Number.");
    } finally {
      setSearching(false);
    }
  };

  const handleCopyUpi = () => {
    if (!studentInfo?.upiId) return;
    navigator.clipboard.writeText(studentInfo.upiId);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentInfo || !utr.trim()) return;
    setSubmitting(true);
    try {
      const receipt = await api.submitPublicUpiPayment({
        studentId: studentInfo.studentId,
        amount: studentInfo.monthlyFee,
        monthFor: studentInfo.currentMonth,
        transactionReference: utr.trim(),
        notes: notes.trim() || undefined,
      });
      setSubmittedReceipt(receipt);
    } catch (err: any) {
      alert(err.message || "Failed to submit payment details.");
    } finally {
      setSubmitting(false);
    }
  };

  const upiUri = studentInfo?.upiId
    ? `upi://pay?pa=${encodeURIComponent(studentInfo.upiId)}&pn=${encodeURIComponent(
        studentInfo.upiPayeeName || "Veera Silambam Academy"
      )}&am=${studentInfo.monthlyFee}&cu=INR&tn=${encodeURIComponent(
        `${studentInfo.studentCustomId} ${studentInfo.currentMonth} Fee`
      )}`
    : "";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <button
          onClick={onBackHome}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-amber-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
            <IndianRupee className="w-3.5 h-3.5" />
            <span>0% Convenience Fee • Direct UPI Payment</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-wide">
            PAY ACADEMY FEES ONLINE
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            கட்டணம் செலுத்த உங்கள் மாணவர் எண் அல்லது தொலைபேசி எண்ணை உள்ளிடவும்
          </p>
        </div>

        {/* STEP 1: STUDENT LOOKUP */}
        {!submittedReceipt && (
          <form
            onSubmit={handleSearch}
            className="p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl space-y-4"
          >
            <label className="block text-xs font-bold uppercase tracking-wider text-amber-400">
              Step 1: Find Student Record
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  placeholder="Enter Student ID (e.g. SIL-2026-0001) or Phone Number"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm transition-all disabled:opacity-50"
              >
                {searching ? "Searching..." : "Check Fee"}
              </button>
            </div>

            {lookupError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-200 text-xs flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span>{lookupError}</span>
              </div>
            )}
          </form>
        )}

        {/* STEP 2: QR CODE & PAYMENT SUBMISSION */}
        {studentInfo && !submittedReceipt && (
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
            {/* Student Summary */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-amber-400 font-bold">
                  {studentInfo.studentCustomId}
                </p>
                <h2 className="text-xl font-black text-white">{studentInfo.studentName}</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {studentInfo.beltLevel} Belt • {studentInfo.batchName || "Standard Batch"}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-slate-400">Monthly Fee ({studentInfo.currentMonth})</p>
                <p className="text-3xl font-black text-emerald-400">
                  ₹{studentInfo.monthlyFee.toLocaleString()}
                </p>
                {studentInfo.isCurrentMonthPaid && (
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                    ✓ Already Paid for {studentInfo.currentMonth}
                  </span>
                )}
              </div>
            </div>

            {!studentInfo.upiId ? (
              <div className="p-4 rounded-2xl bg-amber-950/50 border border-amber-800 text-amber-200 text-xs">
                Academy UPI ID is not configured yet. Please contact the academy admin or pay directly at the training center.
              </div>
            ) : (
              <>
                {/* QR CODE & MOBILE BUTTON */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center bg-slate-950 p-6 rounded-2xl border border-slate-800">
                  <div className="flex flex-col items-center justify-center">
                    <div className="p-4 bg-white rounded-2xl shadow-lg">
                      <QRCodeSVG value={upiUri} size={170} level="M" />
                    </div>
                    <p className="text-[11px] text-slate-400 mt-3 flex items-center space-x-1">
                      <QrCode className="w-3.5 h-3.5 text-amber-400" />
                      <span>Scan with GPay, PhonePe, Paytm or BHIM</span>
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Academy UPI ID
                      </p>
                      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-700">
                        <span className="font-mono text-xs sm:text-sm text-white font-bold truncate">
                          {studentInfo.upiId}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyUpi}
                          className="ml-2 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold flex items-center space-x-1"
                        >
                          <Copy className="w-3 h-3" />
                          <span>{copiedUpi ? "Copied!" : "Copy"}</span>
                        </button>
                      </div>
                    </div>

                    <a
                      href={upiUri}
                      className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 shadow-lg transition-all"
                    >
                      <Smartphone className="w-4 h-4" />
                      <span>Pay ₹{studentInfo.monthlyFee} via UPI App (Mobile)</span>
                    </a>

                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      After completing the payment in your UPI app, enter the <strong>12-digit UTR / Transaction ID</strong> below so the admin can verify and issue your receipt.
                    </p>
                  </div>
                </div>

                {/* STEP 3: ENTER UTR NUMBER */}
                <form onSubmit={handleSubmitPayment} className="space-y-4 pt-2 border-t border-slate-800">
                  <label className="block text-xs font-bold uppercase tracking-wider text-amber-400">
                    Step 2: Enter UPI Transaction / UTR Number
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        UTR / Reference Number *
                      </label>
                      <input
                        type="text"
                        required
                        minLength={6}
                        placeholder="e.g. 432198765432"
                        value={utr}
                        onChange={(e) => setUtr(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono text-sm focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">
                        Notes (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Paid via GPay"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm shadow-lg transition-all disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Payment Details"}
                  </button>
                </form>
              </>
            )}
          </div>
        )}

        {/* CONFIRMATION RECEIPT */}
        {submittedReceipt && (
          <div className="p-8 rounded-3xl bg-slate-900 border border-emerald-700/60 shadow-2xl text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">Payment Submitted!</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Your payment reference has been recorded and sent to the academy admin for verification.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 text-left space-y-2 text-xs max-w-md mx-auto">
              <div className="flex justify-between">
                <span className="text-slate-400">Receipt No:</span>
                <span className="font-mono font-bold text-amber-400">{submittedReceipt.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Student:</span>
                <span className="font-bold text-white">{submittedReceipt.studentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Month:</span>
                <span className="text-white">{submittedReceipt.monthFor}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Amount:</span>
                <span className="font-bold text-emerald-400">₹{submittedReceipt.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">UTR / Ref:</span>
                <span className="font-mono text-white">{submittedReceipt.transactionReference}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-800">
                <span className="text-slate-400">Status:</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-950 text-amber-300 border border-amber-700">
                  ⏳ Pending Admin Verification
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-2 text-xs text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Please save your Receipt Number: {submittedReceipt.receiptNumber}</span>
            </div>

            <button
              onClick={onBackHome}
              className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
            >
              Return to Home Page
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
