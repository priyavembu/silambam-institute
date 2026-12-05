import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { InstituteSetting } from "../../types";
import {
  Settings,
  Building,
  Calendar,
  MessageSquare,
  ShieldCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  Info,
  Mail,
  BellRing,
  QrCode,
} from "lucide-react";

export const SettingsView: React.FC = () => {
  const [settings, setSettings] = useState<InstituteSetting | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    instituteName: "",
    tagline: "",
    address: "",
    phone: "",
    email: "",
    feeDueDay: 5,
    defaultMonthlyFee: 1200,
    whatsAppEnabled: false,
    whatsAppPhoneNumberId: "",
    whatsAppAccessToken: "",
    whatsAppBusinessAccountId: "",
    whatsAppFeeReminderTemplate: "fee_reminder",
    whatsAppFeeReceiptTemplate: "fee_receipt",
    emailEnabled: false,
    smtpHost: "smtp.gmail.com",
    smtpPort: 587,
    smtpUsername: "",
    smtpPassword: "",
    emailFromName: "Veera Silambam Academy",
    autoReminderEnabled: false,
    reminderDayOfMonth: 1,
    upiId: "veerasilambam@okicici",
    upiPayeeName: "Veera Silambam Academy",
  });

  useEffect(() => {
    api
      .getSettings()
      .then((data) => {
        setSettings(data);
        setFormData({
          instituteName: data.instituteName,
          tagline: data.tagline,
          address: data.address,
          phone: data.phone,
          email: data.email,
          feeDueDay: data.feeDueDay,
          defaultMonthlyFee: data.defaultMonthlyFee,
          whatsAppEnabled: data.whatsAppEnabled,
          whatsAppPhoneNumberId: data.whatsAppPhoneNumberId || "",
          whatsAppAccessToken: data.whatsAppAccessToken || "",
          whatsAppBusinessAccountId: data.whatsAppBusinessAccountId || "",
          whatsAppFeeReminderTemplate: data.whatsAppFeeReminderTemplate || "fee_reminder",
          whatsAppFeeReceiptTemplate: data.whatsAppFeeReceiptTemplate || "fee_receipt",
          emailEnabled: data.emailEnabled || false,
          smtpHost: data.smtpHost || "smtp.gmail.com",
          smtpPort: data.smtpPort || 587,
          smtpUsername: data.smtpUsername || "",
          smtpPassword: "",
          emailFromName: data.emailFromName || data.instituteName,
          autoReminderEnabled: data.autoReminderEnabled || false,
          reminderDayOfMonth: data.reminderDayOfMonth || 1,
          upiId: data.upiId || "veerasilambam@okicici",
          upiPayeeName: data.upiPayeeName || data.instituteName,
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);

    try {
      const updated = await api.updateSettings({
        ...formData,
        feeDueDay: Number(formData.feeDueDay),
        defaultMonthlyFee: Number(formData.defaultMonthlyFee),
        smtpPort: Number(formData.smtpPort) || 587,
        smtpPassword: formData.smtpPassword || undefined,
        reminderDayOfMonth: Number(formData.reminderDayOfMonth) || 1,
      });
      setSettings(updated);
      setFormData((prev) => ({ ...prev, smtpPassword: "" }));
      setSuccessMsg("Institute settings updated successfully!");
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || "Could not update settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
          INSTITUTE SETTINGS
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Configure academy brand information, billing schedules, and WhatsApp Cloud integration.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-200 text-xs sm:text-sm flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* SECTION 1: ACADEMY PROFILE */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider pb-3 border-b border-slate-800">
            <Building className="w-4 h-4" />
            <span>Academy Information</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-medium mb-1">
                Academy / Institute Name *
              </label>
              <input
                type="text"
                required
                value={formData.instituteName}
                onChange={(e) => setFormData({ ...formData, instituteName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-medium mb-1">Tagline / Motto</label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-medium mb-1">Physical Address *</label>
              <textarea
                required
                rows={2}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Contact Phone *</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">Contact Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: BILLING & FEE DUE DAY */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider pb-3 border-b border-slate-800">
            <Calendar className="w-4 h-4" />
            <span>Fee Due Schedule</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Fee Due Day of the Month (1 - 31) *
              </label>
              <input
                type="number"
                min="1"
                max="31"
                required
                value={formData.feeDueDay}
                onChange={(e) => setFormData({ ...formData, feeDueDay: parseInt(e.target.value, 10) || 5 })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-base font-bold"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                Fees are marked due/overdue when the current day passes this date each month.
              </span>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Default Monthly Fee Amount (₹) *
              </label>
              <input
                type="number"
                min="0"
                required
                value={formData.defaultMonthlyFee}
                onChange={(e) =>
                  setFormData({ ...formData, defaultMonthlyFee: parseFloat(e.target.value) || 1200 })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-base font-bold"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                Pre-filled tuition amount when collecting fee payments.
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 3: WHATSAPP CLOUD API */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm uppercase tracking-wider">
              <MessageSquare className="w-4 h-4" />
              <span>WhatsApp Cloud API Configuration</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.whatsAppEnabled}
                onChange={(e) => setFormData({ ...formData, whatsAppEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
              <span className="ml-2 text-xs font-semibold text-slate-300">
                {formData.whatsAppEnabled ? "Enabled" : "Disabled (Safe Simulation Mode)"}
              </span>
            </label>
          </div>

          {/* SAFE INACTIVE GUARANTEE BANNER */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-emerald-900/40 text-xs text-slate-300 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-emerald-400 block mb-0.5">
                Safe Inactive Guarantee:
              </span>
              If WhatsApp credentials are not provided or the toggle is switched off, the system
              automatically runs in safe simulation mode. WhatsApp reminders and receipt dispatches
              will log smoothly to the application console without throwing errors or breaking any fee transactions.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Meta Phone Number ID
              </label>
              <input
                type="text"
                placeholder="e.g. 109823482736412"
                value={formData.whatsAppPhoneNumberId}
                onChange={(e) =>
                  setFormData({ ...formData, whatsAppPhoneNumberId: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">
                WhatsApp Business Account ID
              </label>
              <input
                type="text"
                placeholder="e.g. 102938475610293"
                value={formData.whatsAppBusinessAccountId}
                onChange={(e) =>
                  setFormData({ ...formData, whatsAppBusinessAccountId: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-medium mb-1">
                Meta System User Permanent Access Token
              </label>
              <input
                type="password"
                placeholder="EAAG..."
                value={formData.whatsAppAccessToken}
                onChange={(e) =>
                  setFormData({ ...formData, whatsAppAccessToken: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
              />
            </div>
          </div>
        </div>

        {/* SECTION 4: EMAIL (GMAIL SMTP) CONFIGURATION */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 text-blue-400 font-bold text-sm uppercase tracking-wider">
              <Mail className="w-4 h-4" />
              <span>Email Notifications (Gmail SMTP)</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.emailEnabled}
                onChange={(e) => setFormData({ ...formData, emailEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
              <span className="ml-2 text-xs font-semibold text-slate-300">
                {formData.emailEnabled ? "Enabled" : "Disabled (Simulation Mode)"}
              </span>
            </label>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950 border border-blue-900/40 text-xs text-slate-300 flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-blue-400 block mb-1">
                How to connect your free Gmail account (takes 2 minutes):
              </span>
              1. Go to <strong>myaccount.google.com/security</strong> and turn on <strong>2-Step Verification</strong>.<br />
              2. Search for <strong>"App passwords"</strong>, create one named <em>Silambam App</em>, and copy the 16-letter code.<br />
              3. Paste your Gmail below and that 16-letter code into <strong>App Password</strong> (not your normal Gmail password).
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Your Gmail Address
              </label>
              <input
                type="email"
                placeholder="e.g. veerasilambam@gmail.com"
                value={formData.smtpUsername}
                onChange={(e) => setFormData({ ...formData, smtpUsername: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Gmail App Password {settings?.smtpPasswordSet ? "(Already Saved — leave blank to keep)" : ""}
              </label>
              <input
                type="password"
                placeholder={settings?.smtpPasswordSet ? "••••••••••••••••" : "16-letter App Password"}
                value={formData.smtpPassword}
                onChange={(e) => setFormData({ ...formData, smtpPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Sender Display Name
              </label>
              <input
                type="text"
                placeholder="Veera Silambam Academy"
                value={formData.emailFromName}
                onChange={(e) => setFormData({ ...formData, emailFromName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">SMTP Host</label>
                <input
                  type="text"
                  value={formData.smtpHost}
                  onChange={(e) => setFormData({ ...formData, smtpHost: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-medium mb-1">Port</label>
                <input
                  type="number"
                  value={formData.smtpPort}
                  onChange={(e) => setFormData({ ...formData, smtpPort: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 5: MONTHLY AUTO-REMINDER SCHEDULER */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm uppercase tracking-wider">
              <BellRing className="w-4 h-4" />
              <span>Monthly Auto-Reminder Schedule</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.autoReminderEnabled}
                onChange={(e) => setFormData({ ...formData, autoReminderEnabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
              <span className="ml-2 text-xs font-semibold text-slate-300">
                {formData.autoReminderEnabled ? "Auto-Send ON" : "Auto-Send OFF"}
              </span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Send Monthly Reminders on Day of Every Month (1 – 28)
              </label>
              <input
                type="number"
                min={1}
                max={28}
                value={formData.reminderDayOfMonth}
                onChange={(e) =>
                  setFormData({ ...formData, reminderDayOfMonth: Number(e.target.value) })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold text-sm"
              />
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-400">
              On the <strong className="text-amber-400">day {formData.reminderDayOfMonth}</strong> of every month at <strong className="text-white">9:00 AM IST</strong>, the system automatically sends both <strong>WhatsApp + Email</strong> reminders to all active students who have not yet paid for that month.
            </div>
          </div>
        </div>

        {/* SECTION 6: WEBSITE UPI PAYMENT CONFIGURATION */}
        <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-6">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm uppercase tracking-wider pb-3 border-b border-slate-800">
            <QrCode className="w-4 h-4" />
            <span>Website Online Payment (Free UPI QR Code — ₹0 Fee)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Your Academy UPI ID (GPay / PhonePe / Paytm / Bank) *
              </label>
              <input
                type="text"
                placeholder="e.g. 9876543210@ybl or veerasilambam@okicici"
                value={formData.upiId}
                onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">
                UPI Account / Payee Name
              </label>
              <input
                type="text"
                placeholder="e.g. Veera Silambam Academy"
                value={formData.upiPayeeName}
                onChange={(e) => setFormData({ ...formData, upiPayeeName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
              />
            </div>
          </div>
          <p className="text-xs text-slate-400">
            Parents clicking <strong>"Pay Fees"</strong> on your website will see a live QR code and GPay/PhonePe button linked directly to this UPI ID (0% fee, instant bank transfer).
          </p>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm shadow-xl flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving Changes..." : "Save Institute Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
