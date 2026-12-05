import api, { clearAuthStorage } from "./api.js";

export const login = async (email, password) => {
  const { data } = await api.post("/auth/login", { email, password });
  return data.data;
};

export const logout = async () => {
  const refreshToken = localStorage.getItem("refreshToken");
  try {
    await api.post("/auth/logout", { refreshToken });
  } finally {
    clearAuthStorage();
  }
};

export const getMe = async () => {
  const { data } = await api.get("/auth/me");
  return data.data.user;
};

export const forgotPassword = async (email) => {
  const { data } = await api.post("/auth/forgot-password", { email });
  return data;
};

export const resetPassword = async (token, password, confirmPassword) => {
  const { data } = await api.post("/auth/reset-password", { token, password, confirmPassword });
  return data;
};

export const changePassword = async (currentPassword, newPassword, confirmPassword) => {
  const { data } = await api.post("/auth/change-password", { currentPassword, newPassword, confirmPassword });
  return data;
};
