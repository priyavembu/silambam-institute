import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { Batch, FeePayment, Student } from "../../types";
import {
  FileSpreadsheet,
  Printer,
  Users,
  CreditCard,
  Award,
  RefreshCw,
} from "lucide-react";

export const ReportsView: React.FC = () => {
  const [activeReport, setActiveReport] = useState<"roster" | "fees" | "belts">("roster");
  const [students, setStudents] = useState<Student[]>([]);
  const [payments, setPayments] = useState<FeePayment[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.getStudents({ pageSize: 200 }),
      api.getFeeHistory(),
      api.getBatches(),
    ])
      .then(([studs, fees, b]) => {
        setStudents(studs.items);
        setPayments(fees);
        setBatches(b);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalFeeCollected = payments.reduce((acc, p) => acc + p.amount, 0);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
            ACADEMY REPORTS
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Export and print student rosters, revenue ledgers, and belt examination rosters.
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
      <div className="flex space-x-2 border-b border-slate-800 pb-2 print:hidden">
        <button
          onClick={() => setActiveReport("roster")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeReport === "roster"
              ? "bg-slate-800 text-amber-400 border border-slate-700"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Student Directory Roster</span>
        </button>

        <button
          onClick={() => setActiveReport("fees")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeReport === "fees"
              ? "bg-slate-800 text-amber-400 border border-slate-700"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Fee Collections Ledger</span>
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
          <span>Belt Progression Summary</span>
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
            {activeReport === "fees" && "Complete Fee Collection Statement"}
            {activeReport === "belts" && "Belt Rank Distribution & Progression Summary"}
          </p>
          <p className="text-[11px] text-slate-400 mt-1 print:text-slate-500">
            Generated on: {new Date().toLocaleDateString()} • Tirunelveli, Tamil Nadu
          </p>
        </div>

        {/* REPORT 1: STUDENT ROSTER */}
        {activeReport === "roster" && (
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
                {students.map((s) => (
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
        )}

        {/* REPORT 2: FEE COLLECTIONS LEDGER */}
        {activeReport === "fees" && (
          <div>
            <div className="mb-6 p-4 rounded-xl bg-slate-950 border border-slate-800 flex justify-between items-center print:bg-slate-100 print:border-black">
              <span className="font-bold text-sm text-slate-300 print:text-black uppercase">
                Grand Total Collections:
              </span>
              <span className="text-2xl font-black text-emerald-400 print:text-black">
                ₹{totalFeeCollected.toLocaleString()}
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
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 px-3 font-mono font-bold text-amber-400 print:text-black">{p.receiptNumber}</td>
                      <td className="py-2.5 px-3 text-slate-300 print:text-black">{p.paymentDate.split("T")[0]}</td>
                      <td className="py-2.5 px-3 font-bold text-white print:text-black">{p.studentName}</td>
                      <td className="py-2.5 px-3 text-slate-300 print:text-black">{p.feeType}</td>
                      <td className="py-2.5 px-3 text-slate-300 print:text-black">{p.monthFor}</td>
                      <td className="py-2.5 px-3 text-slate-300 print:text-black">{p.paymentMethod}</td>
                      <td className="py-2.5 px-3 text-right font-black text-emerald-400 print:text-black">
                        ₹{p.amount.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* REPORT 3: BELT PROGRESSION SUMMARY */}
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
      </div>
    </div>
  );
};
