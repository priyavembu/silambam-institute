import {
  ApiResponse,
  AuthUser,
  Batch,
  ClassSessionSummary,
  DailyAttendanceReport,
  DashboardStats,
  FeePayment,
  InstituteSetting,
  MonthlyAttendanceReport,
  MonthlyRevenue,
  PagedResult,
  PendingFee,
  PublicFeeLookup,
  Student,
} from "../types";

const BASE_URL = "/api";

function getToken(): string | null {
  return localStorage.getItem("silambam_token");
}

export function setAuthUser(user: AuthUser | null) {
  if (user) {
    localStorage.setItem("silambam_token", user.token);
    localStorage.setItem("silambam_user", JSON.stringify(user));
  } else {
    localStorage.removeItem("silambam_token");
    localStorage.removeItem("silambam_user");
  }
}

export function getStoredUser(): AuthUser | null {
  const userStr = localStorage.getItem("silambam_user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${endpoint}`;
  const headers = new Headers(options.headers || {});

  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const token = getToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const text = await response.text();
  let json: ApiResponse<T>;
  try {
    json = JSON.parse(text);
  } catch {
    if (response.status === 401) {
      setAuthUser(null);
      throw new Error("Session expired. Please sign out and log in again.");
    }
    throw new Error(text || `Server returned ${response.status} status.`);
  }

  if (response.status === 401) {
    setAuthUser(null);
    throw new Error("Session expired. Please sign out and log in again.");
  }

  if (!response.ok || !json.success) {
    const errorMsg = json.message || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }

  return json.data;
}

export const api = {
  // Public
  getPublicInfo: () => request<Partial<InstituteSetting>>("/settings/public"),
  publicRegister: (data: Partial<Student>) =>
    request<Student>("/students/public-register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  // Auth
  login: async (username: string, password: string): Promise<AuthUser> => {
    const data = await request<AuthUser>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    setAuthUser(data);
    return data;
  },
  logout: () => setAuthUser(null),

  // Students
  getStudents: (params?: {
    search?: string;
    batchId?: number;
    status?: string;
    beltLevel?: string;
    pageNumber?: number;
    pageSize?: number;
  }) => {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.batchId) query.set("batchId", params.batchId.toString());
    if (params?.status) query.set("status", params.status);
    if (params?.beltLevel) query.set("beltLevel", params.beltLevel);
    if (params?.pageNumber) query.set("pageNumber", params.pageNumber.toString());
    if (params?.pageSize) query.set("pageSize", params.pageSize.toString());

    return request<PagedResult<Student>>(`/students?${query.toString()}`);
  },
  getStudent: (id: number) => request<Student>(`/students/${id}`),
  createStudent: (data: Partial<Student>) =>
    request<Student>("/students", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateStudent: (id: number, data: Partial<Student>) =>
    request<Student>(`/students/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deactivateStudent: (id: number) =>
    request<boolean>(`/students/${id}/deactivate`, { method: "PUT" }),
  activateStudent: (id: number) =>
    request<boolean>(`/students/${id}/activate`, { method: "PUT" }),
  getStudentsByBatch: (batchId: number) =>
    request<Student[]>(`/students/by-batch/${batchId}`),

  // Batches
  getBatches: () => request<Batch[]>("/batches"),
  createBatch: (data: Partial<Batch>) =>
    request<Batch>("/batches", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  updateBatch: (id: number, data: Partial<Batch>) =>
    request<Batch>(`/batches/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteBatch: (id: number) =>
    request<boolean>(`/batches/${id}`, { method: "DELETE" }),

  // Fees
  collectFee: (data: {
    studentId: number;
    amount: number;
    feeType: string;
    monthFor: string;
    paymentMethod: string;
    notes?: string;
    paymentDate?: string;
  }) =>
    request<FeePayment>("/fees/collect", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getFeeHistory: (studentId?: number) => {
    const query = studentId ? `?studentId=${studentId}` : "";
    return request<FeePayment[]>(`/fees/history${query}`);
  },
  getPendingFees: () => request<PendingFee[]>("/fees/pending"),
  getSixMonthRevenue: () => request<MonthlyRevenue[]>("/fees/six-month-revenue"),
  publicLookupFee: (query: string) =>
    request<PublicFeeLookup>(`/fees/public-lookup?query=${encodeURIComponent(query)}`),
  submitPublicUpiPayment: (data: {
    studentId: number;
    amount: number;
    monthFor: string;
    transactionReference: string;
    notes?: string;
  }) =>
    request<FeePayment>("/fees/public-submit-upi", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  verifyFeePayment: (id: number) =>
    request<FeePayment>(`/fees/${id}/verify`, { method: "POST" }),

  // Attendance
  submitBatchAttendance: (data: {
    batchId: number;
    date: string;
    attendances: Array<{ studentId: number; status: string; remarks?: string }>;
  }) =>
    request<boolean>("/attendance/batch", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  getDailyAttendance: (date: string, batchId?: number) => {
    const query = new URLSearchParams({ date });
    if (batchId) query.set("batchId", batchId.toString());
    return request<DailyAttendanceReport>(`/attendance/daily?${query.toString()}`);
  },
  getMonthlyAttendance: (year: number, month: number, batchId: number) =>
    request<MonthlyAttendanceReport>(
      `/attendance/monthly?year=${year}&month=${month}&batchId=${batchId}`
    ),
  getStudentAttendance: (studentId: number) =>
    request<any[]>(`/attendance/student/${studentId}`),
  getClassSessions: (batchId?: number, year?: number, month?: number) => {
    const query = new URLSearchParams();
    if (batchId) query.set("batchId", batchId.toString());
    if (year) query.set("year", year.toString());
    if (month) query.set("month", month.toString());
    const qs = query.toString();
    return request<ClassSessionSummary[]>(`/attendance/sessions${qs ? `?${qs}` : ""}`);
  },

  // Dashboard
  getDashboardStats: () => request<DashboardStats>("/dashboard/stats"),

  // Settings
  getSettings: () => request<InstituteSetting>("/settings"),
  updateSettings: (data: Partial<InstituteSetting>) =>
    request<InstituteSetting>("/settings", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // WhatsApp
  sendWhatsAppReceipt: (feePaymentId: number) =>
    request<{ success: boolean; message: string; wasSimulated: boolean }>(
      `/whatsapp/send-receipt/${feePaymentId}`,
      { method: "POST" }
    ),
  markReceiptSent: (feePaymentId: number, via = "Live (WhatsApp Web)") =>
    request<boolean>(
      `/whatsapp/mark-receipt-sent/${feePaymentId}?via=${encodeURIComponent(via)}`,
      { method: "POST" }
    ),
  sendWhatsAppReminder: (studentId: number) =>
    request<{ success: boolean; message: string; wasSimulated: boolean }>(
      "/whatsapp/send-reminder",
      {
        method: "POST",
        body: JSON.stringify({ studentId }),
      }
    ),
  sendBulkWhatsAppReminders: () =>
    request<{ totalPending: number; totalSent: number; totalFailed: number; wasSimulated: boolean; message: string }>(
      "/whatsapp/send-bulk-reminders",
      { method: "POST" }
    ),
};
