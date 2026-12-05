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
      });
      setSettings(updated);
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
