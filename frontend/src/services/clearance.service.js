import api from "./api.js";

export const getStudentDashboard = async () => {
  const { data } = await api.get("/students/dashboard");
  return data.data;
};

export const getClearanceProgress = async () => {
  const { data } = await api.get("/clearance/progress");
  return data.data;
};

export const getMyApplications = async () => {
  const { data } = await api.get("/clearance/my-applications");
  return data.data;
};

export const submitClearance = async (departmentId, studentNote) => {
  const { data } = await api.post("/clearance/submit", { departmentId, studentNote });
  return data.data;
};

export const getClearanceRequestDetail = async (requestId) => {
  const { data } = await api.get(`/clearance/requests/${requestId}`);
  return data.data;
};

export const getDepartments = async () => {
  const { data } = await api.get("/departments");
  return data.data;
};

export const getDepartmentById = async (id) => {
  const { data } = await api.get(`/departments/${id}`);
  return data.data;
};

// Officer / HOD
export const getPendingApprovals = async (params = {}) => {
  const { data } = await api.get("/approvals", { params });
  return data.data;
};

export const getApprovalDetail = async (id) => {
  const { data } = await api.get(`/approvals/${id}`);
  return data.data;
};

export const approveRequest = async (id, remarks) => {
  const { data } = await api.post(`/approvals/${id}/approve`, { remarks });
  return data.data;
};

export const rejectRequest = async (id, remarks) => {
  const { data } = await api.post(`/approvals/${id}/reject`, { remarks });
  return data.data;
};

export const requestMoreInfo = async (id, remarks) => {
  const { data } = await api.post(`/approvals/${id}/request-information`, { remarks });
  return data.data;
};

export const markUnderReview = async (id) => {
  const { data } = await api.patch(`/approvals/${id}/review`);
  return data.data;
};
