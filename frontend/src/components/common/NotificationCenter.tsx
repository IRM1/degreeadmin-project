import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { NotificationItem } from "./NotificationItem";
import "./NotificationCenter.css";

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  category: string;
  priority: string;
  isRead: boolean;
  createdAt: string;
  actionUrl: string | null;
}

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
  onNotificationClick?: (notification: Notification) => void;
  onNotificationRead?: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  isOpen,
  onClose,
  onNotificationClick,
  onNotificationRead,
}) => {
  const { token } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const unreadParam = filter === "unread" ? "?unreadOnly=true" : "";
      const response = await fetch(
        `http://localhost:5000/api/notifications${unreadParam}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        setNotifications(data.notifications);
        console.log("📬 Loaded notifications:", data.notifications.length);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  }, [filter, token]); // Added dependencies here

  // Fetch notifications when panel opens
  useEffect(() => {
    if (isOpen && token) {
      fetchNotifications();
    }
  }, [isOpen, fetchNotifications]); // Now includes fetchNotifications

  const handleMarkAllRead = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/notifications/read-all",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();
      if (data.success) {
        console.log("✅ Marked all as read:", data.updatedCount);
        fetchNotifications(); // Refresh the list
        // Update badge count
        if (onNotificationRead) {
          onNotificationRead();
        }
      }
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    console.log("🔔 Notification clicked:", notification.id);

    // Mark as read if unread
    if (!notification.isRead) {
      try {
        const response = await fetch(
          `http://localhost:5000/api/notifications/${notification.id}/read`,
          {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();
        if (data.success) {
          console.log("✅ Marked notification as read:", notification.id);
          // Refresh the notification list
          fetchNotifications();
          // Update badge count
          if (onNotificationRead) {
            onNotificationRead();
          }
        }
      } catch (error) {
        console.error("Failed to mark notification as read:", error);
      }
    }

    if (onNotificationClick) {
      onNotificationClick(notification);
    }
  };

  // Close when clicking outside
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (
        !target.closest(".notification-center") &&
        !target.closest(".notification-badge")
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="notification-center">
      <div className="notification-header">
        <h3>Notifications</h3>
        <button className="close-button" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="notification-filters">
        <button
          className={`filter-tab ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All
        </button>
        <button
          className={`filter-tab ${filter === "unread" ? "active" : ""}`}
          onClick={() => setFilter("unread")}
        >
          Unread
        </button>
      </div>

      {notifications.length > 0 && filter === "all" && (
        <div className="notification-actions">
          <button className="mark-all-read-btn" onClick={handleMarkAllRead}>
            Mark All Read
          </button>
        </div>
      )}

      <div className="notification-list">
        {loading ? (
          <div className="notification-loading">Loading...</div>
        ) : notifications.length === 0 ? (
          <div className="notification-empty">
            <span className="empty-icon">📭</span>
            <p>No {filter === "unread" ? "unread" : ""} notifications</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              onClick={() => handleNotificationClick(notification)}
            />
          ))
        )}
      </div>
    </div>
  );
};
