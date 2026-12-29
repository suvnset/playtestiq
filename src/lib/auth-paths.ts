export const SESSION_COOKIE = "playtestiq_session";

// Where to go after signing in. Only dashboard pages are allowed, so a crafted
// link cannot send someone to another site.
export function safeNextPath(value: unknown) {
  return typeof value === "string" && /^\/dashboard(?:[/?]|$)/.test(value) ? value : "/dashboard";
}
