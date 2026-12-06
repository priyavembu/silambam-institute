import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { Batch, ClassSessionSummary, DailyAttendanceReport, MonthlyAttendanceReport, Student } from "../../types";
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
  Briefcase,
  Plus,
  MapPin,
  X,
  Search,
  Trash2,
} from "lucide-react";
import { StaffAttendanceRecord } from "../../types";

export const AttendanceView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"mark" | "sessions" | "daily" | "monthly" | "staff">("mark");
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedBatchId, setSelectedBatchId] = useState<number | "">("");
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );

  // Image 6: Staff வருகை பதிவு (Admin) state
  const [staffRecords, setStaffRecords] = useState<StaffAttendanceRecord[]>(() => {
    try {
      const stored = localStorage.getItem("silambam_staff_attendance");
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error(e);
    }
    // Default seed records matching notebook (Image 3 & Image 6)
    return [
      {
        id: "STAFF-ATT-001",
        staffName: "Master Saravanan (Black Belt Chief Trainer)",
        trainingLocation: "Tirunelveli Main Gurukulam",
        trainingDiscipline: "சிலம்பம் (ஒற்றைக்கம்பு & சுருள்வாள்)",
        date: new Date().toISOString().split("T")[0],
        time: "06:00 AM - 08:30 AM",
        remarks: "Advanced weapon sparring & footwork",
      },
      {
        id: "STAFF-ATT-002",
        staffName: "Trainer Karthik",
        trainingLocation: "Palayamkottai Sports Center",
        trainingDiscipline: "கராத்தே & டேக்வாண்டோ",
        date: new Date().toISOString().split("T")[0],
        time: "05:30 PM - 07:00 PM",
        remarks: "Kicking combinations and belt grading drills",
      },
      {
        id: "STAFF-ATT-003",
        staffName: "Master Saravanan",
        trainingLocation: "High Ground Weekend Center",
        trainingDiscipline: "வில்வித்தை & மல்லர் கம்பம்",
        date: new Date(Date.now() - 86400000).toISOString().split("T")[0],
        time: "07:00 AM - 09:30 AM",
        remarks: "Traditional archery target practice",
      },
    ];
  });

  const [isAddStaffModalOpen, setIsAddStaffModalOpen] = useState(false);
  const [staffSearch, setStaffSearch] = useState("");
  const [staffForm, setStaffForm] = useState({
    staffName: "Master Saravanan (Chief Trainer)",
    trainingLocation: "Tirunelveli Main Gurukulam",
    trainingDiscipline: "சிலம்பம் (Silambam)",
    date: new Date().toISOString().split("T")[0],
    time: "06:00 AM - 07:30 AM",
    remarks: "",
  });

  const saveStaffRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const newRecord: StaffAttendanceRecord = {
      id: `STAFF-ATT-${Date.now().toString().slice(-4)}`,
      staffName: staffForm.staffName.trim(),
      trainingLocation: staffForm.trainingLocation.trim(),
      trainingDiscipline: staffForm.trainingDiscipline.trim(),
      date: staffForm.date,
      time: staffForm.time.trim(),
      remarks: staffForm.remarks.trim() || undefined,
    };
    const updated = [newRecord, ...staffRecords];
    setStaffRecords(updated);
    try {
      localStorage.setItem("silambam_staff_attendance", JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
    setIsAddStaffModalOpen(false);
    setSuccessMsg("Staff attendance successfully recorded!");
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const deleteStaffRecord = (id: string) => {
    if (confirm("Delete this staff attendance record?")) {
      const updated = staffRecords.filter((r) => r.id !== id);
      setStaffRecords(updated);
      try {
        localStorage.setItem("silambam_staff_attendance", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
    }
  };


  // Mark Attendance state (all active students + filters + multi-class selection)
  const [batchStudents, setBatchStudents] = useState<Student[]>([]);
  const [selectedForClass, setSelectedForClass] = useState<Record<number, boolean>>({});
  const [markSearch, setMarkSearch] = useState("");
  const [markFilterBatch, setMarkFilterBatch] = useState<string>("all");
  const [markFilterDiscipline, setMarkFilterDiscipline] = useState<string>("all");
  const [markFilterBelt, setMarkFilterBelt] = useState<string>("all");
  const [showOnlySelected, setShowOnlySelected] = useState(false);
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

  // Class Sessions Conducted state (for irregular classes)
  const [classSessions, setClassSessions] = useState<ClassSessionSummary[]>([]);
  const [sessionFilterBatch, setSessionFilterBatch] = useState<string>("all");
  const [sessionFilterMonth, setSessionFilterMonth] = useState<string>("all");
  const [alreadyMarkedForDate, setAlreadyMarkedForDate] = useState(false);

  useEffect(() => {
    api.getBatches().then((b) => {
      setBatches(b);
      if (b.length > 0 && selectedBatchId === "") {
        setSelectedBatchId(b[0].id);
      }
    });
  }, []);

  // Fetch ALL active students AND any already-saved attendance for (selectedBatchId, selectedDate)
  useEffect(() => {
    if (typeof selectedBatchId === "number") {
      Promise.all([
        api.getStudents({ status: "Active", pageSize: 200 }),
        api.getDailyAttendance(selectedDate, selectedBatchId).catch(() => null),
      ]).then(([pagedStuds, existingDaily]) => {
        const studs = pagedStuds.items;
        setBatchStudents(studs);
        const initial: Record<number, { status: string; remarks: string }> = {};
        const initialSelected: Record<number, boolean> = {};
        const hasExisting = Boolean(existingDaily && existingDaily.records.length > 0);
        setAlreadyMarkedForDate(hasExisting);

        studs.forEach((s) => {
          const saved = existingDaily?.records.find((r) => r.studentId === s.id);
          initial[s.id] = {
            status: saved ? saved.status : "Present",
            remarks: saved?.remarks || "",
          };
          // Include if already saved for this class+date, OR (if new session) enrolled in this batch
          initialSelected[s.id] = hasExisting ? Boolean(saved) : s.batchId === selectedBatchId;
        });
        setAttendanceState(initial);
        setSelectedForClass(initialSelected);
      });
    }
  }, [selectedBatchId, selectedDate]);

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

  // Fetch Class Sessions Conducted
  const fetchClassSessions = async () => {
    try {
      const bId = sessionFilterBatch !== "all" ? parseInt(sessionFilterBatch, 10) : undefined;
      const m = sessionFilterMonth !== "all" ? parseInt(sessionFilterMonth, 10) : undefined;
      const y = m ? monthlyYear : undefined;
      const data = await api.getClassSessions(bId, y, m);
      setClassSessions(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (activeTab === "daily") fetchDailyReport();
    if (activeTab === "monthly") fetchMonthlyReport();
    if (activeTab === "sessions") fetchClassSessions();
  }, [activeTab, selectedBatchId, selectedDate, monthlyYear, monthlyMonth, sessionFilterBatch, sessionFilterMonth]);

  const uniqueDisciplines = Array.from(
    new Set(batchStudents.map((s) => s.trainingCategory).filter(Boolean))
  );
  const uniqueBelts = Array.from(
    new Set(batchStudents.map((s) => s.beltLevel).filter(Boolean))
  );

  const filteredMarkStudents = batchStudents.filter((s) => {
    if (showOnlySelected && !selectedForClass[s.id]) return false;
    if (markFilterBatch === "this_class" && s.batchId !== selectedBatchId) return false;
    if (
      markFilterBatch !== "all" &&
      markFilterBatch !== "this_class" &&
      (s.batchId?.toString() || "none") !== markFilterBatch
    )
      return false;
    if (markFilterDiscipline !== "all" && s.trainingCategory !== markFilterDiscipline) return false;
    if (markFilterBelt !== "all" && s.beltLevel !== markFilterBelt) return false;
    if (markSearch.trim()) {
      const q = markSearch.toLowerCase();
      const match =
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const selectedCount = batchStudents.filter((s) => selectedForClass[s.id]).length;

  const handleToggleStudent = (studentId: number) => {
    setSelectedForClass((prev) => ({ ...prev, [studentId]: !prev[studentId] }));
  };

  const handleSelectFiltered = (select: boolean) => {
    setSelectedForClass((prev) => {
      const next = { ...prev };
      filteredMarkStudents.forEach((s) => {
        next[s.id] = select;
      });
      return next;
    });
  };

  const handleMarkAll = (status: string) => {
    setAttendanceState((prev) => {
      const next = { ...prev };
      filteredMarkStudents.forEach((s) => {
        next[s.id] = { ...next[s.id], status };
      });
      return next;
    });
    setSelectedForClass((prev) => {
      const next = { ...prev };
      filteredMarkStudents.forEach((s) => {
        next[s.id] = true;
      });
      return next;
    });
  };

  const handleStatusChange = (studentId: number, status: string) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], status },
    }));
    setSelectedForClass((prev) => ({ ...prev, [studentId]: true }));
  };

  const handleRemarksChange = (studentId: number, remarks: string) => {
    setAttendanceState((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], remarks },
    }));
  };

  const handleSaveAttendance = async () => {
    if (typeof selectedBatchId !== "number") return;
    const studentsToSave = batchStudents.filter((s) => selectedForClass[s.id]);
    if (studentsToSave.length === 0) {
      alert("Please select at least 1 student for this class before saving.");
      return;
    }
    setSaving(true);
    setSuccessMsg(null);
    try {
      const items = studentsToSave.map((s) => ({
        studentId: s.id,
        status: attendanceState[s.id]?.status || "Present",
        remarks: attendanceState[s.id]?.remarks || undefined,
      }));

      await api.submitBatchAttendance({
        batchId: selectedBatchId,
        date: selectedDate,
        attendances: items,
      });

      setAlreadyMarkedForDate(true);
      setSuccessMsg(`Attendance saved for ${studentsToSave.length} student(s) in this class!`);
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
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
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
          onClick={() => setActiveTab("sessions")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "sessions"
              ? "bg-slate-800 text-emerald-400 border border-emerald-800/60"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Class Sessions Held</span>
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
          <span>Monthly & Class Report</span>
        </button>

        <button
          onClick={() => setActiveTab("staff")}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === "staff"
              ? "bg-amber-950/40 text-amber-400 border border-amber-800/60"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Staff வருகை பதிவு ({staffRecords.length})</span>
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
                {alreadyMarkedForDate && (
                  <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                    ✓ Already Recorded (Editing)
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 font-bold text-xs">
                {selectedCount} Selected for This Class
              </span>
              <button
                type="button"
                onClick={() => handleMarkAll("Present")}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-semibold text-xs border border-slate-700"
              >
                ✓ Mark Filtered Present
              </button>
              <button
                type="button"
                onClick={() => handleMarkAll("Absent")}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-red-400 font-semibold text-xs border border-slate-700"
              >
                ✗ Mark Filtered Absent
              </button>
            </div>
          </div>

          {/* Step 2: Filter Student List (Supports Students Attending Multiple Classes) */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                Filter Students (Students can attend multiple classes)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowOnlySelected(!showOnlySelected)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                    showOnlySelected
                      ? "bg-amber-500 text-slate-950 border-amber-500"
                      : "bg-slate-950 text-slate-300 border-slate-700 hover:border-slate-500"
                  }`}
                >
                  {showOnlySelected ? `Showing Selected (${selectedCount})` : `Show Only Selected (${selectedCount})`}
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectFiltered(true)}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px]"
                >
                  Select Filtered
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectFiltered(false)}
                  className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-700 text-[11px]"
                >
                  Unselect Filtered
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search Name, ID, Phone..."
                  value={markSearch}
                  onChange={(e) => setMarkSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <select
                value={markFilterBatch}
                onChange={(e) => setMarkFilterBatch(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="all">All Batches (Show All Students)</option>
                <option value="this_class">Students Assigned to This Class Only</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id.toString()}>
                    Batch: {b.name}
                  </option>
                ))}
              </select>

              <select
                value={markFilterDiscipline}
                onChange={(e) => setMarkFilterDiscipline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="all">All Disciplines / Arts</option>
                {uniqueDisciplines.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={markFilterBelt}
                onChange={(e) => setMarkFilterBelt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white focus:outline-none focus:border-amber-500"
              >
                <option value="all">All Belt Levels</option>
                {uniqueBelts.map((belt) => (
                  <option key={belt} value={belt}>
                    {belt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Student Roster for Marking */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            {filteredMarkStudents.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                No students match your current filter. Clear filters to see all students.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4 w-10">In Class</th>
                      <th className="py-3 px-4">Student ID</th>
                      <th className="py-3 px-4">Student Name</th>
                      <th className="py-3 px-4">Primary Class & Belt</th>
                      <th className="py-3 px-4">Attendance Status</th>
                      <th className="py-3 px-4">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredMarkStudents.map((s) => {
                      const isIncluded = Boolean(selectedForClass[s.id]);
                      const currentStatus = attendanceState[s.id]?.status || "Present";
                      return (
                        <tr
                          key={s.id}
                          className={`transition-colors ${
                            isIncluded ? "bg-slate-900 hover:bg-slate-800/50" : "opacity-55 hover:opacity-85"
                          }`}
                        >
                          <td className="py-3.5 px-4">
                            <input
                              type="checkbox"
                              checked={isIncluded}
                              onChange={() => handleToggleStudent(s.id)}
                              className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                            />
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                            {s.studentId}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-bold text-white text-sm">{s.fullName}</span>
                            <span className="block text-[11px] text-slate-400">{s.trainingCategory}</span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-300">
                            <div>{s.batchName || "Unassigned"}</div>
                            <span className="text-[11px] text-amber-300">{s.beltLevel}</span>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              {["Present", "Absent", "Late", "Excused"].map((st) => {
                                const isSelected = isIncluded && currentStatus === st;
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
              <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Only the <strong className="text-amber-400">{selectedCount} checked student(s)</strong> will be saved for this class.
                </span>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveAttendance}
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm shadow-md flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? "Saving Record..." : `Save Attendance (${selectedCount})`}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CLASS SESSIONS HELD (IRREGULAR CLASSES TRACKER) */}
      {activeTab === "sessions" && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">Filter by Class / Batch</label>
                <select
                  value={sessionFilterBatch}
                  onChange={(e) => setSessionFilterBatch(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                >
                  <option value="all">All Classes / Batches</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id.toString()}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1 font-medium">Filter by Month</label>
                <select
                  value={sessionFilterMonth}
                  onChange={(e) => setSessionFilterMonth(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs"
                >
                  <option value="all">All Months</option>
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={(i + 1).toString()}>
                      {new Date(2026, i, 1).toLocaleString("en-US", { month: "long" })}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-slate-400 block">Total Classes Conducted</span>
              <span className="text-xl font-black text-emerald-400">{classSessions.length} Sessions</span>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Class Date</th>
                    <th className="py-3 px-4">Class / Batch Name</th>
                    <th className="py-3 px-4">Students Marked</th>
                    <th className="py-3 px-4">Present</th>
                    <th className="py-3 px-4">Absent</th>
                    <th className="py-3 px-4">Attendance %</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {classSessions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-500">
                        No class sessions recorded for this filter yet. Mark attendance whenever a class is held!
                      </td>
                    </tr>
                  ) : (
                    classSessions.map((sess, idx) => {
                      const dateStr = sess.date.split("T")[0];
                      return (
                        <tr key={`${sess.batchId}-${dateStr}-${idx}`} className="hover:bg-slate-800/40">
                          <td className="py-3.5 px-4 font-mono font-bold text-amber-400">{dateStr}</td>
                          <td className="py-3.5 px-4 font-bold text-white">{sess.batchName}</td>
                          <td className="py-3.5 px-4 text-slate-300">{sess.totalMarked}</td>
                          <td className="py-3.5 px-4 text-emerald-400 font-bold">{sess.presentCount}</td>
                          <td className="py-3.5 px-4 text-red-400 font-bold">{sess.absentCount}</td>
                          <td className="py-3.5 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-800 text-amber-300">
                              {sess.attendanceRate}%
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedBatchId(sess.batchId);
                                setSelectedDate(dateStr);
                                setActiveTab("daily");
                              }}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px]"
                            >
                              View Students
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedBatchId(sess.batchId);
                                setSelectedDate(dateStr);
                                setActiveTab("mark");
                              }}
                              className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-[11px]"
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DAILY REPORT */}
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

          {monthlyReport && (() => {
            const sessionDates = Array.from(
              new Set(
                monthlyReport.students.flatMap((st) => Object.keys(st.dayStatuses || {}))
              )
            ).sort();

            return (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-slate-400">Class / Batch:</span>
                    <span className="ml-2 text-sm font-bold text-white">{monthlyReport.batchName}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400">Classes Conducted This Month:</span>
                    <span className="ml-2 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-950 text-emerald-400 border border-emerald-800">
                      {sessionDates.length} Class{sessionDates.length === 1 ? "" : "es"} Held
                    </span>
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-4">Student ID</th>
                          <th className="py-3 px-4">Student Name</th>
                          <th className="py-3 px-4">Classes Held</th>
                          <th className="py-3 px-4">Present</th>
                          <th className="py-3 px-4">Absent</th>
                          <th className="py-3 px-4">Turnout %</th>
                          {sessionDates.map((d) => (
                            <th key={d} className="py-3 px-2 text-center font-mono text-[10px] text-amber-400">
                              {d.slice(8, 10)}/{d.slice(5, 7)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {monthlyReport.students.length === 0 ? (
                          <tr>
                            <td colSpan={6 + sessionDates.length} className="py-8 text-center text-slate-500">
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
                              {sessionDates.map((d) => {
                                const status = st.dayStatuses?.[d];
                                const short =
                                  status === "Present"
                                    ? "P"
                                    : status === "Absent"
                                    ? "A"
                                    : status === "Late"
                                    ? "L"
                                    : status === "Excused"
                                    ? "E"
                                    : "—";
                                const badgeClass =
                                  status === "Present"
                                    ? "bg-emerald-950 text-emerald-400 border-emerald-800"
                                    : status === "Absent"
                                    ? "bg-red-950 text-red-400 border-red-800"
                                    : status
                                    ? "bg-amber-950 text-amber-300 border-amber-800"
                                    : "bg-slate-950 text-slate-600 border-slate-800";
                                return (
                                  <td key={d} className="py-3 px-2 text-center">
                                    <span
                                      title={`${d}: ${status || "Not Marked"}`}
                                      className={`inline-block w-6 py-0.5 rounded border text-[10px] font-bold ${badgeClass}`}
                                    >
                                      {short}
                                    </span>
                                  </td>
                                );
                              })}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* TAB 4: STAFF ATTENDANCE REGISTER / STAFF வருகை பதிவு (Image 6) */}
      {activeTab === "staff" && (
        <div className="space-y-6">
          {/* Action bar */}
          <div className="p-4 sm:p-5 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <Briefcase className="w-5 h-5 text-amber-400" />
                <h2 className="text-base font-bold text-white">Staff வருகை பதிவு (Admin Register)</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {staffRecords.length} பதிவுகள் (Records)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Track staff names, training centers/towns, disciplines taught, dates, and session timings (Image 6).
              </p>
            </div>

            <button
              onClick={() => setIsAddStaffModalOpen(true)}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>+ Record Staff Attendance (புதிய பதிவு)</span>
            </button>
          </div>

          {/* Search filter */}
          <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center max-w-md">
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Search by staff name, discipline, or training location..."
              value={staffSearch}
              onChange={(e) => setStaffSearch(e.target.value)}
              className="bg-transparent text-white text-xs placeholder-slate-500 focus:outline-none w-full"
            />
          </div>

          {/* Staff Attendance Table */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">1. பெயர் (Staff Name)</th>
                    <th className="py-3 px-4">2. பயிற்சி அளிக்கும் ஊர் (Town / Center)</th>
                    <th className="py-3 px-4">3. அளித்த பயிற்சி (Discipline Taught)</th>
                    <th className="py-3 px-4">4. தேதி (Date)</th>
                    <th className="py-3 px-4">5. நேரம் (Time)</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {staffRecords.filter(
                    (r) =>
                      r.staffName.toLowerCase().includes(staffSearch.toLowerCase()) ||
                      r.trainingLocation.toLowerCase().includes(staffSearch.toLowerCase()) ||
                      r.trainingDiscipline.toLowerCase().includes(staffSearch.toLowerCase())
                  ).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No staff attendance records match your search.
                      </td>
                    </tr>
                  ) : (
                    staffRecords
                      .filter(
                        (r) =>
                          r.staffName.toLowerCase().includes(staffSearch.toLowerCase()) ||
                          r.trainingLocation.toLowerCase().includes(staffSearch.toLowerCase()) ||
                          r.trainingDiscipline.toLowerCase().includes(staffSearch.toLowerCase())
                      )
                      .map((record) => (
                        <tr key={record.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white text-sm">{record.staffName}</div>
                            {record.remarks && (
                              <div className="text-[10px] text-slate-400 italic mt-0.5">
                                Note: {record.remarks}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5 text-slate-300">
                              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span>{record.trainingLocation}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-amber-300">
                            {record.trainingDiscipline}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-slate-300">{record.date}</td>
                          <td className="py-3.5 px-4 text-slate-300">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-500" />
                              <span>{record.time}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => deleteStaffRecord(record.id)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-950/80 text-slate-400 hover:text-red-400 transition-colors"
                              title="Delete Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Record Staff Attendance Modal */}
          {isAddStaffModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
              <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl text-white relative">
                <button
                  onClick={() => setIsAddStaffModalOpen(false)}
                  className="absolute top-6 right-6 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>

                <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-amber-400" />
                  <span>Staff வருகை பதிவு (Image 6)</span>
                </h3>
                <p className="text-xs text-slate-400 mb-6">
                  Log daily instructor discipline, branch location, and session hours.
                </p>

                <form onSubmit={saveStaffRecord} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      1. பெயர் (Staff / Trainer Name) *
                    </label>
                    <input
                      type="text"
                      required
                      value={staffForm.staffName}
                      onChange={(e) => setStaffForm({ ...staffForm, staffName: e.target.value })}
                      placeholder="e.g. Master Saravanan (Trainer) / Karthik"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      2. பயிற்சி அளிக்கும் ஊர் (Town / Center) *
                    </label>
                    <input
                      type="text"
                      required
                      value={staffForm.trainingLocation}
                      onChange={(e) => setStaffForm({ ...staffForm, trainingLocation: e.target.value })}
                      placeholder="e.g. Tirunelveli Central Gurukulam / Palayamkottai"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      3. அளித்த பயிற்சி (Discipline Taught) *
                    </label>
                    <input
                      type="text"
                      required
                      value={staffForm.trainingDiscipline}
                      onChange={(e) => setStaffForm({ ...staffForm, trainingDiscipline: e.target.value })}
                      placeholder="e.g. சிலம்பம் (ஒற்றைக்கம்பு & சுருள்வாள்) / கராத்தே / வில்வித்தை"
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-semibold text-amber-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">4. தேதி (Date) *</label>
                      <input
                        type="date"
                        required
                        value={staffForm.date}
                        onChange={(e) => setStaffForm({ ...staffForm, date: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-medium mb-1">5. நேரம் (Time) *</label>
                      <input
                        type="text"
                        required
                        value={staffForm.time}
                        onChange={(e) => setStaffForm({ ...staffForm, time: e.target.value })}
                        placeholder="e.g. 06:00 AM - 07:30 AM"
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      குறிப்புகள் / Remarks (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={staffForm.remarks}
                      onChange={(e) => setStaffForm({ ...staffForm, remarks: e.target.value })}
                      placeholder="Special focus, syllabus completed, or notes..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setIsAddStaffModalOpen(false)}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
                    >
                      Save Staff Record
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

