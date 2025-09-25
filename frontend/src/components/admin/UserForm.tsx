import React, { useState, useEffect } from "react";
import adminService, { SystemUser } from "../../services/adminService";
import { validateUsername, validatePassword } from "../../utils/validation";
import "./UserForm.css";

interface UserFormProps {
  user?: SystemUser | null; // null for create, SystemUser for edit
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void; // Callback to refresh user list
}

interface FormData {
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  role: "student" | "faculty" | "admin";
  advisorId: string; // string for form input, converted to number
}

interface FormErrors {
  [key: string]: string;
}

const UserForm: React.FC<UserFormProps> = ({
  user,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<FormData>({
    username: "",
    password: "",
    firstName: "",
    lastName: "",
    email: "",
    role: "student",
    advisorId: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [facultyList, setFacultyList] = useState<SystemUser[]>([]);

  const isEditMode = !!user;

  // Load form data when editing
  useEffect(() => {
    if (isEditMode && user) {
      setFormData({
        username: user.username,
        password: "", // Don't pre-fill password
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        advisorId: user.advisor?.id?.toString() || "",
      });
    } else {
      // Reset form for create mode
      setFormData({
        username: "",
        password: "",
        firstName: "",
        lastName: "",
        email: "",
        role: "student",
        advisorId: "",
      });
    }
    setErrors({});
  }, [user, isEditMode, isOpen]);

  // Load faculty list for advisor selection
  useEffect(() => {
    if (isOpen) {
      loadFacultyList();
    }
  }, [isOpen]);

  const loadFacultyList = async () => {
    try {
      const response = await adminService.getAllUsers();
      if (response.success && response.users) {
        const faculty = response.users.filter((u) => u.role === "faculty");
        setFacultyList(faculty);
      }
    } catch (error) {
      console.error("Error loading faculty list:", error);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Username validation (only for create mode)
    if (!isEditMode) {
      const usernameError = validateUsername(formData.username);
      if (usernameError) {
        newErrors.username = usernameError.message;
      }
    }

    // Password validation (required for create, optional for edit)
    if (!isEditMode || formData.password) {
      const passwordError = validatePassword(formData.password);
      if (passwordError) {
        newErrors.password = passwordError.message;
      }
    }

    // First name
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (formData.firstName.length > 50) {
      newErrors.firstName = "First name must be 50 characters or less";
    }

    // Last name
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (formData.lastName.length > 50) {
      newErrors.lastName = "Last name must be 50 characters or less";
    }

    // Email
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Role
    if (!formData.role) {
      newErrors.role = "Role is required";
    }

    // Advisor validation (only for students)
    if (formData.role === "student" && formData.advisorId) {
      const advisorIdNum = parseInt(formData.advisorId);
      if (
        isNaN(advisorIdNum) ||
        !facultyList.find((f) => f.id === advisorIdNum)
      ) {
        newErrors.advisorId = "Please select a valid advisor";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      let response;

      if (isEditMode && user) {
        // For edit mode, create update data (password is optional)
        const updateData: any = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          role: formData.role,
          advisorId: formData.advisorId
            ? parseInt(formData.advisorId)
            : undefined,
        };

        // Only include password if provided
        if (formData.password) {
          updateData.password = formData.password;
        }

        response = await adminService.updateUser(user.id, updateData);
      } else {
        // For create mode, password is required
        const createData = {
          username: formData.username,
          password: formData.password, // Always present for create
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          role: formData.role,
          advisorId: formData.advisorId
            ? parseInt(formData.advisorId)
            : undefined,
        };

        response = await adminService.createUser(createData);
      }

      if (response.success) {
        onSuccess(); // Refresh user list
        onClose();
      } else {
        setErrors({ general: response.message || "Operation failed" });
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setErrors({ general: "An unexpected error occurred" });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content user-form-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3>
            {isEditMode ? `Edit User: ${user?.username}` : "Create New User"}
          </h3>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="user-form">
          {errors.general && (
            <div className="error-message">{errors.general}</div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="username">Username *</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                disabled={isEditMode} // Can't change username in edit mode
                className={errors.username ? "error" : ""}
                placeholder="8 lowercase letters"
              />
              {errors.username && (
                <div className="field-error">{errors.username}</div>
              )}
              {!isEditMode && (
                <div className="field-help">
                  Must be exactly 8 lowercase letters
                </div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="role">Role *</label>
              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className={errors.role ? "error" : ""}
              >
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
                <option value="admin">Admin</option>
              </select>
              {errors.role && <div className="field-error">{errors.role}</div>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">First Name *</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className={errors.firstName ? "error" : ""}
                placeholder="Enter first name"
              />
              {errors.firstName && (
                <div className="field-error">{errors.firstName}</div>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Last Name *</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className={errors.lastName ? "error" : ""}
                placeholder="Enter last name"
              />
              {errors.lastName && (
                <div className="field-error">{errors.lastName}</div>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? "error" : ""}
              placeholder="Enter email address"
            />
            {errors.email && <div className="field-error">{errors.email}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Password {isEditMode ? "(leave blank to keep current)" : "*"}
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? "error" : ""}
              placeholder={
                isEditMode ? "Enter new password (optional)" : "Enter password"
              }
            />
            {errors.password && (
              <div className="field-error">{errors.password}</div>
            )}
            <div className="field-help">
              Must be 12 characters with 1+ uppercase, 1+ lowercase, 1+ number,
              1+ symbol
            </div>
          </div>

          {formData.role === "student" && (
            <div className="form-group">
              <label htmlFor="advisorId">Advisor (Optional)</label>
              <select
                id="advisorId"
                name="advisorId"
                value={formData.advisorId}
                onChange={handleChange}
                className={errors.advisorId ? "error" : ""}
              >
                <option value="">No Advisor</option>
                {facultyList.map((faculty) => (
                  <option key={faculty.id} value={faculty.id}>
                    {faculty.firstName} {faculty.lastName} ({faculty.username})
                  </option>
                ))}
              </select>
              {errors.advisorId && (
                <div className="field-error">{errors.advisorId}</div>
              )}
            </div>
          )}

          <div className="form-actions">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
            >
              {loading
                ? "Saving..."
                : isEditMode
                ? "Update User"
                : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserForm;
