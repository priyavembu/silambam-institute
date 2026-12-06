export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface Student {
  id: number;
  studentId: string;
  fullName: string;
  gender: string;
  dateOfBirth: string;
  bloodGroup: string;
  heightCm?: number | null;
  weightKg?: number | null;
  community?: string | null;
  education?: string | null;
  email?: string | null;
  photoUrl?: string | null;

  bodyScars?: string | null;
  identificationMarks?: string | null;
  previousExperience?: string | null;
  experienceDuration?: string | null;

  parentName: string;
  phone: string;
  alternatePhone?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  address: string;
  aadharNumber?: string | null;
  birthCertificateNumber?: string | null;

  trainingCategory: string;
  preferredTiming?: string | null;
  trainingCenter?: string | null;
  joiningDate: string;
  batchId?: number | null;
  batchName?: string | null;
  beltLevel: string;
  status: string;
  monthlyFee: number;
  rulesAgreed: boolean;
  notes?: string | null;

  createdAt: string;
  totalFeesPaid: number;
  lastFeePaymentMonth: string;
  attendancePercentage: number;
}

export interface Batch {
  id: number;
  name: string;
  schedule: string;
  timeSlot: string;
  maxCapacity: number;
  instructorName?: string | null;
  isActive: boolean;
  enrolledStudentsCount: number;
}

export interface FeePayment {
  id: number;
  studentId: number;
  studentCustomId: string;
  studentName: string;
  studentPhone: string;
  receiptNumber: string;
  amount: number;
  feeType: string;
  paymentDate: string;
  monthFor: string;
  paymentMethod: string;
  paymentStatus?: string;
  transactionReference?: string | null;
  notes?: string | null;
  receivedBy?: string | null;
  receiptSent?: boolean;
  receiptSentAt?: string | null;
  receiptSentStatus?: string | null;
  createdAt: string;
}

export interface PublicFeeLookup {
  studentId: number;
  studentCustomId: string;
  studentName: string;
  batchName?: string | null;
  beltLevel: string;
  currentMonth: string;
  monthlyFee: number;
  isCurrentMonthPaid: boolean;
  upiId?: string | null;
  upiPayeeName?: string | null;
}

export interface PendingFee {
  studentId: number;
  studentCustomId: string;
  studentName: string;
  parentName: string;
  phone: string;
  batchName?: string | null;
  dueMonth: string;
  dueAmount: number;
  daysOverdue: number;
  status: string;
}

export interface MonthlyRevenue {
  monthName: string;
  monthKey: string;
  totalAmount: number;
  paymentCount: number;
}

export interface AttendanceRecord {
  id: number;
  studentId: number;
  studentCustomId: string;
  studentName: string;
  batchId: number;
  batchName: string;
  date: string;
  status: string;
  remarks?: string | null;
}

export interface DailyAttendanceReport {
  date: string;
  batchId: number;
  batchName: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  attendanceRate: number;
  records: AttendanceRecord[];
}

export interface StudentMonthlyAttendanceSummary {
  studentId: number;
  studentCustomId: string;
  studentName: string;
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  percentage: number;
  dayStatuses: Record<string, string>;
}

export interface MonthlyAttendanceReport {
  year: number;
  month: number;
  batchId: number;
  batchName: string;
  students: StudentMonthlyAttendanceSummary[];
}

export interface ClassSessionSummary {
  date: string;
  batchId: number;
  batchName: string;
  totalMarked: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  attendanceRate: number;
}

export interface DashboardStats {
  totalStudents: number;
  activeStudents: number;
  newAdmissionsThisMonth: number;
  feesCollectedThisMonth: number;
  pendingFeesCount: number;
  pendingFeesAmount: number;
  sixMonthRevenue: MonthlyRevenue[];
  recentStudents: Student[];
  recentPayments: FeePayment[];
}

export interface InstituteSetting {
  id: number;
  instituteName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  feeDueDay: number;
  defaultMonthlyFee: number;
  whatsAppEnabled: boolean;
  whatsAppPhoneNumberId?: string | null;
  whatsAppAccessToken?: string | null;
  whatsAppBusinessAccountId?: string | null;
  whatsAppFeeReminderTemplate?: string | null;
  whatsAppFeeReceiptTemplate?: string | null;
  emailEnabled: boolean;
  smtpHost?: string | null;
  smtpPort: number;
  smtpUsername?: string | null;
  smtpPasswordSet?: boolean;
  smtpPassword?: string | null;
  emailFromName?: string | null;
  autoReminderEnabled: boolean;
  reminderDayOfMonth: number;
  upiId?: string | null;
  upiPayeeName?: string | null;
}

export interface AuthUser {
  token: string;
  username: string;
  fullName: string;
  role: string;
  expiresAt: string;
}

export const BELT_LEVELS = [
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
] as const;

export const TRAINING_CATEGORIES = [
  "Traditional Silambam (பாரம்பரிய சிலம்பம்)",
  "Karate (கராத்தே)",
  "Taekwondo (டேக்வாண்டோ)",
  "Traditional Archery (வில்வித்தை)",
  "Traditional Wrestling (மல்யுத்தம்)",
  "Weapons Mastery - Maankombu & Surul Vaal (மான் கொம்பு & சுருள் வாள்)",
  "Traditional Yoga & Asanam (யோகா & ஆசனம்)",
  "Women's Self Defense (பெண்கள் தற்காப்பு)",
  "Mallakhamb (மல்லர் கம்பம்)",
  "Intensive Training Camp (சிறப்பு பயிற்சி முகாம்)",
] as const;

export const TIMING_SLOTS = [
  "காலை (Morning) 6:00 AM - 7:00 AM",
  "காலை (Morning) 7:00 AM - 8:30 AM",
  "மாலை (Evening) 5:30 PM - 6:30 PM",
  "மாலை (Evening) 6:30 PM - 7:30 PM",
  "வார இறுதி (Weekend) 7:00 AM - 9:30 AM",
] as const;

export interface StaffAttendanceRecord {
  id: string;
  staffName: string; // 1. பெயர்
  trainingLocation: string; // 2. பயிற்சி அளிக்கும் ஊர்
  trainingDiscipline: string; // 3. அளித்த பயிற்சி
  date: string; // 4. தேதி
  time: string; // 5. நேரம்
  remarks?: string;
}

