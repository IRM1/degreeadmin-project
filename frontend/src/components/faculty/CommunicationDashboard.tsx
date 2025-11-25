import React, { useState, useEffect, useCallback } from "react";
import facultyService, { FacultyAdvisee } from "../../services/facultyService";
import "./CommunicationDashboard.css";

interface Message {
  id: number;
  recipientId: number;
  recipientName: string;
  subject: string;
  content: string;
  sentAt: string;
  status: "sent" | "delivered" | "read";
  category: "academic" | "administrative" | "advisory" | "general";
  priority: "low" | "medium" | "high";
}

interface MessageTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  category: "academic" | "administrative" | "advisory" | "general";
  variables: string[];
}

interface Report {
  id: string;
  name: string;
  description: string;
  type:
    | "advisee_progress"
    | "approval_summary"
    | "coop_analysis"
    | "academic_standing";
  generated: boolean;
  generatedAt?: string;
  data?: any;
}

const MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    id: "schedule_reminder",
    name: "Schedule Planning Reminder",
    subject: "Time to Plan Your {{semester}} {{year}} Schedule",
    content: `Dear {{firstName}},\n\nIt's time to start planning your schedule for {{semester}} {{year}}. Please review your degree requirements and consider meeting with me to discuss your course selection.\n\nBest regards,\n{{facultyName}}`,
    category: "academic",
    variables: ["firstName", "semester", "year", "facultyName"],
  },
  {
    id: "approval_followup",
    name: "Approval Follow-up",
    subject: "Follow-up on Your Recent Request",
    content: `Hi {{firstName}},\n\nI wanted to follow up on your recent {{requestType}} request. {{customMessage}}\n\nPlease don't hesitate to reach out if you have any questions.\n\nBest,\n{{facultyName}}`,
    category: "administrative",
    variables: ["firstName", "requestType", "customMessage", "facultyName"],
  },
  {
    id: "academic_warning",
    name: "Academic Concern",
    subject: "Academic Progress Discussion Needed",
    content: `Dear {{firstName}},\n\nI've noticed some concerns about your academic progress. Let's schedule a meeting to discuss your current status and develop a plan to get you back on track.\n\nPlease reply with your availability for next week.\n\nSincerely,\n{{facultyName}}`,
    category: "advisory",
    variables: ["firstName", "facultyName"],
  },
  {
    id: "congratulations",
    name: "Academic Achievement",
    subject: "Congratulations on Your Achievement!",
    content: `Dear {{firstName}},\n\nCongratulations on {{achievement}}! Your hard work and dedication are paying off.\n\nKeep up the excellent work!\n\nBest regards,\n{{facultyName}}`,
    category: "general",
    variables: ["firstName", "achievement", "facultyName"],
  },
];

