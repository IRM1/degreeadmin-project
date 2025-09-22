// Role hierarchy and permissions
const ROLE_HIERARCHY = {
  admin: 3,
  faculty: 2,
  student: 1,
};

const ROLE_PERMISSIONS = {
  admin: [
    "manage_users",
    "assign_advisors",
    "view_all_data",
    "modify_programs",
  ],
  faculty: ["view_advisees", "approve_requests", "modify_schedules"],
  student: ["view_own_data", "request_changes", "create_schedules"],
};

function hasPermission(userRole, requiredPermission) {
  return ROLE_PERMISSIONS[userRole]?.includes(requiredPermission) || false;
}

function canAccessRole(userRole, targetRole) {
  const userLevel = ROLE_HIERARCHY[userRole] || 0;
  const targetLevel = ROLE_HIERARCHY[targetRole] || 0;

  // Users can access their own level and below
  return userLevel >= targetLevel;
}

function getRoleLevel(role) {
  return ROLE_HIERARCHY[role] || 0;
}

function canManageUser(managerRole, targetRole) {
  // Admins can manage anyone
  if (managerRole === "admin") return true;

  // Faculty can view students but not modify
  if (managerRole === "faculty" && targetRole === "student") return true;

  // Students can only view themselves
  return false;
}

module.exports = {
  hasPermission,
  canAccessRole,
  getRoleLevel,
  canManageUser,
  ROLE_HIERARCHY,
  ROLE_PERMISSIONS,
};
