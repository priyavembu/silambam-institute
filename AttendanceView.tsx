import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { Batch, DailyAttendanceReport, MonthlyAttendanceReport, Student } from "../../types";
import {
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Save,
  Users,
  Calendar,
  RefreshCw,
  Award,
} from "lucide-react";

export const AttendanceView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"mark" | "daily" | "monthly">("mark");
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<number | "">("");
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  // Mark Attendance state
  const [batchStudents, setBatchStudents] = useState<Student[]>([]);
  const [attendanceState, setAttendanceState] = useState<
    Record<number, { status: string; remarks: string }>
  >({});
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Daily Report state
  const [dailyReport, setDailyReport] = useState<DailyAttendanceReport | null>(null);

  // Monthly Report state
  const [monthlyYear, setMonthlyYear] = useState<number>(new Date().getFullYear());
  const [monthlyMonth, setMonthlyMonth] = useState<number>(new Date().getMonth() + 1);
  const [monthlyReport, setMonthlyReport] = useState<MonthlyAttendanceReport | null>(null);

  useEffect(() => {
    api.getBatches().then((b) => {
      setBatches(b);
      if (b.length > 0 && selectedBatchId === "") {
        setSelectedBatchId(b[0].id);
      }
    });
  }, []);

  // Fetch students when batch changes for marking attendance
  useEffect(() => {
    if (typeof selectedBatchId === "number") {
      api.getStudentsByBatch(selectedBatchId).then((studs) => {
        setBatchStudents(studs);
        // Default all to Present
        const initial: Record<number, { status: string; remarks: string }> = {};
        studs.forEach((s) => {
          initial[s.id] = { status: "Present", remarks: "" };
        });
        setAttendanceState(initial);
      });
    }
  }, [selectedBatchId]);

  // Fetch Daily Report
  const fetchDailyReport = async () => {
    try {
      const data = await api.getDailyAttendance(
        selectedDate,
        typeof selectedBatchId === "number" ? selectedBatchId : undefined
      );
      setDailyReport(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch Monthly Report
  const fetchMonthlyReport = async () => {
    if (typeof selectedBatchId !== "number") return;
    try {
      const data = await api.getMonthlyAttendance(
        monthlyYear,
        monthlyMonth,
        selectedBatchId
      );
      setMonthlyReport(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === "daily") fetchDailyReport();
    if (activeTab === "monthly") fetchMonthlyReport();
  }, [activeTab, selectedBatchId, selectedDate, monthlyYear, monthlyMonth]);

  const handleMarkAll = (status: string) => {
    setAttendanceState((prev) => {
      const next = { ...prev };
      batchStudents.forEach((s) => {
        next[s.id] = { ...next[s.id], status };
      });
      return next;
    });
  };

  const handleStatusChange = (studentId: number, status: string) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], status },
    }));
  };

  const handleRemarksChange = (studentId: number, remarks: string) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], remarks },
    }));
  };

  const handleSaveAttendance = async () => {
    if (typeof selectedBatchId !== "number") return;
    setSaving(true);
    setSuccessMsg(null);
    try {
      const items = batchStudents.map((s) => ({
        studentId: s.id,
        status: attendanceState[s.id]?.status || "Present",
        remarks: attendanceState[s.id]?.remarks || undefined,
      }));

      await api.submitBatchAttendance({
        batchId: selectedBatchId,
        date: selectedDate,
        attendances: items,
      });

      setSuccessMsg("Attendance successfully recorded!");
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || "Could not save attendance.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
            ATTENDANCE REGISTER
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track daily martial arts session attendance, student punctuality, and monthly compliance.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab("mark")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "mark"
              ? "bg-slate-800 text-amber-400 border border-slate-700"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <CalendarCheck className="w-4 h-4" />
          <span>Mark Attendance</span>
        </button>

        <button
          onClick={() => setActiveTab("daily")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "daily"
              ? "bg-slate-800 text-amber-400 border border-slate-700"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Daily Report</span>
        </button>

        <button
          onClick={() => setActiveTab("monthly")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "monthly"
              ? "bg-slate-800 text-amber-400 border border-slate-700"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Monthly Matrix</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-200 text-xs sm:text-sm flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* TAB 1: MARK ATTENDANCE */}
      {activeTab === "mark" && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">Batch</label>
                <select
                  value={selectedBatchId}
                  onChange={(e) => setSelectedBatchId(parseInt(e.target.value, 10))}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">Date</label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleMarkAll("Present")}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold text-xs border border-slate-700"
              >
                ✓ Mark All Present
              </button>
              <button
                type="button"
                onClick={() => handleMarkAll("Absent")}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-red-400 font-semibold text-xs border border-slate-700"
              >
                ✗ Mark All Absent
              </button>
            </div>
          </div>

          {/* Student Roster for Marking */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            {batchStudents.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                No active students currently enrolled in this batch.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Student ID</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Belt Rank</th>
                      <th className="py-3 px-4">Attendance Status</th>
                      <th className="py-3 px-4">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {batchStudents.map((s) => {
                      const currentStatus = attendanceState[s.id]?.status || "Present";
                      return (
                        <tr key={s.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                            {s.studentId}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-white text-sm">{s.fullName}</span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-300">{s.beltLevel}</td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              {["Present", "Absent", "Late", "Excused"].map((st) => {
                                const isSelected = currentStatus === st;
                                let colorClass = "bg-slate-800 text-slate-400 hover:bg-slate-700";
                                if (isSelected) {
                                  if (st === "Present") colorClass = "bg-emerald-600 text-white font-bold";
                                  else if (st === "Absent") colorClass = "bg-red-600 text-white font-bold";
                                  else if (st === "Late") colorClass = "bg-amber-600 text-white font-bold";
                                  else colorClass = "bg-blue-600 text-white font-bold";
                                }
                                return (
                                  <button
                                    key={st}
                                    type="button"
                                    onClick={() => handleStatusChange(s.id, st)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] transition-all ${colorClass}`}
                                  >
                                    {st}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <input
                              type="text"
                              placeholder="e.g. sick / tournament"
                              value={attendanceState[s.id]?.remarks || ""}
                              onChange={(e) => handleRemarksChange(s.id, e.target.value)}
                              className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs w-full max-w-xs focus:outline-none"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {batchStudents.length > 0 && (
              <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveAttendance}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm shadow-md flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? "Saving Record..." : "Save Attendance"}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: DAILY REPORT */}
      {activeTab === "daily" && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center gap-4">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-medium">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-medium">Batch Filter</label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value ? parseInt(e.target.value, 10) : "")}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
              >
                <option value="">All Batches</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {dailyReport && (
            <>
              {/* Daily KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold">Total Marked</span>
                  <div className="text-2xl font-black text-white mt-1">{dailyReport.totalStudents}</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold">Present</span>
                  <div className="text-2xl font-black text-emerald-400 mt-1">{dailyReport.presentCount}</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold">Absent</span>
                  <div className="text-2xl font-black text-red-400 mt-1">{dailyReport.absentCount}</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold">Late</span>
                  <div className="text-2xl font-black text-amber-400 mt-1">{dailyReport.lateCount}</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold">Turnout Rate</span>
                  <div className="text-2xl font-black text-amber-400 mt-1">{dailyReport.attendanceRate}%</div>
                </div>
              </div>

              {/* Records Table */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Student ID</th>
                        <th className="py-3 px-4">Student Name</th>
                        <th className="py-3 px-4">Batch</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {dailyReport.records.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-500">
                            No attendance records recorded for this date.
                          </td>
                        </tr>
                      ) : (
                        dailyReport.records.map((r) => (
                          <tr key={r.id} className="hover:bg-slate-800/40">
                            <td className="py-3.5 px-4 font-mono font-bold text-amber-400">{r.studentCustomId}</td>
                            <td className="py-3.5 px-4 font-bold text-white">{r.studentName}</td>
                            <td className="py-3.5 px-4 text-slate-300">{r.batchName}</td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  r.status === "Present"
                                    ? "bg-emerald-950/80 text-emerald-400 border border-emerald-800"
                                    : r.status === "Absent"
                                    ? "bg-red-950/80 text-red-400 border border-red-800"
                                    : "bg-amber-950/80 text-amber-400 border border-amber-800"
                                }`}
                              >
                                {r.status}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-slate-400">{r.remarks || "—"}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: MONTHLY MATRIX */}
      {activeTab === "monthly" && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center gap-4">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-medium">Batch *</label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(parseInt(e.target.value, 10))}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
              >
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-medium">Month</label>
              <select
                value={monthlyMonth}
                onChange={(e) => setMonthlyMonth(parseInt(e.target.value, 10))}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
              >
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {new Date(2026, i, 1).toLocaleString("en-US", { month: "long" })}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-medium">Year</label>
              <input
                type="number"
                value={monthlyYear}
                onChange={(e) => setMonthlyYear(parseInt(e.target.value, 10))}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs w-24"
              />
            </div>
          </div>

          {monthlyReport && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Student ID</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Total Sessions</th>
                      <th className="py-3 px-4">Present</th>
                      <th className="py-3 px-4">Absent</th>
                      <th className="py-3 px-4">Turnout %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {monthlyReport.students.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500">
                          No students in this batch.
                        </td>
                      </tr>
                    ) : (
                      monthlyReport.students.map((st) => (
                        <tr key={st.studentId} className="hover:bg-slate-800/40">
                          <td className="py-3.5 px-4 font-mono font-bold text-amber-400">{st.studentCustomId}</td>
                          <td className="py-3.5 px-4 font-bold text-white">{st.studentName}</td>
                          <td className="py-3.5 px-4 text-slate-300">{st.totalSessions}</td>
                          <td className="py-3.5 px-4 text-emerald-400 font-bold">{st.presentCount}</td>
                          <td className="py-3.5 px-4 text-red-400 font-bold">{st.absentCount}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                                st.percentage >= 75
                                  ? "text-emerald-400 bg-emerald-950/80"
                                  : "text-amber-400 bg-amber-950/80"
                              }`}
                            >
                              {st.percentage}%
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
