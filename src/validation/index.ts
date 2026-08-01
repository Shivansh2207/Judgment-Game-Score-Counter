export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

export function normalizeUsername(value: string): string { return value.trim().toLowerCase(); }
export function isValidEmail(value: string): boolean { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()); }

export function validateSignUp(input: { displayName: string; username: string; email: string; password: string; confirmPassword: string }): string | null {
  const displayName = input.displayName.trim();
  if (displayName.length < 2 || displayName.length > 30) return 'Display name must be 2–30 characters.';
  if (!USERNAME_PATTERN.test(normalizeUsername(input.username))) return 'Username must be 3–20 lowercase letters, numbers, or underscores.';
  if (!isValidEmail(input.email)) return 'Enter a valid email address.';
  if (input.password.length < 8) return 'Password must be at least 8 characters.';
  if (input.password !== input.confirmPassword) return 'Passwords do not match.';
  return null;
}

export function friendlyError(error: unknown): string {
  const code = typeof error === 'object' && error && 'code' in error ? String((error as { code: unknown }).code) : '';
  const known: Record<string, string> = {
    'auth/invalid-credential': 'The email or password is incorrect.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/email-already-in-use': 'An account already uses this email address.',
    'auth/configuration-not-found': 'Firebase Authentication is not initialized for this project. Enable Email/Password in the Firebase Console.',
    'auth/operation-not-allowed': 'Email/password sign-in is disabled. Enable it in Firebase Console → Authentication → Sign-in method.',
    'auth/network-request-failed': 'Firebase could not be reached. Check your connection and try again.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'functions/already-exists': 'That username is already taken.',
    'functions/not-found': 'We could not find that game.',
    'functions/permission-denied': 'You do not have permission to do that.',
    'functions/failed-precondition': 'The game changed on another device. Refresh and try again.',
  };
  return known[code] ?? 'Something went wrong. Check your connection and try again.';
}
