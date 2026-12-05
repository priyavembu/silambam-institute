import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { Batch, BELT_LEVELS, Student } from "../../types";
import {
  Users,
  Search,
  Filter,
  Plus,
  Eye,
  Edit2,
  UserX,
  UserCheck,
  RefreshCw,
  X,
  Check,
  Phone,
  Calendar,
  Shield,
  CreditCard,
  Award,
  Printer,
  Sparkles,
} from "lucide-react";

export const StudentsView: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBatch, setSelectedBatch] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedBelt, setSelectedBelt] = useState<string>("");

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedCertStudent, setSelectedCertStudent] = useState<Student | null>(null);
  const [error, setError] = useState<string | null>(null);


  // Form states
  const [formData, setFormData] = useState({
    fullName: "",
    gender: "Male",
    dateOfBirth: "",
    bloodGroup: "O+",
    heightCm: "",
    weightKg: "",
    community: "",
    education: "",
    email: "",
    photoUrl: "",
    bodyScars: "",
    identificationMarks: "",
    previousExperience: "",
    experienceDuration: "",
    parentName: "",
    phone: "",
    alternatePhone: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    address: "",
    aadharNumber: "",
    birthCertificateNumber: "",
    trainingCategory: "Traditional Silambam",
    preferredTiming: "காலை 6:00 AM - 7:00 AM",
    batchId: "",
    beltLevel: "White",
    status: "Active",
    monthlyFee: "1200",
    joiningDate: new Date().toISOString().split("T")[0],
    rulesAgreed: true,
    notes: "",
  });


  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.getStudents({
        search: searchTerm || undefined,
        batchId: selectedBatch ? parseInt(selectedBatch, 10) : undefined,
        status: selectedStatus || undefined,
        beltLevel: selectedBelt || undefined,
      });
      setStudents(res.items);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "Could not load students.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.getBatches().then(setBatches).catch(console.error);
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [searchTerm, selectedBatch, selectedStatus, selectedBelt]);

  const handleDeactivate = async (id: number) => {
    if (confirm("Are you sure you want to deactivate this student?")) {
      await api.deactivateStudent(id);
      fetchStudents();
    }
  };

  const handleActivate = async (id: number) => {
    await api.activateStudent(id);
    fetchStudents();
  };

  const handleOpenAdd = () => {
    setFormData({
      fullName: "",
      gender: "Male",
      dateOfBirth: "",
      bloodGroup: "O+",
      heightCm: "",
      weightKg: "",
      community: "",
      education: "",
      email: "",
      photoUrl: "",
      bodyScars: "",
      identificationMarks: "",
      previousExperience: "",
      experienceDuration: "",
      parentName: "",
      phone: "",
      alternatePhone: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      address: "",
      aadharNumber: "",
      birthCertificateNumber: "",
      trainingCategory: "Traditional Silambam",
      preferredTiming: "காலை 6:00 AM - 7:00 AM",
      batchId: batches.length > 0 ? batches[0].id.toString() : "",
      beltLevel: "White",
      status: "Active",
      monthlyFee: "1200",
      joiningDate: new Date().toISOString().split("T")[0],
      rulesAgreed: true,
      notes: "",
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (s: Student) => {
    setSelectedStudent(s);
    setFormData({
      fullName: s.fullName,
      gender: s.gender,
      dateOfBirth: s.dateOfBirth.split("T")[0],
      bloodGroup: s.bloodGroup,
      heightCm: s.heightCm?.toString() || "",
      weightKg: s.weightKg?.toString() || "",
      community: s.community || "",
      education: s.education || "",
      email: s.email || "",
      photoUrl: s.photoUrl || "",
      bodyScars: s.bodyScars || "",
      identificationMarks: s.identificationMarks || "",
      previousExperience: s.previousExperience || "",
      experienceDuration: s.experienceDuration || "",
      parentName: s.parentName,
      phone: s.phone,
      alternatePhone: s.alternatePhone || "",
      emergencyContactName: s.emergencyContactName || "",
      emergencyContactPhone: s.emergencyContactPhone || "",
      address: s.address,
      aadharNumber: s.aadharNumber || "",
      birthCertificateNumber: s.birthCertificateNumber || "",
      trainingCategory: s.trainingCategory || "Traditional Silambam",
      preferredTiming: s.preferredTiming || "காலை 6:00 AM - 7:00 AM",
      batchId: s.batchId?.toString() || "",
      beltLevel: s.beltLevel,
      status: s.status,
      monthlyFee: s.monthlyFee ? s.monthlyFee.toString() : "1200",
      joiningDate: s.joiningDate.split("T")[0],
      rulesAgreed: s.rulesAgreed ?? true,
      notes: s.notes || "",
    });
    setIsEditModalOpen(true);
  };

  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createStudent({
        fullName: formData.fullName,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
        bloodGroup: formData.bloodGroup,
        heightCm: formData.heightCm ? parseFloat(formData.heightCm) : null,
        weightKg: formData.weightKg ? parseFloat(formData.weightKg) : null,
        community: formData.community || null,
        education: formData.education || null,
        email: formData.email || null,
        photoUrl: formData.photoUrl || null,
        bodyScars: formData.bodyScars || null,
        identificationMarks: formData.identificationMarks || null,
        previousExperience: formData.previousExperience || null,
        experienceDuration: formData.experienceDuration || null,
        parentName: formData.parentName,
        phone: formData.phone,
        alternatePhone: formData.alternatePhone || null,
        emergencyContactName: formData.emergencyContactName || null,
        emergencyContactPhone: formData.emergencyContactPhone || null,
        address: formData.address,
        aadharNumber: formData.aadharNumber || null,
        birthCertificateNumber: formData.birthCertificateNumber || null,
        trainingCategory: formData.trainingCategory,
        preferredTiming: formData.preferredTiming,
        batchId: formData.batchId ? parseInt(formData.batchId, 10) : null,
        beltLevel: formData.beltLevel,
        status: formData.status,
        monthlyFee: formData.monthlyFee ? parseFloat(formData.monthlyFee) : 1200,
        joiningDate: formData.joiningDate,
        rulesAgreed: formData.rulesAgreed,
        notes: formData.notes || null,
      });
      setIsAddModalOpen(false);
      fetchStudents();
    } catch (err: any) {
      alert(err.message || "Could not create student");
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    try {
      await api.updateStudent(selectedStudent.id, {
        fullName: formData.fullName,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
        bloodGroup: formData.bloodGroup,
        heightCm: formData.heightCm ? parseFloat(formData.heightCm) : null,
        weightKg: formData.weightKg ? parseFloat(formData.weightKg) : null,
        community: formData.community || null,
        education: formData.education || null,
        email: formData.email || null,
        photoUrl: formData.photoUrl || null,
        bodyScars: formData.bodyScars || null,
        identificationMarks: formData.identificationMarks || null,
        previousExperience: formData.previousExperience || null,
        experienceDuration: formData.experienceDuration || null,
        parentName: formData.parentName,
        phone: formData.phone,
        alternatePhone: formData.alternatePhone || null,
        emergencyContactName: formData.emergencyContactName || null,
        emergencyContactPhone: formData.emergencyContactPhone || null,
        address: formData.address,
        aadharNumber: formData.aadharNumber || null,
        birthCertificateNumber: formData.birthCertificateNumber || null,
        trainingCategory: formData.trainingCategory,
        preferredTiming: formData.preferredTiming,
        batchId: formData.batchId ? parseInt(formData.batchId, 10) : null,
        beltLevel: formData.beltLevel,
        status: formData.status,
        monthlyFee: formData.monthlyFee ? parseFloat(formData.monthlyFee) : 1200,
        joiningDate: formData.joiningDate,
        rulesAgreed: formData.rulesAgreed,
        notes: formData.notes || null,
      });
      setIsEditModalOpen(false);
      fetchStudents();
    } catch (err: any) {
      alert(err.message || "Could not update student");
    }
  };


  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-2xl bg-amber-950/70 border border-amber-600/70 text-amber-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-lg">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-bold text-sm text-white">{error}</p>
              <p className="text-xs text-amber-300/90">
                Your session token may have expired. Please click <span className="font-bold underline text-white">Sign Out</span> on the bottom left and log in again (admin / Admin@123).
              </p>
            </div>
          </div>
          <button
            onClick={() => fetchStudents()}
            className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all self-start sm:self-auto"
          >
            Retry Fetch
          </button>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
            STUDENT DIRECTORY
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage registrations, belt progressions, batch assignments, and personal records.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Enroll New Student</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search name, ID, phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Batch Filter */}
        <div>
          <select
            value={selectedBatch}
            onChange={(e) => setSelectedBatch(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
          >
            <option value="">All Batches</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Belt Filter */}
        <div>
          <select
            value={selectedBelt}
            onChange={(e) => setSelectedBelt(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
          >
            <option value="">All Belt Levels</option>
            {BELT_LEVELS.map((belt) => (
              <option key={belt} value={belt}>
                {belt} Belt
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/70 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Student ID</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Belt Rank</th>
                <th className="py-3 px-4">Batch</th>
                <th className="py-3 px-4">Monthly Fee</th>
                <th className="py-3 px-4">Parent & Phone</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-amber-500" />
                    Loading students...
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-slate-500">
                    No students match your search filters.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                      {student.studentId}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm">{student.fullName}</div>
                      <div className="text-[11px] text-slate-400">
                        {student.gender} • Blood: {student.bloodGroup}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-800 border border-slate-700 text-amber-300">
                        <Award className="w-3 h-3 mr-1 text-amber-400" />
                        {student.beltLevel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">
                      {student.batchName || <span className="text-slate-500">Unassigned</span>}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-amber-400">
                        ₹{(student.monthlyFee || 1200).toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-400">/ month</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-white font-medium">{student.parentName}</div>
                      <div className="text-slate-400 text-[11px] flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-500" />
                        {student.phone}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          student.status === "Active"
                            ? "bg-emerald-950/80 text-emerald-400 border border-emerald-800"
                            : "bg-slate-800 text-slate-400 border border-slate-700"
                        }`}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1">

                      <button
                        title="View Profile Details"
                        onClick={() => {
                          setSelectedStudent(student);
                          setIsViewModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        title="சான்றிதழ் / Print Belt Certificate"
                        onClick={() => setSelectedCertStudent(student)}
                        className="p-1.5 rounded-lg bg-amber-950/70 hover:bg-amber-900 border border-amber-700/60 text-amber-300 hover:text-amber-200"
                      >
                        <Award className="w-3.5 h-3.5" />
                      </button>

                      <button
                        title="Edit Details"
                        onClick={() => handleOpenEdit(student)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 hover:text-amber-300"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      {student.status === "Active" ? (
                        <button
                          title="Deactivate Student"
                          onClick={() => handleDeactivate(student.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-950/80 text-red-400"
                        >
                          <UserX className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          title="Reactivate Student"
                          onClick={() => handleActivate(student.id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-emerald-950/80 text-emerald-400"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW DETAILS MODAL */}
      {isViewModalOpen && selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl text-white relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsViewModalOpen(false)}
              className="absolute top-6 right-6 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">{selectedStudent.fullName}</h3>
                <p className="text-xs font-mono text-amber-400 font-bold">{selectedStudent.studentId}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-950 p-4 rounded-2xl border border-slate-800 mb-6">
              <div>
                <span className="text-slate-400">Belt Rank:</span>
                <p className="font-bold text-amber-400 text-sm">{selectedStudent.beltLevel}</p>
              </div>
              <div>
                <span className="text-slate-400">Monthly Fee / கட்டணம்:</span>
                <p className="font-bold text-emerald-400 text-sm">
                  ₹{(selectedStudent.monthlyFee || 1200).toLocaleString()} / month
                </p>
              </div>
              <div>
                <span className="text-slate-400">Current Batch:</span>
                <p className="font-semibold text-white">{selectedStudent.batchName || "Unassigned"}</p>
              </div>

              <div>
                <span className="text-slate-400">Discipline / பயிற்சி:</span>
                <p className="font-bold text-amber-400 text-xs">{selectedStudent.trainingCategory}</p>
              </div>
              <div>
                <span className="text-slate-400">Timing Slot / நேரம்:</span>
                <p className="font-semibold text-white text-xs">{selectedStudent.preferredTiming || "Regular Batch"}</p>
              </div>
              <div>
                <span className="text-slate-400">கல்வி / Education:</span>
                <p className="font-medium text-slate-200">{selectedStudent.education || "N/A"}</p>
              </div>
              <div>
                <span className="text-slate-400">Email:</span>
                <p className="font-medium text-slate-200">{selectedStudent.email || "N/A"}</p>
              </div>
              <div>
                <span className="text-slate-400">உடலின் தழும்பு / Scars:</span>
                <p className="font-medium text-slate-200">{selectedStudent.bodyScars || "None"}</p>
              </div>
              <div>
                <span className="text-slate-400">பிறந்த அடையாளம் / Birthmarks:</span>
                <p className="font-medium text-slate-200">{selectedStudent.identificationMarks || "None"}</p>
              </div>
              <div>
                <span className="text-slate-400">முந்தைய அனுபவம் / Experience:</span>
                <p className="font-medium text-slate-200">
                  {selectedStudent.previousExperience || "None"}{" "}
                  {selectedStudent.experienceDuration ? `(${selectedStudent.experienceDuration})` : ""}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Gender & DOB:</span>
                <p className="font-medium text-slate-200">
                  {selectedStudent.gender} • {selectedStudent.dateOfBirth.split("T")[0]}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Blood Group:</span>
                <p className="font-semibold text-white">{selectedStudent.bloodGroup}</p>
              </div>
              <div>
                <span className="text-slate-400">Height & Weight:</span>
                <p className="font-medium text-slate-200">
                  {selectedStudent.heightCm ? `${selectedStudent.heightCm} cm` : "N/A"} /{" "}
                  {selectedStudent.weightKg ? `${selectedStudent.weightKg} kg` : "N/A"}
                </p>
              </div>
              <div>
                <span className="text-slate-400">Community:</span>
                <p className="font-medium text-slate-200">{selectedStudent.community || "N/A"}</p>
              </div>
              <div>
                <span className="text-slate-400">Parent / Guardian:</span>
                <p className="font-semibold text-white">{selectedStudent.parentName}</p>
              </div>
              <div>
                <span className="text-slate-400">Primary Phone:</span>
                <p className="font-semibold text-white">{selectedStudent.phone}</p>
              </div>
              <div className="col-span-2">
                <span className="text-slate-400">Residential Address:</span>
                <p className="font-medium text-slate-200">{selectedStudent.address}</p>
              </div>
              {selectedStudent.emergencyContactName && (
                <div className="col-span-2">
                  <span className="text-slate-400">Emergency Contact:</span>
                  <p className="font-medium text-slate-200">
                    {selectedStudent.emergencyContactName} ({selectedStudent.emergencyContactPhone})
                  </p>
                </div>
              )}
              {selectedStudent.aadharNumber && (
                <div>
                  <span className="text-slate-400">Aadhar:</span>
                  <p className="font-mono text-slate-200">{selectedStudent.aadharNumber}</p>
                </div>
              )}
              {selectedStudent.birthCertificateNumber && (
                <div>
                  <span className="text-slate-400">Birth Certificate:</span>
                  <p className="font-mono text-slate-200">{selectedStudent.birthCertificateNumber}</p>
                </div>
              )}
              <div className="col-span-2 pt-2 border-t border-slate-800 flex justify-between">
                <span>Total Fees Paid:</span>
                <span className="font-bold text-emerald-400">₹{selectedStudent.totalFeesPaid.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => setIsViewModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs"
            >
              Close Profile
            </button>
          </div>
        </div>
      )}

      {/* ADD / EDIT STUDENT MODAL */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl text-white relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                setIsAddModalOpen(false);
                setIsEditModalOpen(false);
              }}
              className="absolute top-6 right-6 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white mb-6">
              {isAddModalOpen ? "Enroll New Student" : `Edit Student (${selectedStudent?.studentId})`}
            </h3>

            <form onSubmit={isAddModalOpen ? handleSaveAdd : handleSaveEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-medium mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Gender *</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={formData.dateOfBirth}
                    onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Blood Group *</label>
                  <select
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Belt Level</label>
                  <select
                    value={formData.beltLevel}
                    onChange={(e) => setFormData({ ...formData, beltLevel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    {BELT_LEVELS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Assigned Batch</label>
                  <select
                    value={formData.batchId}
                    onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="">-- None / Unassigned --</option>
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Monthly Fee / மாதக் கட்டணம் (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="50"
                    placeholder="e.g. 1000, 1200, 1500"
                    value={formData.monthlyFee}
                    onChange={(e) => setFormData({ ...formData, monthlyFee: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-amber-400 font-bold"
                  />
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Individual fee for this student (supports concessions, siblings, special batches)
                  </p>
                </div>


                <div>
                  <label className="block text-slate-300 font-medium mb-1">Parent Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.parentName}
                    onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">கல்வி / Education</label>
                  <input
                    type="text"
                    placeholder="e.g. 8th Std / College"
                    value={formData.education}
                    onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Height (cm) / Weight (kg)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="0.1"
                      placeholder="Height"
                      value={formData.heightCm}
                      onChange={(e) => setFormData({ ...formData, heightCm: e.target.value })}
                      className="w-full px-2 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                    <input
                      type="number"
                      step="0.1"
                      placeholder="Weight"
                      value={formData.weightKg}
                      onChange={(e) => setFormData({ ...formData, weightKg: e.target.value })}
                      className="w-full px-2 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Community / சமுதாயம்</label>
                  <input
                    type="text"
                    value={formData.community}
                    onChange={(e) => setFormData({ ...formData, community: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Discipline / பயிற்சி வகை</label>
                  <input
                    type="text"
                    placeholder="e.g. Traditional Silambam"
                    value={formData.trainingCategory}
                    onChange={(e) => setFormData({ ...formData, trainingCategory: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Timing Slot / விருப்ப நேரம்</label>
                  <input
                    type="text"
                    placeholder="e.g. காலை 6:00 AM - 7:00 AM"
                    value={formData.preferredTiming}
                    onChange={(e) => setFormData({ ...formData, preferredTiming: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">உடலின் தழும்பு / Scars</label>
                  <input
                    type="text"
                    placeholder="Body scar / marks"
                    value={formData.bodyScars}
                    onChange={(e) => setFormData({ ...formData, bodyScars: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">பிறந்த அடையாளம் / Birthmarks</label>
                  <input
                    type="text"
                    placeholder="Identification marks"
                    value={formData.identificationMarks}
                    onChange={(e) => setFormData({ ...formData, identificationMarks: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Previous Experience & Duration</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Experience"
                      value={formData.previousExperience}
                      onChange={(e) => setFormData({ ...formData, previousExperience: e.target.value })}
                      className="w-full px-2 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                    <input
                      type="text"
                      placeholder="Duration (e.g. 6 mos)"
                      value={formData.experienceDuration}
                      onChange={(e) => setFormData({ ...formData, experienceDuration: e.target.value })}
                      className="w-full px-2 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-medium mb-1">Address *</label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CERTIFICATE MODAL (சான்றிதழ் அச்சிடுதல் - Image 6, #2) */}
      {selectedCertStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="bg-slate-900 border border-amber-500/40 rounded-3xl max-w-3xl w-full p-6 shadow-2xl text-white relative max-h-[95vh] overflow-y-auto">
            {/* Modal Controls */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6 print:hidden">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">சான்றிதழ் மாதிரி / Belt Rank Certificate</h3>
                  <p className="text-xs text-slate-400">Official printable grading certificate for student</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-2 shadow-lg shadow-amber-500/20"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Certificate / அச்சிடு</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCertStudent(null)}
                  className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* PRINTABLE CERTIFICATE CARD */}
            <div
              id="printable-certificate"
              className="relative p-8 sm:p-12 bg-gradient-to-b from-amber-50/95 via-white to-amber-50/95 text-slate-900 rounded-2xl border-8 border-double border-amber-600 shadow-xl overflow-hidden font-serif"
            >
              {/* Corner Ornaments */}
              <div className="absolute top-3 left-3 text-amber-700 text-xl font-bold">❖</div>
              <div className="absolute top-3 right-3 text-amber-700 text-xl font-bold">❖</div>
              <div className="absolute bottom-3 left-3 text-amber-700 text-xl font-bold">❖</div>
              <div className="absolute bottom-3 right-3 text-amber-700 text-xl font-bold">❖</div>

              {/* Watermark Logo */}
              <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                <Shield className="w-96 h-96 text-amber-900" />
              </div>

              {/* Header */}
              <div className="text-center relative z-10 mb-6">
                <div className="flex items-center justify-center space-x-2 text-amber-700 mb-1">
                  <Sparkles className="w-5 h-5" />
                  <span className="text-xs font-sans tracking-widest uppercase font-bold">
                    வீரத்தமிழர் பாரம்பரிய தற்காப்புக் கலைக் கழகம்
                  </span>
                  <Sparkles className="w-5 h-5" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-amber-950 tracking-wide uppercase font-serif">
                  VEERA TAMIL SILAMBAM ACADEMY
                </h1>
                <p className="text-xs text-amber-800 font-sans tracking-wider mt-0.5">
                  Regd. Traditional Martial Arts Gurukulam • Affiliated to State Federation • Tamil Nadu
                </p>
                <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-amber-600 to-transparent mx-auto mt-2"></div>
              </div>

              {/* Title */}
              <div className="text-center relative z-10 my-4">
                <span className="inline-block px-5 py-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs sm:text-sm font-bold tracking-widest uppercase shadow-sm">
                  சான்றிதழ் / CERTIFICATE OF MERIT & PROFICIENCY
                </span>
              </div>

              {/* Certificate Body */}
              <div className="text-center space-y-4 my-6 text-sm sm:text-base leading-relaxed relative z-10">
                <p className="text-slate-600 italic font-sans text-xs sm:text-sm">
                  This is proudly presented to certify that
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-amber-900 font-serif underline decoration-amber-400 underline-offset-8">
                  {selectedCertStudent.fullName}
                </h2>
                <p className="text-xs font-mono font-bold text-slate-700">
                  Student Reg. No: <span className="text-amber-800">{selectedCertStudent.studentId}</span>
                </p>

                <p className="text-slate-700 font-sans text-xs sm:text-sm max-w-lg mx-auto">
                  has successfully passed the comprehensive grading assessment and fulfilled all practical, traditional, and discipline requirements in{" "}
                  <strong className="text-amber-900">{selectedCertStudent.trainingCategory || "சிலம்பம் (Silambam)"}</strong> at{" "}
                  <span className="font-semibold">{selectedCertStudent.trainingCenter || "Tirunelveli Central Gurukulam"}</span>.
                </p>

                <div className="py-2">
                  <div className="inline-block px-6 py-2 rounded-xl bg-gradient-to-r from-amber-900 to-amber-950 text-amber-200 border border-amber-600 font-bold text-base sm:text-lg shadow-md font-sans">
                    Awarded Belt Rank: {selectedCertStudent.beltLevel}
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-4 text-xs text-slate-600 font-sans">
                  <span><strong>Date of Joining:</strong> {new Date(selectedCertStudent.joiningDate).toLocaleDateString()}</span>
                  <span>•</span>
                  <span><strong>Blood Group:</strong> {selectedCertStudent.bloodGroup || "O+"}</span>
                  <span>•</span>
                  <span><strong>Date of Examination:</strong> {new Date().toLocaleDateString()}</span>
                </div>
              </div>

              {/* Signatures & Seal */}
              <div className="grid grid-cols-3 items-end pt-8 mt-6 border-t border-amber-200 text-center text-xs font-sans relative z-10">
                <div>
                  <div className="h-10 flex items-center justify-center font-serif italic text-slate-400 text-sm">
                    M. Sundar Asan
                  </div>
                  <div className="w-28 h-px bg-slate-400 mx-auto mb-1"></div>
                  <p className="font-bold text-slate-800">முதன்மையாசிரியர் / Head Asan</p>
                  <p className="text-[10px] text-slate-500">Chief Master & Founder</p>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <div className="w-16 h-16 rounded-full border-2 border-dashed border-amber-700 flex items-center justify-center text-center p-1 bg-amber-50">
                    <span className="text-[9px] font-bold text-amber-800 leading-tight uppercase">
                      OFFICIAL<br />SEAL / முத்திரை
                    </span>
                  </div>
                </div>

                <div>
                  <div className="h-10 flex items-center justify-center font-serif italic text-slate-400 text-sm">
                    K. Rajan
                  </div>
                  <div className="w-28 h-px bg-slate-400 mx-auto mb-1"></div>
                  <p className="font-bold text-slate-800">செயலாளர் / Secretary</p>
                  <p className="text-[10px] text-slate-500">Managing Committee</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
