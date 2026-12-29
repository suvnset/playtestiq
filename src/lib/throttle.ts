const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const MAX_KEYS = 10000;

// Kept in memory, so each server process counts on its own and a restart clears it.
const attempts = new Map<string, { count: number; resetAt: number }>();

// Counts an attempt and says whether it may go ahead. Counting happens before the
// password check, so sending many requests at once does not get around the limit.
export function takeAttempt(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (entry && entry.resetAt > now) {
    entry.count += 1;
    return entry.count <= MAX_ATTEMPTS;
  }

  if (attempts.size >= MAX_KEYS) {
    for (const [oldKey, { resetAt }] of attempts) if (resetAt <= now) attempts.delete(oldKey);
  }
  attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  return true;
}

export function clearAttempts(key: string) {
  attempts.delete(key);
}
