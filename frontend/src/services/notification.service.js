import api from "./api.js";

export const getNotifications = async (params = {}) => {
  const { data } = await api.get("/notifications", { params });
  return data.data;
};

export const getUnreadCount = async () => {
  const { data } = await api.get("/notifications/unread-count");
  return data.data.unreadCount;
};

export const markRead = async (id) => {
  const { data } = await api.patch(`/notifications/${id}/read`);
  return data.data;
};

export const markAllRead = async () => {
  const { data } = await api.patch("/notifications/read-all");
  return data;
};
