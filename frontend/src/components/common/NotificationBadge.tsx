import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { NotificationCenter } from "./NotificationCenter";
import "./NotificationBadge.css";

export const NotificationBadge: React.FC = () => {
  const { token } = useAuth();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const fetchUnreadCount = useCallback(async () => {
    try {
      if (!token) {
        setLoading(false);
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/notifications?unreadOnly=true&limit=1",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error("Failed to fetch unread count:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchUnreadCount();

      // Auto-refresh every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    } else {
      setLoading(false);
    }
  }, [token, fetchUnreadCount]);

  const handleToggle = () => {
    setIsOpen(!isOpen);
  };

  const handleClose = () => {
    setIsOpen(false);
    // Refresh count when closing
    fetchUnreadCount();
  };

  return (
    <>
      <button
        className="notification-badge"
        onClick={handleToggle}
        aria-label={`Notifications. ${unreadCount} unread.`}
      >
        <span className="bell-icon">🔔</span>
        {!loading && unreadCount > 0 && (
          <span className="badge-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      <NotificationCenter
        isOpen={isOpen}
        onClose={handleClose}
        onNotificationRead={fetchUnreadCount}
      />
    </>
  );
};
