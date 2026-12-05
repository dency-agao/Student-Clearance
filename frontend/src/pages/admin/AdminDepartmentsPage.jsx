import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus, RefreshCw, Building2, Loader2, ToggleLeft, ToggleRight } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Modal from "../../components/common/Modal.jsx";
import api from "../../services/api.js";

const ICONS = ["GraduationCap","BookOpen","Landmark","Monitor","Home","Users","Trophy","Building2","Shield","FileText"];

const EMPTY_FORM = {
  name: "", code: "", description: "", icon: "Building2",
  isMandatory: true, clearanceInstructions: "", sortOrder: 0,
};

const AdminDepartmentsPage = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [modal, setModal]             = useState(null);
  const [selected, setSelected]       = useState(null);
  const [form, setForm]               = useState(EMPTY_FORM);
  const [saving, setSaving]           = useState(false);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/departments", { params: { active: "false" } });
      setDepartments(data.data.departments || []);
    } catch {
      toast.error("Failed to load departments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDepartments(); }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setSelected(null);
    setModal("create");
  };

  const openEdit = (dept) => {
    setSelected(dept);
    setForm({
      name: dept.name, code: dept.code, description: dept.description || "",
      icon: dept.icon || "Building2", isMandatory: dept.isMandatory,
      clearanceInstructions: dept.clearanceInstructions || "",
      sortOrder: dept.sortOrder || 0,
    });
    setModal("edit");
  };

  const handleSave = async () => {
    if (!form.name || !form.code) {
      toast.error("Name and code are required.");
      return;
    }
    setSaving(true);
    try {
      if (modal === "create") {
        await api.post("/departments", form);
        toast.success("Department created.");
      } else {
        await api.put(`/departments/${selected.id}`, form);
        toast.success("Department updated.");
      }
      setModal(null);
      fetchDepartments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save department.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (dept) => {
    try {
      await api.put(`/departments/${dept.id}`, { isActive: !dept.isActive });
      toast.success(`Department ${dept.isActive ? "deactivated" : "activated"}.`);
      fetchDepartments();
    } catch {
      toast.error("Failed to update department.");
    }
  };

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="page-title">Department Management</h1>
            <p className="page-subtitle">{departments.length} department{departments.length !== 1 ? "s" : ""} configured</p>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchDepartments} className="btn-secondary btn-sm">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button onClick={openCreate} className="btn-primary btn-sm gap-1.5">
              <Plus className="w-4 h-4" /> Add Department
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : departments.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No departments"
            description="Create your first department to get started."
            action={<button onClick={openCreate} className="btn-primary btn-sm">Add Department</button>}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {departments.map((dept) => (
              <div
                key={dept.id}
                className={`card flex flex-col gap-3 ${!dept.isActive ? "opacity-60" : ""}`}
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#A67C52]/10 flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5 text-[#A67C52]" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#3D3025] text-sm leading-tight">{dept.name}</h3>
                      <span className="text-xs font-mono text-[#887B6D]">{dept.code}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {dept.isMandatory && (
                      <span className="badge badge-warning text-[10px]">Mandatory</span>
                    )}
                    <span className={`badge ${dept.isActive ? "badge-success" : "badge-danger"} text-[10px]`}>
                      {dept.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>

                {dept.description && (
                  <p className="text-xs text-[#887B6D] line-clamp-2">{dept.description}</p>
                )}

                <div className="text-xs text-[#887B6D]">
                  {dept.requirements?.length ?? 0} requirement{(dept.requirements?.length ?? 0) !== 1 ? "s" : ""} · Order: {dept.sortOrder}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-1 border-t border-[#E5D9CA]">
                  <button onClick={() => openEdit(dept)} className="btn-secondary btn-sm flex-1">Edit</button>
                  <button
                    onClick={() => handleToggle(dept)}
                    className={`btn-sm flex-1 gap-1 ${dept.isActive ? "btn-danger" : "btn-success"}`}
                  >
                    {dept.isActive
                      ? <><ToggleLeft className="w-3.5 h-3.5" /> Deactivate</>
                      : <><ToggleRight className="w-3.5 h-3.5" /> Activate</>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal === "create" ? "Create Department" : "Edit Department"}
        size="md"
        footer={
          <>
            <button onClick={() => setModal(null)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                : modal === "create" ? "Create" : "Save Changes"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Name <span className="text-[#C65B50]">*</span></label>
              <input className="form-input" value={form.name}
                onChange={(e) => setField("name", e.target.value)} placeholder="e.g. Library" />
            </div>
            <div>
              <label className="form-label">Code <span className="text-[#C65B50]">*</span></label>
              <input className="form-input uppercase" value={form.code}
                onChange={(e) => setField("code", e.target.value.toUpperCase())}
                placeholder="e.g. LIB" maxLength={20} />
            </div>
          </div>
          <div>
            <label className="form-label">Description</label>
            <textarea rows={2} className="form-input resize-none" value={form.description}
              onChange={(e) => setField("description", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Icon</label>
              <select className="form-input" value={form.icon}
                onChange={(e) => setField("icon", e.target.value)}>
                {ICONS.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Sort Order</label>
              <input type="number" min={0} className="form-input" value={form.sortOrder}
                onChange={(e) => setField("sortOrder", parseInt(e.target.value) || 0)} />
            </div>
          </div>
          <div>
            <label className="form-label">Clearance Instructions</label>
            <textarea rows={3} className="form-input resize-none" value={form.clearanceInstructions}
              onChange={(e) => setField("clearanceInstructions", e.target.value)}
              placeholder="Instructions shown to students when submitting clearance…" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input type="checkbox" checked={form.isMandatory}
              onChange={(e) => setField("isMandatory", e.target.checked)}
              className="w-4 h-4 accent-[#A67C52]" />
            <span className="text-sm font-medium text-[#3D3025]">
              Mandatory for 100% clearance completion
            </span>
          </label>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminDepartmentsPage;
