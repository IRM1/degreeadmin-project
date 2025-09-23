// src/utils/validation.ts
export interface ValidationError {
    field: string;
    message: string;
}

export const validateUsername = (username: string): ValidationError | null => {
    if (!username) {
        return { field: 'username', message: 'Username is required' };
    }

    if (username.length !== 8) {
        return { field: 'username', message: 'Username must be exactly 8 characters long' };
    }

    if (!/^[a-z]+$/.test(username)) {
        return { field: 'username', message: 'Username must contain only lowercase letters' };
    }

    return null;
};

export const validatePassword = (password: string): ValidationError | null => {
    if (!password) {
        return { field: 'password', message: 'Password is required' };
    }

    if (password.length !== 12) {
        return { field: 'password', message: 'Password must be exactly 12 characters long' };
    }

    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSymbol = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasUpperCase) {
        return { field: 'password', message: 'Password must contain at least 1 uppercase letter' };
    }

    if (!hasLowerCase) {
        return { field: 'password', message: 'Password must contain at least 1 lowercase letter' };
    }

    if (!hasNumber) {
        return { field: 'password', message: 'Password must contain at least 1 number' };
    }

    if (!hasSymbol) {
        return { field: 'password', message: 'Password must contain at least 1 symbol' };
    }

    return null;
};

export const validateLoginForm = (username: string, password: string): ValidationError[] => {
    const errors: ValidationError[] = [];

    const usernameError = validateUsername(username);
    if (usernameError) errors.push(usernameError);

    const passwordError = validatePassword(password);
    if (passwordError) errors.push(passwordError);

    return errors;
};