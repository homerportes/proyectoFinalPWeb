
import { 
  MAX_IMAGE_SIZE, 
  ALLOWED_IMAGE_TYPES, 
  MAX_POST_LENGTH,
  MIN_USERNAME_LENGTH,
  MIN_PASSWORD_LENGTH,
  MIN_NAME_LENGTH,
  ERROR_MESSAGES,
} from '../constants/config';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export const validateImage = (file: File): ValidationResult => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { isValid: false, error: ERROR_MESSAGES.INVALID_IMAGE_TYPE };
  }

  if (file.size > MAX_IMAGE_SIZE) {
    return { isValid: false, error: ERROR_MESSAGES.IMAGE_TOO_LARGE };
  }

  return { isValid: true };
};

export const validatePostContent = (content: string): ValidationResult => {
  if (!content.trim()) {
    return { isValid: false, error: ERROR_MESSAGES.EMPTY_CONTENT };
  }

  if (content.length > MAX_POST_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.POST_TOO_LONG };
  }

  return { isValid: true };
};

export const validateUsername = (username: string): ValidationResult => {
  if (username.length < MIN_USERNAME_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.USERNAME_TOO_SHORT };
  }

  return { isValid: true };
};

export const validatePassword = (password: string): ValidationResult => {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.PASSWORD_TOO_SHORT };
  }

  return { isValid: true };
};

export const validateName = (name: string): ValidationResult => {
  if (name.trim().length < MIN_NAME_LENGTH) {
    return { isValid: false, error: ERROR_MESSAGES.NAME_TOO_SHORT };
  }

  return { isValid: true };
};

export const validatePasswordMatch = (
  password: string,
  confirmPassword: string
): ValidationResult => {
  if (password !== confirmPassword) {
    return { isValid: false, error: ERROR_MESSAGES.PASSWORDS_DONT_MATCH };
  }

  return { isValid: true };
};

export const validateEmail = (email: string): ValidationResult => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(email)) {
    return { isValid: false, error: 'Email inválido' };
  }

  return { isValid: true };
};
