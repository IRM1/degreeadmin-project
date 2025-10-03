import React from "react";
import { formatDistanceToNow } from "date-fns";
import "./NotificationItem.css";

interface NotificationItemProps {
  notification: {
    id: number;
    title: string;
    message: string;
    type: string;
    category: string;
    priority: string;
    isRead: boolean;
    createdAt: string;
    actionUrl: string | null;
  };
  onClick: () => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onClick,
}) => {
  // Map notification types to icons
  const getIcon = (type: string) => {
    const icons: Record<string, string> = {
      approval_approved: "✓",
      approval_denied: "✗",
      approval_request: "📝",
      schedule_change: "📅",
      program_change: "📚",
      coop_update: "💼",
      info: "ℹ️",
      warning: "⚠️",
      success: "✓",
      error: "✗",
      system_announcement: "📢",
      deadline_reminder: "⏰",
    };
    return icons[type] || "ℹ️";
  };

  // Map notification types to colors
  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      approval_approved: "#27ae60",
      approval_denied: "#e74c3c",
      approval_request: "#3498db",
      schedule_change: "#f39c12",
      program_change: "#9b59b6",
      coop_update: "#16a085",
      info: "#3498db",
      warning: "#f39c12",
      success: "#27ae60",
      error: "#e74c3c",
      system_announcement: "#34495e",
      deadline_reminder: "#e67e22",
    };
    return colors[type] || "#3498db";
  };

  // Map priority to visual indicator
  const getPriorityClass = (priority: string) => {
    const priorityMap: Record<string, string> = {
      urgent: "priority-urgent",
      high: "priority-high",
      medium: "priority-medium",
      low: "priority-low",
    };
    return priorityMap[priority] || "priority-medium";
  };

  // Format timestamp
  const getTimeAgo = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return new Date(timestamp).toLocaleString();
    }
  };

  return (
    <div
      className={`notification-item ${
        notification.isRead ? "read" : "unread"
      } ${getPriorityClass(notification.priority)}`}
      onClick={onClick}
    >
      <div
        className="notification-icon"
        style={{ backgroundColor: getTypeColor(notification.type) }}
      >
        {getIcon(notification.type)}
      </div>

      <div className="notification-content">
        <div className="notification-title">{notification.title}</div>
        <div className="notification-message">{notification.message}</div>
        <div className="notification-footer">
          <span className="notification-time">
            {getTimeAgo(notification.createdAt)}
          </span>
          {notification.priority === "urgent" && (
            <span className="urgent-badge">URGENT</span>
          )}
          {notification.priority === "high" && (
            <span className="high-badge">HIGH</span>
          )}
        </div>
      </div>

      {!notification.isRead && <div className="unread-indicator"></div>}
    </div>
  );
};
