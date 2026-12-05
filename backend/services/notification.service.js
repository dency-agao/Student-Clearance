import { Notification } from "../models/index.js";
import { parsePagination, buildPaginationMeta } from "../utils/pagination.js";

export const getUserNotifications = async (userId, query) => {
  const { page, limit, offset } = parsePagination(query, 20);
  const where = { userId };
  if (query.unread === "true") where.isRead = false;

  const { count, rows } = await Notification.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });

  const unreadCount = await Notification.count({ where: { userId, isRead: false } });

  return { notifications: rows, unreadCount, meta: buildPaginationMeta(count, page, limit) };
};

export const markNotificationRead = async (notificationId, userId) => {
  const notification = await Notification.findOne({ where: { id: notificationId, userId } });
  if (!notification) return null;
  if (!notification.isRead) {
    await notification.update({ isRead: true, readAt: new Date() });
  }
  return notification;
};

export const markAllRead = async (userId) => {
  await Notification.update(
    { isRead: true, readAt: new Date() },
    { where: { userId, isRead: false } }
  );
};

export const getUnreadCount = async (userId) => {
  return Notification.count({ where: { userId, isRead: false } });
};
