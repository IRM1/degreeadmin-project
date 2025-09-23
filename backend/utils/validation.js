const Joi = require("joi");

// Username validation: exactly 8 lowercase letters
const usernameSchema = Joi.string()
  .length(8)
  .pattern(/^[a-z]+$/)
  .required()
  .messages({
    "string.length": "Username must be exactly 8 characters long",
    "string.pattern.base": "Username must contain only lowercase letters",
    "any.required": "Username is required",
  });

// Password validation: exactly 12 chars with complexity
const passwordSchema = Joi.string()
  .length(12)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>]).*$/)
  .required()
  .messages({
    "string.length": "Password must be exactly 12 characters long",
    "string.pattern.base":
      "Password must contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 symbol",
    "any.required": "Password is required",
  });

// Login validation schema
const loginSchema = Joi.object({
  username: usernameSchema,
  password: passwordSchema,
});

// Program request validation schema
const programRequestSchema = Joi.object({
  programId: Joi.number().integer().positive().required(),
  action: Joi.string().valid("add", "remove").required(),
  reason: Joi.string().min(10).max(500).optional(),
});

function validateProgramRequest(data) {
  return programRequestSchema.validate(data);
}

// Validate login credentials
function validateLogin(data) {
  return loginSchema.validate(data, { abortEarly: false });
}

module.exports = {
  validateLogin,
  usernameSchema,
  passwordSchema,
  validateProgramRequest,
};