export const CommunicationDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"messages" | "reports">(
    "messages"
  );
  const [advisees, setAdvisees] = useState<FacultyAdvisee[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  // Message composition state
  const [showMessageComposer, setShowMessageComposer] = useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<MessageTemplate | null>(null);
  const [messageForm, setMessageForm] = useState({
    recipients: [] as number[],
    subject: "",
    content: "",
    category: "general" as
      | "academic"
      | "administrative"
      | "advisory"
      | "general",
    priority: "medium" as "low" | "medium" | "high",
  });
  const [templateVariables, setTemplateVariables] = useState<
    Record<string, string>
  >({});

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [adviseesResponse] = await Promise.all([
        facultyService.getAdvisees(),
      ]);

      if (adviseesResponse.success) {
        setAdvisees(adviseesResponse.advisees || []);
      }

      // Initialize reports
      setReports([
        {
          id: "advisee_progress",
          name: "Advisee Progress Report",
          description:
            "Comprehensive overview of all advisees' academic progress",
          type: "advisee_progress",
          generated: false,
        },
        {
          id: "approval_summary",
          name: "Approval Activity Summary",
          description: "Summary of recent approval requests and decisions",
          type: "approval_summary",
          generated: false,
        },
        {
          id: "coop_analysis",
          name: "Co-op Request Analysis",
          description: "Analysis of co-op requests and timeline impacts",
          type: "coop_analysis",
          generated: false,
        },
        {
          id: "academic_standing",
          name: "Academic Standing Report",
          description:
            "Overview of advisees' academic standing and risk factors",
          type: "academic_standing",
          generated: false,
        },
      ]);
    } catch (error) {
      console.error("Error loading communication dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTemplateSelect = (template: MessageTemplate) => {
    setSelectedTemplate(template);
    setMessageForm({
      ...messageForm,
      subject: template.subject,
      content: template.content,
      category: template.category,
    });

    // Initialize template variables
    const initialVars: Record<string, string> = {};
    template.variables.forEach((variable) => {
      initialVars[variable] = "";
    });
    setTemplateVariables(initialVars);
  };

  const replaceTemplateVariables = (text: string): string => {
    let result = text;
    Object.entries(templateVariables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, "g");
      result = result.replace(regex, value || `{{${key}}}`);
    });
    return result;
  };

  const handleSendMessage = async () => {
    try {
      const finalSubject = replaceTemplateVariables(messageForm.subject);
      const finalContent = replaceTemplateVariables(messageForm.content);

      // In a real implementation, this would call the API
      console.log("Sending message:", {
        recipients: messageForm.recipients,
        subject: finalSubject,
        content: finalContent,
        category: messageForm.category,
        priority: messageForm.priority,
      });

      // Mock successful send
      const newMessage: Message = {
        id: Date.now(),
        recipientId: messageForm.recipients[0],
        recipientName:
          advisees.find((a) => a.id === messageForm.recipients[0])?.firstName +
            " " +
            advisees.find((a) => a.id === messageForm.recipients[0])
              ?.lastName || "Unknown",
        subject: finalSubject,
        content: finalContent,
        sentAt: new Date().toISOString(),
        status: "sent",
        category: messageForm.category,
        priority: messageForm.priority,
      };

      setMessages([newMessage, ...messages]);
      setShowMessageComposer(false);
      resetMessageForm();
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const resetMessageForm = () => {
    setMessageForm({
      recipients: [],
      subject: "",
      content: "",
      category: "general",
      priority: "medium",
    });
    setSelectedTemplate(null);
    setTemplateVariables({});
  };

  const generateReport = async (reportId: string) => {
    try {
      setReports((prev) =>
        prev.map((report) =>
          report.id === reportId
            ? {
                ...report,
                generated: true,
                generatedAt: new Date().toISOString(),
              }
            : report
        )
      );

      // Mock report generation - in reality this would call an API
      console.log(`Generating report: ${reportId}`);
    } catch (error) {
      console.error("Error generating report:", error);
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      academic: "category-academic",
      administrative: "category-administrative",
      advisory: "category-advisory",
      general: "category-general",
    };
    return colors[category] || "category-general";
  };

  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = {
      low: "priority-low",
      medium: "priority-medium",
      high: "priority-high",
    };
    return colors[priority] || "priority-medium";
  };

  if (loading) {
    return (
      <div className="communication-loading">
        Loading communication dashboard...
      </div>
    );
  }

  return (
    <div className="communication-dashboard">
      <div className="dashboard-header-comms">
        <div className="header-content-comms">
          <h3>Communication & Reports</h3>
          <p>Manage student communications and generate academic reports</p>
        </div>
      </div>

      <div className="dashboard-tabs">
        <button
          className={`tab-button ${activeTab === "messages" ? "active" : ""}`}
          onClick={() => setActiveTab("messages")}
        >
          Messages ({messages.length})
        </button>
        <button
          className={`tab-button ${activeTab === "reports" ? "active" : ""}`}
          onClick={() => setActiveTab("reports")}
        >
          Reports
        </button>
      </div>

      {activeTab === "messages" && (
        <div className="messages-section">
          <div className="messages-header">
            <h4>Student Communications</h4>
            <button
              className="compose-button"
              onClick={() => setShowMessageComposer(true)}
            >
              Compose Message
            </button>
          </div>

          <div className="messages-list">
            {messages.length === 0 ? (
              <div className="no-messages">
                <h5>No Messages Sent</h5>
                <p>
                  Click "Compose Message" to send your first communication to
                  students.
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className="message-card">
                  <div className="message-header">
                    <div className="message-info">
                      <h5>{message.subject}</h5>
                      <span className="recipient">
                        To: {message.recipientName}
                      </span>
                    </div>
                    <div className="message-meta">
                      <span
                        className={`category-tag ${getCategoryColor(
                          message.category
                        )}`}
                      >
                        {message.category.toUpperCase()}
                      </span>
                      <span
                        className={`priority-tag ${getPriorityColor(
                          message.priority
                        )}`}
                      >
                        {message.priority.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="message-content">
                    {message.content.substring(0, 200)}
                    {message.content.length > 200 && "..."}
                  </div>
                  <div className="message-footer">
                    <span className="sent-time">
                      {formatDateTime(message.sentAt)}
                    </span>
                    <span className={`status-badge status-${message.status}`}>
                      {message.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "reports" && (
        <div className="reports-section">
          <div className="reports-header">
            <h4>Academic Reports</h4>
            <p>
              Generate comprehensive reports on advisee progress and activities
            </p>
          </div>

          <div className="reports-grid">
            {reports.map((report) => (
              <div key={report.id} className="report-card">
                <div className="report-info">
                  <h5>{report.name}</h5>
                  <p>{report.description}</p>
                </div>

                <div className="report-status">
                  {report.generated ? (
                    <div className="generated-info">
                      <span className="generated-badge">Generated</span>
                      <span className="generated-time">
                        {formatDateTime(report.generatedAt!)}
                      </span>
                    </div>
                  ) : (
                    <button
                      className="generate-button"
                      onClick={() => generateReport(report.id)}
                    >
                      Generate Report
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Message Composer Modal */}
      {showMessageComposer && (
        <div className="composer-modal-overlay">
          <div className="composer-modal">
            <div className="composer-header">
              <h4>Compose Message</h4>
              <button
                onClick={() => {
                  setShowMessageComposer(false);
                  resetMessageForm();
                }}
                className="close-button"
              >
                ×
              </button>
            </div>

            <div className="composer-content">
              <div className="templates-section">
                <h5>Message Templates</h5>
                <div className="template-buttons">
                  {MESSAGE_TEMPLATES.map((template) => (
                    <button
                      key={template.id}
                      className={`template-button ${
                        selectedTemplate?.id === template.id ? "selected" : ""
                      }`}
                      onClick={() => handleTemplateSelect(template)}
                    >
                      {template.name}
                    </button>
                  ))}
                  <button
                    className={`template-button ${
                      !selectedTemplate ? "selected" : ""
                    }`}
                    onClick={() => {
                      setSelectedTemplate(null);
                      setMessageForm({
                        ...messageForm,
                        subject: "",
                        content: "",
                      });
                    }}
                  >
                    Custom Message
                  </button>
                </div>
              </div>

              <div className="message-form">
                <div className="form-group">
                  <label>Recipients:</label>
                  <select
                    multiple
                    value={messageForm.recipients.map(String)}
                    onChange={(e) => {
                      const selected = Array.from(
                        e.target.selectedOptions,
                        (option) => parseInt(option.value)
                      );
                      setMessageForm({ ...messageForm, recipients: selected });
                    }}
                  >
                    {advisees.map((advisee) => (
                      <option key={advisee.id} value={advisee.id}>
                        {advisee.firstName} {advisee.lastName} (@
                        {advisee.username})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedTemplate && selectedTemplate.variables.length > 0 && (
                  <div className="variables-section">
                    <h6>Template Variables:</h6>
                    {selectedTemplate.variables.map((variable) => (
                      <div key={variable} className="form-group">
                        <label>{variable}:</label>
                        <input
                          type="text"
                          value={templateVariables[variable] || ""}
                          onChange={(e) =>
                            setTemplateVariables({
                              ...templateVariables,
                              [variable]: e.target.value,
                            })
                          }
                          placeholder={`Enter ${variable}`}
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="form-group">
                  <label>Subject:</label>
                  <input
                    type="text"
                    value={replaceTemplateVariables(messageForm.subject)}
                    onChange={(e) =>
                      setMessageForm({
                        ...messageForm,
                        subject: e.target.value,
                      })
                    }
                    placeholder="Message subject"
                  />
                </div>

                <div className="form-group">
                  <label>Message:</label>
                  <textarea
                    value={replaceTemplateVariables(messageForm.content)}
                    onChange={(e) =>
                      setMessageForm({
                        ...messageForm,
                        content: e.target.value,
                      })
                    }
                    placeholder="Enter your message here..."
                    rows={8}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category:</label>
                    <select
                      value={messageForm.category}
                      onChange={(e) =>
                        setMessageForm({
                          ...messageForm,
                          category: e.target.value as any,
                        })
                      }
                    >
                      <option value="general">General</option>
                      <option value="academic">Academic</option>
                      <option value="administrative">Administrative</option>
                      <option value="advisory">Advisory</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Priority:</label>
                    <select
                      value={messageForm.priority}
                      onChange={(e) =>
                        setMessageForm({
                          ...messageForm,
                          priority: e.target.value as any,
                        })
                      }
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="composer-actions">
              <button
                onClick={() => {
                  setShowMessageComposer(false);
                  resetMessageForm();
                }}
                className="cancel-button"
              >
                Cancel
              </button>
              <button
                onClick={handleSendMessage}
                className="send-button"
                disabled={
                  messageForm.recipients.length === 0 ||
                  !messageForm.subject ||
                  !messageForm.content
                }
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
