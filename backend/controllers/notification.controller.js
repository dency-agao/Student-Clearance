import * as notifService from "../services/notification.service.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getNotifications = asyncHandler(async (req, res) => {
  const result = await notifService.getUserNotifications(req.user.id, req.query);
  res.status(200).json(new ApiResponse(200, result, "Notifications retrieved."));
});

export const markRead = asyncHandler(async (req, res) => {
  const notification = await notifService.markNotificationRead(req.params.id, req.user.id);
  res.status(200).json(new ApiResponse(200, { notification }, "Notification marked as read."));
});

export const markAllRead = asyncHandler(async (req, res) => {
  await notifService.markAllRead(req.user.id);
  res.status(200).json(new ApiResponse(200, null, "All notifications marked as read."));
});

export const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await notifService.getUnreadCount(req.user.id);
  res.status(200).json(new ApiResponse(200, { unreadCount: count }, "Unread count retrieved."));
});
