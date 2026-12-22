const fallback = 'We couldn’t complete this action. Please try again. If it continues, contact Fivesom Support.';
// Replace the whole diagnostic, never expose fragments containing identifiers or values.
const internalDetails = /schema\s*(?:cache|migration)?|\b(?:column|constraint|relation|sqlstate|postgrest|postgresql|supabase|rpc|stack trace|service_role|jwt)\b|\btable\s+["'`\w]|\b(?:PGRST\d+|SQL\b|22P\d+|23\d{3}|42\w{3})\b|row.level security|foreign key|duplicate key|violates.*(?:policy|constraint)|permission denied for|\/functions\/v1\/|\/rest\/v1\/|(?:sender|user|conversation|instructor)_id|https?:\/\/[^\s]*supabase\.|\bat\s+\S+\.(?:tsx?|jsx?):\d+/i;

export function userFacingError(message: string, defaultMessage = fallback): string {
  if (!message.trim()) return defaultMessage;
  if (/failed to fetch|networkerror|network request failed|fetch failed/i.test(message)) return 'Couldn’t connect. Check your internet connection and try again.';
  if (/invalid login credentials/i.test(message)) return 'The email or password is incorrect. Please try again.';
  if (/jwt expired|refresh token.*(?:invalid|not found)|session expired/i.test(message)) return 'Your session has expired. Please sign in again.';
  if (!internalDetails.test(message)) return message;
  if (/permission denied|row.level security|not authorized|unauthorized/i.test(message)) return 'You don’t have permission to complete this action. Check your account access or contact Fivesom Support.';
  return defaultMessage;
}