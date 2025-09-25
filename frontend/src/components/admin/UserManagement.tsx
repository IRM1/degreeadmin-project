import React, { useState, useEffect, useCallback } from "react";
import adminService, { SystemUser } from "../../services/adminService";
import UserForm from "./UserForm";
import "./UserManagement.css";

const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("");
  const [filteredUsers, setFilteredUsers] = useState<SystemUser[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUser, setEditingUser] = useState<SystemUser | null>(null);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await adminService.getAllUsers();

      // Add debugging
      console.log("API Response:", response);
      console.log("Response users:", response.users);
      console.log("Response success:", response.success);

      if (response.success && response.users) {
        // The response IS the backend data, not wrapped in another 'data' property
        setUsers(response.users);
        setFilteredUsers(response.users);
        console.log("Users set:", response.users);
      } else {
        console.log(
          "Failed condition - success:",
          response.success,
          "users:",
          response.users
        );
        setError("Failed to load users");
      }
    } catch (err) {
      setError("Error loading users");
      console.error("Error loading users:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    let filtered = users;

    // Apply role filter
    if (roleFilter && roleFilter !== "") {
      filtered = filtered.filter((user) => user.role === roleFilter);
    }

    // Apply search filter
    if (searchTerm.trim() !== "") {
      filtered = filtered.filter(
        (user) =>
          user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  }, [searchTerm, roleFilter, users]);

  const handleDeleteUser = async (userId: number, username: string) => {
    if (
      !window.confirm(
        `Are you sure you want to delete user "${username}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      const response = await adminService.deleteUser(userId);
      if (response.success) {
        await loadUsers(); // Refresh the list
      } else {
        setError("Failed to delete user");
      }
    } catch (err) {
      setError("Error deleting user");
      console.error("Error deleting user:", err);
    }
  };

  if (loading) {
    return (
      <div className="user-management">
        <div className="loading">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="user-management">
      <div className="user-controls">
        <button
          className="btn btn-primary"
          onClick={() => setShowCreateForm(true)}
        >
          Add New User
        </button>
        <div className="filter-controls">
          <select
            className="form-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="faculty">Faculty</option>
            <option value="admin">Admins</option>
          </select>
          <input
            type="text"
            placeholder="Search users..."
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="users-table">
        <div className="table-header">
          <div className="header-cell">User</div>
          <div className="header-cell">Role</div>
          <div className="header-cell">Status</div>
          <div className="header-cell">Last Login</div>
          <div className="header-cell">Actions</div>
        </div>

        {filteredUsers.map((user) => (
          <div key={user.id} className="table-row">
            <div className="user-info">
              <strong>
                {user.firstName} {user.lastName}
              </strong>
              <small>{user.username}</small>
            </div>
            <div className={`role-badge ${user.role}`}>
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </div>
            <div className={`status-badge ${user.status || "active"}`}>
              {(user.status || "active").charAt(0).toUpperCase() +
                (user.status || "active").slice(1)}
            </div>
            <div>
              {user.lastLogin
                ? new Date(user.lastLogin).toLocaleDateString()
                : "Never"}
            </div>
            <div className="action-buttons">
              <button
                className="btn btn-sm"
                onClick={() => setEditingUser(user)}
              >
                Edit
              </button>
              <button
                className="btn btn-sm btn-danger"
                onClick={() => handleDeleteUser(user.id, user.username)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {/* Create User Modal */}
        <UserForm
          isOpen={showCreateForm}
          onClose={() => setShowCreateForm(false)}
          onSuccess={loadUsers}
        />

        {/* Edit User Modal */}
        <UserForm
          user={editingUser}
          isOpen={!!editingUser}
          onClose={() => setEditingUser(null)}
          onSuccess={loadUsers}
        />

        {filteredUsers.length === 0 && !loading && (
          <div className="no-users">
            {searchTerm || roleFilter
              ? "No users match your search criteria."
              : "No users found."}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
