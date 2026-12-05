import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UserPlus, Search, RefreshCw, Loader2, Shield } from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import LoadingSpinner from "../../components/common/LoadingSpinner.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Modal from "../../components/common/Modal.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import api from "../../services/api.js";
import { formatDate } from "../../utils/formatters.js";

const ROLES = ["student", "department_officer", "hod", "registrar", "admin"];

const ROLE_BADGE = {
  student:            "badge-info",
  department_officer: "badge-warning",
  hod:                "badge-primary",
  registrar:          "badge-success",
  admin:              "badge-danger",
};

const EMPTY_FORM = { firstName: "", lastName: "", email: "", password: "", role: "student",
  phoneNumber: "", registrationNumber: "", course: "" };

const AdminUsersPage = () => {
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [modal, setModal]       = useState(null); // "create" | "edit"
  const [selected, setSelected] = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [saving, setSaving]     = useState(false);
  const [meta, setMeta]         = useState({});

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { limit: 50, ...(search ? { search } : {}), ...(roleFilter ? { role: roleFilter } : {}) };
      const { data } = await api.get("/admin/users", { params });
      setUsers(data.data.users || []);
      setMeta(data.data.meta || {});
    } catch {
      toast.error("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [roleFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setSelected(null);
    setModal("create");
  };

  const openEdit = (u) => {
    setSelected(u);
    setForm({ firstName: u.firstName, lastName: u.lastName, email: u.email,
      password: "", role: u.role, phoneNumber: u.phoneNumber || "", registrationNumber: "", course: "" });
    setModal("edit");
  };

  const handleSave = async () => {
    if (!form.firstName || !form.lastName || !form.email) {
      toast.error("First name, last name, and email are required.");
      return;
    }
    if (modal === "create" && !form.password) {
      toast.error("Password is required for new users.");
      return;
    }
    setSaving(true);
    try {
      if (modal === "create") {
        await api.post("/admin/users", form);
        toast.success("User created.");
      } else {
        const { password, registrationNumber, course, ...updateData } = form;
        await api.put(`/admin/users/${selected.id}`, updateData);
        toast.success("User updated.");
      }
      setModal(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save user.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (u) => {
    try {
      await api.put(`/admin/users/${u.id}`, { isActive: !u.isActive });
      toast.success(`User ${u.isActive ? "deactivated" : "activated"}.`);
      fetchUsers();
    } catch {
      toast.error("Failed to update user status.");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="page-title">User Management</h1>
            <p className="page-subtitle">
              {meta.total ?? users.length} user{(meta.total ?? users.length) !== 1 ? "s" : ""} registered
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchUsers} className="btn-secondary btn-sm gap-1.5">
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button onClick={openCreate} className="btn-primary btn-sm gap-1.5">
              <UserPlus className="w-4 h-4" /> Add User
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#887B6D]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email…"
                className="form-input pl-9"
              />
            </div>
            <button type="submit" className="btn-primary btn-sm">Search</button>
          </form>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="form-input w-auto"
          >
            <option value="">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>{r.replace(/_/g, " ")}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        <div className="card p-0 overflow-hidden">
          {loading ? (
            <LoadingSpinner />
          ) : users.length === 0 ? (
            <EmptyState icon={Shield} title="No users found" description="Try adjusting your search or filters." />
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="font-medium text-[#3D3025]">{u.firstName} {u.lastName}</td>
                      <td className="text-[#887B6D]">{u.email}</td>
                      <td>
                        <span className={`badge ${ROLE_BADGE[u.role] || "badge-muted"} capitalize`}>
                          {u.role.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${u.isActive ? "badge-success" : "badge-danger"}`}>
                          {u.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="text-[#887B6D]">{formatDate(u.createdAt)}</td>
                      <td>
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(u)} className="btn-secondary btn-sm">Edit</button>
                          <button
                            onClick={() => handleToggleActive(u)}
                            className={`btn-sm ${u.isActive ? "btn-danger" : "btn-success"}`}
                          >
                            {u.isActive ? "Deactivate" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal === "create" ? "Create New User" : "Edit User"}
        size="md"
        footer={
          <>
            <button onClick={() => setModal(null)} className="btn-secondary">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                : modal === "create" ? "Create User" : "Save Changes"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">First Name <span className="text-[#C65B50]">*</span></label>
              <input className="form-input" value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">Last Name <span className="text-[#C65B50]">*</span></label>
              <input className="form-input" value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="form-label">Email <span className="text-[#C65B50]">*</span></label>
            <input type="email" className="form-input" value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              disabled={modal === "edit"} />
          </div>
          {modal === "create" && (
            <div>
              <label className="form-label">Password <span className="text-[#C65B50]">*</span></label>
              <input type="password" className="form-input" value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="Min 8 chars, uppercase, lowercase & number" />
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Role <span className="text-[#C65B50]">*</span></label>
              <select className="form-input" value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r.replace(/_/g, " ")}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Phone Number</label>
              <input className="form-input" value={form.phoneNumber}
                onChange={(e) => setForm((f) => ({ ...f, phoneNumber: e.target.value }))}
                placeholder="+254..." />
            </div>
          </div>
          {modal === "create" && form.role === "student" && (
            <>
              <div>
                <label className="form-label">Registration Number</label>
                <input className="form-input" value={form.registrationNumber}
                  onChange={(e) => setForm((f) => ({ ...f, registrationNumber: e.target.value }))}
                  placeholder="e.g. SCU/CS/2024/001" />
              </div>
              <div>
                <label className="form-label">Course / Programme</label>
                <input className="form-input" value={form.course}
                  onChange={(e) => setForm((f) => ({ ...f, course: e.target.value }))}
                  placeholder="e.g. Bachelor of Science in Computer Science" />
              </div>
            </>
          )}
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default AdminUsersPage;
