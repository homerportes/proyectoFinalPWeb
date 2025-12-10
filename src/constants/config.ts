export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export const MAX_POST_LENGTH = 500;
export const MIN_USERNAME_LENGTH = 3;
export const MIN_PASSWORD_LENGTH = 6;
export const MIN_NAME_LENGTH = 2;

export const TOAST_DURATION = {
  SUCCESS: 3000,
  ERROR: 4000,
  WARNING: 5000,
  CRITICAL: 10000,
};

export const ERROR_MESSAGES = {
  INVALID_IMAGE_TYPE: 'Solo se permiten imágenes (JPEG, PNG, GIF, WebP)',
  IMAGE_TOO_LARGE: `La imagen no puede superar ${MAX_IMAGE_SIZE / (1024 * 1024)}MB`,
  EMPTY_CONTENT: 'El contenido no puede estar vacío',
  POST_TOO_LONG: `El contenido no puede exceder ${MAX_POST_LENGTH} caracteres`,
  USERNAME_TOO_SHORT: `El nombre de usuario debe tener al menos ${MIN_USERNAME_LENGTH} caracteres`,
  PASSWORD_TOO_SHORT: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`,
  NAME_TOO_SHORT: `El nombre debe tener al menos ${MIN_NAME_LENGTH} caracteres`,
  PASSWORDS_DONT_MATCH: 'Las contraseñas no coinciden',
  LOGIN_REQUIRED: 'Debes iniciar sesión para publicar',
};
