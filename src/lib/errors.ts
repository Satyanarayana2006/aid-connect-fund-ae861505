// Centralized error sanitizer — never leak DB/schema/RLS details to the UI.
// Logs the full error to the console for developer debugging.

export const friendlyError = (
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string => {
  console.error("[app error]", error);
  return fallback;
};

// For Supabase Auth errors, the client library returns user-safe messages,
// so it is OK to surface those directly.
export const authError = (
  error: { message?: string } | null | undefined,
  fallback = "Authentication failed. Please try again."
): string => {
  console.error("[auth error]", error);
  return error?.message || fallback;
};
