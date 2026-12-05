import React, { useEffect, useState } from "react";
import { api } from "../../services/api";
import { Batch } from "../../types";
import {
  Layers,
  Plus,
  Clock,
  Calendar,
  Users,
  Edit2,
  Trash2,
  X,
  User,
  CheckCircle2,
} from "lucide-react";

export const BatchesView: React.FC = () => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    schedule: "Mon, Wed, Fri",
    timeSlot: "06:00 AM - 07:30 AM",
    maxCapacity: "30",
    instructorName: "Master Saravanan",
    isActive: true,
  });

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const data = await api.getBatches();
      setBatches(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const handleOpenAdd = () => {
    setEditingBatch(null);
    setFormData({
      name: "",
      schedule: "Mon, Wed, Fri",
      timeSlot: "06:00 AM - 07:30 AM",
      maxCapacity: "30",
      instructorName: "Master Saravanan",
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b: Batch) => {
    setEditingBatch(b);
    setFormData({
      name: b.name,
      schedule: b.schedule,
      timeSlot: b.timeSlot,
      maxCapacity: b.maxCapacity.toString(),
      instructorName: b.instructorName || "",
      isActive: b.isActive,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this batch?")) {
      try {
        await api.deleteBatch(id);
        fetchBatches();
      } catch (err: any) {
        alert(err.message || "Could not delete batch.");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingBatch) {
        await api.updateBatch(editingBatch.id, {
          name: formData.name,
          schedule: formData.schedule,
          timeSlot: formData.timeSlot,
          maxCapacity: parseInt(formData.maxCapacity, 10),
          instructorName: formData.instructorName || undefined,
          isActive: formData.isActive,
        });
      } else {
        await api.createBatch({
          name: formData.name,
          schedule: formData.schedule,
          timeSlot: formData.timeSlot,
          maxCapacity: parseInt(formData.maxCapacity, 10),
          instructorName: formData.instructorName || undefined,
          isActive: formData.isActive,
        });
      }
      setIsModalOpen(false);
      fetchBatches();
    } catch (err: any) {
      alert(err.message || "Failed to save batch.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
            TRAINING BATCHES
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Configure training schedules, batch capacities, and instructor assignments.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Batch</span>
        </button>
      </div>

      {/* Batches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {batches.map((batch) => {
          const capacityPct = Math.round(
            (batch.enrolledStudentsCount / (batch.maxCapacity || 1)) * 100
          );
          return (
            <div
              key={batch.id}
              className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      batch.isActive
                        ? "bg-emerald-950/80 text-emerald-400 border border-emerald-800"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {batch.isActive ? "Active Batch" : "Inactive"}
                  </span>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEdit(batch)}
                      className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                      title="Edit Batch"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(batch.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800"
                      title="Delete Batch"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="text-lg font-bold text-white mb-3">{batch.name}</h3>

                <div className="space-y-2 text-xs text-slate-300 mb-6">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-amber-500" />
                    <span>{batch.schedule}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>{batch.timeSlot}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-amber-500" />
                    <span>Instructor: {batch.instructorName || "Academy Staff"}</span>
                  </div>
                </div>
              </div>

              {/* Capacity Bar */}
              <div className="pt-4 border-t border-slate-800">
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    <span>Enrolled:</span>
                  </span>
                  <span className="font-bold text-white">
                    {batch.enrolledStudentsCount} / {batch.maxCapacity} ({capacityPct}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, capacityPct)}%` }}
                    className={`h-full rounded-full ${
                      capacityPct >= 90
                        ? "bg-red-500"
                        : capacityPct >= 70
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Batch Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl text-white relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white mb-6">
              {editingBatch ? "Edit Training Batch" : "Create New Batch"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Batch Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Morning Warriors"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Training Days *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mon, Wed, Fri"
                  value={formData.schedule}
                  onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Time Slot *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 06:00 AM - 07:30 AM"
                  value={formData.timeSlot}
                  onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Max Capacity (Students)</label>
                <input
                  type="number"
                  required
                  min="5"
                  max="100"
                  value={formData.maxCapacity}
                  onChange={(e) => setFormData({ ...formData, maxCapacity: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Instructor Name</label>
                <input
                  type="text"
                  placeholder="e.g. Master Saravanan (Black Belt)"
                  value={formData.instructorName}
                  onChange={(e) => setFormData({ ...formData, instructorName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActiveBatch"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-amber-500 focus:ring-amber-500"
                />
                <label htmlFor="isActiveBatch" className="text-slate-300 font-medium">
                  Active Batch (available for enrollments)
                </label>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold"
                >
                  Save Batch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
