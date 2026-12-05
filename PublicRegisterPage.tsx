import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { Batch, Student, TRAINING_CATEGORIES, TIMING_SLOTS } from "../types";
import {
  User,
  Phone,
  FileText,
  Activity,
  CheckCircle,
  Printer,
  ArrowLeft,
  AlertCircle,
  Shield,
  Clock,
  Sparkles,
} from "lucide-react";

interface PublicRegisterPageProps {
  onNavigate: (view: "home" | "register" | "admin-login") => void;
}

export const PublicRegisterPage: React.FC<PublicRegisterPageProps> = ({ onNavigate }) => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [registeredStudent, setRegisteredStudent] = useState<Student | null>(null);

  const [formData, setFormData] = useState({
    // 1. Basic Info
    fullName: "",
    gender: "Male",
    dateOfBirth: "",
    bloodGroup: "O+",
    heightCm: "",
    weightKg: "",
    community: "",
    education: "",
    email: "",

    // 2. Physical & Identification
    bodyScars: "",
    identificationMarks: "",
    previousExperience: "",
    experienceDuration: "",

    // 3. Parent / Contact
    parentName: "",
    phone: "",
    alternatePhone: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    address: "",

    // 4. Documents
    aadharNumber: "",
    birthCertificateNumber: "",

    // 5. Training Preferences
    trainingCategory: TRAINING_CATEGORIES[0] as string,
    preferredTiming: TIMING_SLOTS[0] as string,
    batchId: "",
    rulesAgreed: true,
  });

  useEffect(() => {
    api
      .getBatches()
      .then((data) => setBatches(data))
      .catch((err) => console.warn("Could not fetch batches:", err));
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (
        !formData.fullName.trim() ||
        !formData.parentName.trim() ||
        !formData.phone.trim() ||
        !formData.dateOfBirth
      ) {
        throw new Error("Please fill in all mandatory fields marked with an asterisk (*).");
      }

      if (!formData.rulesAgreed) {
        throw new Error("You must agree to the Academy Rules & Discipline Agreement.");
      }

      const payload = {
        fullName: formData.fullName.trim(),
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth,
        bloodGroup: formData.bloodGroup,
        heightCm: formData.heightCm ? parseFloat(formData.heightCm) : null,
        weightKg: formData.weightKg ? parseFloat(formData.weightKg) : null,
        community: formData.community.trim() || null,
        education: formData.education.trim() || null,
        email: formData.email.trim() || null,

        bodyScars: formData.bodyScars.trim() || null,
        identificationMarks: formData.identificationMarks.trim() || null,
        previousExperience: formData.previousExperience.trim() || null,
        experienceDuration: formData.experienceDuration.trim() || null,

        parentName: formData.parentName.trim(),
        phone: formData.phone.trim(),
        alternatePhone: formData.alternatePhone.trim() || null,
        emergencyContactName: formData.emergencyContactName.trim() || null,
        emergencyContactPhone: formData.emergencyContactPhone.trim() || null,
        address: formData.address.trim(),

        aadharNumber: formData.aadharNumber.trim() || null,
        birthCertificateNumber: formData.birthCertificateNumber.trim() || null,

        trainingCategory: formData.trainingCategory,
        preferredTiming: formData.preferredTiming,
        batchId: formData.batchId ? parseInt(formData.batchId, 10) : null,
        rulesAgreed: formData.rulesAgreed,
      };

      const result = await api.publicRegister(payload);
      setRegisteredStudent(result);
    } catch (err: any) {
      setError(err.message || "Failed to submit registration. Please verify your details.");
    } finally {
      setLoading(false);
    }
  };

  // SUCCESS CONFIRMATION VIEW
  if (registeredStudent) {
    return (
      <div className="min-h-screen bg-slate-900 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto bg-slate-950 border border-amber-500/40 rounded-3xl p-8 sm:p-10 shadow-2xl text-white print:border-none print:shadow-none print:p-0 print:text-black print:bg-white">
          <div className="text-center pb-6 border-b border-slate-800 print:border-black">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto mb-4 print:hidden">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wide text-white print:text-black">
              VEERA SILAMBAM ACADEMY
            </h1>
            <p className="text-xs text-amber-400 font-medium tracking-widest uppercase mt-1 print:text-slate-700">
              வீர சிலம்பம் பயிலகம் • Official Registration Confirmation Slip
            </p>
          </div>

          <div className="py-6 text-center">
            <div className="text-xs text-slate-400 uppercase font-semibold">
              Assigned Student ID / மாணவர் அடையாள எண்
            </div>
            <div className="text-3xl sm:text-4xl font-mono font-black text-amber-400 tracking-wider my-2 print:text-black">
              {registeredStudent.studentId}
            </div>
            <p className="text-xs text-slate-400">
              Please save this Student ID for uniform issuance, belt ranking exams, and fee receipts.
            </p>
          </div>

          <div className="bg-slate-900 rounded-2xl p-6 border border-slate-800 space-y-3 text-xs sm:text-sm print:bg-white print:border-black">
            <div className="flex justify-between border-b border-slate-800 pb-2 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600">Student Name / பெயர்:</span>
              <span className="font-bold text-white print:text-black">{registeredStudent.fullName}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-2 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600">Discipline / பயிற்சி வகை:</span>
              <span className="font-semibold text-amber-400 print:text-black">
                {registeredStudent.trainingCategory}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-2 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600">Timing Slot / நேரம்:</span>
              <span className="font-medium text-white print:text-black">
                {registeredStudent.preferredTiming || "Regular Batch"}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-2 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600">Parent / Guardian:</span>
              <span className="font-semibold text-white print:text-black">{registeredStudent.parentName}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-2 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600">Phone (WhatsApp):</span>
              <span className="font-semibold text-white print:text-black">{registeredStudent.phone}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800 pb-2 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600">Blood Group & Gender:</span>
              <span className="font-semibold text-white print:text-black">
                {registeredStudent.bloodGroup} • {registeredStudent.gender}
              </span>
            </div>
            {registeredStudent.education && (
              <div className="flex justify-between border-b border-slate-800 pb-2 print:border-slate-300">
                <span className="text-slate-400 print:text-slate-600">Education / கல்வி:</span>
                <span className="font-medium text-white print:text-black">{registeredStudent.education}</span>
              </div>
            )}
            <div className="flex justify-between border-b border-slate-800 pb-2 print:border-slate-300">
              <span className="text-slate-400 print:text-slate-600">Belt Rank Assigned:</span>
              <span className="font-bold text-amber-400 print:text-black">
                {registeredStudent.beltLevel} Belt (அடிப்படை சுவடு நிலை)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 print:text-slate-600">Address / முகவரி:</span>
              <span className="font-medium text-slate-200 text-right max-w-xs print:text-black">
                {registeredStudent.address}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 print:hidden">
            <button
              onClick={() => window.print()}
              className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold flex items-center justify-center gap-2 border border-slate-700 transition-colors"
            >
              <Printer className="w-4 h-4 text-amber-400" />
              <span>Print Registration Slip</span>
            </button>
            <button
              onClick={() => {
                setRegisteredStudent(null);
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
                  trainingCategory: TRAINING_CATEGORIES[0] as string,
                  preferredTiming: TIMING_SLOTS[0] as string,
                  batchId: "",
                  rulesAgreed: true,
                });
              }}
              className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Register Another Student</span>
            </button>
          </div>

          <div className="mt-4 text-center print:hidden">
            <button
              onClick={() => onNavigate("home")}
              className="text-xs text-slate-400 hover:text-amber-400 underline transition-colors"
            >
              ← Return to Academy Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // MAIN REGISTRATION FORM
  return (
    <div className="min-h-screen bg-slate-950 text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => onNavigate("home")}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-amber-400 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-2xl">
          <div className="text-center mb-8 pb-6 border-b border-slate-800">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3">
              <Shield className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase text-white">
              Student Admission Form
            </h1>
            <p className="text-xs sm:text-sm text-amber-400 font-semibold mt-1">
              வீர சிலம்பம் பயிலகம் • மாணவர் சேர்க்கை விண்ணப்பப் படிவம்
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Direct Database Admission • Saves directly into academy records
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/50 border border-red-800/80 text-red-200 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* 1. STUDENT PERSONAL DETAILS */}
            <div>
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider mb-4 pb-2 border-b border-slate-800">
                <User className="w-4 h-4" />
                <span>1. மாணவர் விவரங்கள் / Student Information</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Student Full Name / மாணவர் பெயர் <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. K. Saravanan"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Gender / பாலினம் <span className="text-red-400">*</span>
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    <option value="Male">Male / ஆண்</option>
                    <option value="Female">Female / பெண்</option>
                    <option value="Other">Other / பிற</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Date of Birth / பிறந்த தேதி <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    required
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Blood Group / ரத்த வகை <span className="text-red-400">*</span>
                  </label>
                  <select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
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
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    கல்வி / Education (School / Std)
                  </label>
                  <input
                    type="text"
                    name="education"
                    value={formData.education}
                    onChange={handleChange}
                    placeholder="e.g. 8th Std / B.Sc"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Height / உயரம் (cm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    name="heightCm"
                    value={formData.heightCm}
                    onChange={handleChange}
                    placeholder="e.g. 150"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Weight / எடை (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    name="weightKg"
                    value={formData.weightKg}
                    onChange={handleChange}
                    placeholder="e.g. 45"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Community / சமுதாயம்
                  </label>
                  <input
                    type="text"
                    name="community"
                    value={formData.community}
                    onChange={handleChange}
                    placeholder="e.g. OBC / BC / General"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Email / மெயில் ID (Optional)
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. student@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* 2. IDENTIFICATION & FITNESS BACKGROUND */}
            <div>
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider mb-4 pb-2 border-b border-slate-800">
                <Activity className="w-4 h-4" />
                <span>2. உடல் அடையாளங்கள் & அனுபவம் / Identification & Fitness</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    உடலின் தழும்பு / Body Scars (if any)
                  </label>
                  <input
                    type="text"
                    name="bodyScars"
                    value={formData.bodyScars}
                    onChange={handleChange}
                    placeholder="e.g. Scar on left knee"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    பிறந்த அடையாளங்கள் / Birthmarks
                  </label>
                  <input
                    type="text"
                    name="identificationMarks"
                    value={formData.identificationMarks}
                    onChange={handleChange}
                    placeholder="e.g. Mole on right cheek"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    உடற்பயிற்சி / சிலம்பம் அனுபவம் / Previous Experience
                  </label>
                  <input
                    type="text"
                    name="previousExperience"
                    value={formData.previousExperience}
                    onChange={handleChange}
                    placeholder="e.g. Basic Silambam / Karate / None"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    அனுபவ கால அளவு / Duration of Experience
                  </label>
                  <input
                    type="text"
                    name="experienceDuration"
                    value={formData.experienceDuration}
                    onChange={handleChange}
                    placeholder="e.g. 6 Months / Beginner"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* 3. PARENT / CONTACT DETAILS */}
            <div>
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider mb-4 pb-2 border-b border-slate-800">
                <Phone className="w-4 h-4" />
                <span>3. பெற்றோர் & அவசர தொடர்பு / Parent & Emergency Contact</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Parent / Guardian Name / பெற்றோர் பெயர் <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="parentName"
                    required
                    value={formData.parentName}
                    onChange={handleChange}
                    placeholder="e.g. M. Kumar"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Primary Phone (WhatsApp) / தொடர்பு எண் <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. 9841012345"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    மாற்று தொலைபேசி எண் / Alternate Phone
                  </label>
                  <input
                    type="tel"
                    name="alternatePhone"
                    value={formData.alternatePhone}
                    onChange={handleChange}
                    placeholder="e.g. 9443312345"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    அவசர கால தொடர்பு நபர் & எண் / Emergency Contact
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      name="emergencyContactName"
                      value={formData.emergencyContactName}
                      onChange={handleChange}
                      placeholder="Name"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none"
                    />
                    <input
                      type="tel"
                      name="emergencyContactPhone"
                      value={formData.emergencyContactPhone}
                      onChange={handleChange}
                      placeholder="Number"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Residential Address / முகவரி <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    name="address"
                    required
                    rows={2}
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Door No, Street Name, Area, Town, Pincode"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* 4. DOCUMENTS & TRAINING PREFERENCES */}
            <div>
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider mb-4 pb-2 border-b border-slate-800">
                <FileText className="w-4 h-4" />
                <span>4. ஆவணங்கள் & பயிற்சி தேர்வு / Discipline & Timings</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Aadhar Number / ஆதார் எண் (Optional)
                  </label>
                  <input
                    type="text"
                    name="aadharNumber"
                    value={formData.aadharNumber}
                    onChange={handleChange}
                    placeholder="12-digit Aadhar number"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    பிறப்பு சான்றிதழ் எண் / Birth Certificate # (Optional)
                  </label>
                  <input
                    type="text"
                    name="birthCertificateNumber"
                    value={formData.birthCertificateNumber}
                    onChange={handleChange}
                    placeholder="Birth certificate registration number"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    பயிற்சி பெறும் வகை / Training Discipline <span className="text-red-400">*</span>
                  </label>
                  <select
                    name="trainingCategory"
                    value={formData.trainingCategory}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    {TRAINING_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    விருப்ப நேரம் / Preferred Timing Slot
                  </label>
                  <select
                    name="preferredTiming"
                    value={formData.preferredTiming}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    {TIMING_SLOTS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Preferred Batch / பயிற்சி தொகுதி
                  </label>
                  <select
                    name="batchId"
                    value={formData.batchId}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-amber-500"
                  >
                    <option value="">-- Let Academy Assign Best Batch / பயிலகம் முடிவு செய்யும் --</option>
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.schedule} • {b.timeSlot})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 5. RULE FORM & DECLARATION */}
            <div className="pt-4 border-t border-slate-800">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="rulesAgreed"
                    name="rulesAgreed"
                    checked={formData.rulesAgreed}
                    onChange={handleChange}
                    className="mt-1 w-4 h-4 rounded text-amber-500 bg-slate-900 border-slate-700 focus:ring-amber-500"
                  />
                  <label htmlFor="rulesAgreed" className="text-xs text-slate-300 leading-relaxed cursor-pointer">
                    <span className="font-bold text-amber-400 block mb-0.5">
                      விதிமுறைகள் ஒப்புதல் / Rule Form Agreement:
                    </span>
                    I hereby agree that the student will adhere to all traditional disciplinary
                    standards, uniform code, weapon safety protocols, and master instructions of
                    Veera Silambam Academy. All details provided above are true to the best of my knowledge.
                  </label>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-base shadow-xl hover:shadow-amber-500/25 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span>Saving Registration to Database...</span>
                ) : (
                  <>
                    <Shield className="w-5 h-5" />
                    <span>பதிவு செய்க / Submit Student Registration</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
