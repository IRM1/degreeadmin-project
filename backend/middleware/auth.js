const jwt = require("jsonwebtoken");
const sequelize = require("../config/database");

// JWT Secret (in production, this should be in environment variables)
const JWT_SECRET = process.env.JWT_SECRET || "degreeadmin_dev_secret_key_2025";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "24h";

// Password validation utility
function validatePassword(password) {
  if (password.length !== 12) {
    return {
      valid: false,
      message: "Password must be exactly 12 characters long",
    };
  }

  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumeric = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (!hasUppercase) {
    return {
      valid: false,
      message: "Password must contain at least 1 uppercase letter",
    };
  }
  if (!hasLowercase) {
    return {
      valid: false,
      message: "Password must contain at least 1 lowercase letter",
    };
  }
  if (!hasNumeric) {
    return {
      valid: false,
      message: "Password must contain at least 1 numeric character",
    };
  }
  if (!hasSymbol) {
    return { valid: false, message: "Password must contain at least 1 symbol" };
  }

  return { valid: true, message: "Password meets requirements" };
}

// Username validation utility (strict lowercase letters only)
function validateUsername(username) {
  if (username.length !== 8) {
    return {
      valid: false,
      message: "Username must be exactly 8 characters long",
    };
  }

  // Strict: only lowercase letters (no numbers, no symbols)
  const isValidFormat = /^[a-z]+$/.test(username);
  if (!isValidFormat) {
    return {
      valid: false,
      message: "Username must contain only lowercase letters",
    };
  }

  return { valid: true, message: "Username meets requirements" };
}

// Generate JWT token
function generateToken(user) {
  const payload = {
    userId: user.id,
    username: user.username,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
  };

  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Verify JWT token
function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    throw new Error("Invalid or expired token");
  }
}

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
      });
    }

    const decoded = verifyToken(token);

    // Verify user still exists and hasn't been deactivated
    const [users] = await sequelize.query(
      `
      SELECT id, username, role, "firstName", "lastName", email, "advisorId"
      FROM users WHERE id = :userId
    `,
      {
        replacements: { userId: decoded.userId },
      }
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists",
      });
    }

    req.user = users[0];
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: "Invalid authentication token",
    });
  }
};

// Role-based access control middleware
const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(" or ")}`,
      });
    }

    next();
  };
};

module.exports = {
  validatePassword,
  validateUsername,
  generateToken,
  verifyToken,
  authenticateToken,
  requireRole,
};
