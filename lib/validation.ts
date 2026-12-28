/** Limits enforced by the backend. Keep them in sync. */
export const MIN_PASSWORD_LENGTH = 6;
export const PASSWORD_TOO_SHORT_MESSAGE = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;

/** Weekly habits accept one check-in per day. */
export const MAX_WEEKLY_HABIT_TARGET = 7;

export const MAX_CHAT_FILE_BYTES = 10 * 1024 * 1024;

export const FACE_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
