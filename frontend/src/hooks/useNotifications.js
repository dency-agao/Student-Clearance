import { useState, useEffect, useCallback } from "react";
import {
  getUnreadCount, getNotifications, markRead, markAllRead,
} from "../services/notification.service.js";

/**
 * Polls notification unread count every 60s.
 * Guards all calls so they only fire when a token exists
 * — prevents false 401s immediately after page load.
 */
const useNotifications = () => {
  const [unreadCount,    setUnreadCount]    = useState(0);
  const [notifications,  setNotifications]  = useState([]);
  const [loading,        setLoading]        = useState(false);

  const hasToken = () => !!localStorage.getItem("accessToken");

  const fetchUnreadCount = useCallback(async () => {
    if (!hasToken()) return;
    try {
      const count = await getUnreadCount();
      setUnreadCount(count);
    } catch { /* silent — network errors must not crash the sidebar */ }
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!hasToken()) return;
    setLoading(true);
    try {
      const result = await getNotifications({ limit: 20 });
      setNotifications(result.notifications || []);
      setUnreadCount(result.unreadCount     || 0);
    } catch { /* silent */ }
    finally { setLoading(false); }
  }, []);

  const handleMarkRead = useCallback(async (id) => {
    try {
      await markRead(id);
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch { /* silent */ }
  }, []);

  const handleMarkAllRead = useCallback(async () => {
    try {
      await markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch { /* silent */ }
  }, []);

  // Poll every 60 s — but wait 2 s on first mount to let the token settle
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 60_000);
      return () => clearInterval(interval);
    }, 2000);

    return () => clearTimeout(timer);
  }, [fetchUnreadCount]);

  return {
    unreadCount,
    notifications,
    loading,
    fetchNotifications,
    handleMarkRead,
    handleMarkAllRead,
  };
};

export default useNotifications;
