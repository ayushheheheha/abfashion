/**
 * ABFASHION — Production Safe Error Sanitizer & Secure Logger
 * Ensures database details, SQL snippets, API keys, and stack traces are never leaked to clients.
 */

/**
 * Sanitizes errors before returning them to client browser
 */
export function sanitizeErrorMessage(
  error: unknown,
  fallbackMessage = "An unexpected error occurred while processing your request. Please contact our styling concierge on WhatsApp."
): string {
  if (!error) return fallbackMessage;

  const rawMessage = typeof error === "string" ? error : (error as any)?.message || "";

  // Known clean user-facing validation errors
  if (
    rawMessage.includes("Please provide your full name") ||
    rawMessage.includes("Please provide a valid phone") ||
    rawMessage.includes("Invalid enquiry status") ||
    rawMessage.includes("Unauthorized") ||
    rawMessage.includes("Incorrect email or password") ||
    rawMessage.includes("Admin privileges required")
  ) {
    return rawMessage;
  }

  // Database or infrastructure exceptions -> convert to user-friendly message
  if (
    rawMessage.includes("relation") ||
    rawMessage.includes("column") ||
    rawMessage.includes("syntax") ||
    rawMessage.includes("null value in column") ||
    rawMessage.includes("violates") ||
    rawMessage.includes("JWT") ||
    rawMessage.includes("apikey") ||
    rawMessage.includes("Postgres")
  ) {
    console.error("[Internal Database Error Sanitized]:", rawMessage);
    return "Our atelier servers are temporarily busy. Please try again shortly or contact our styling team directly via WhatsApp.";
  }

  return rawMessage || fallbackMessage;
}

/**
 * Safe server-side logger that strips sensitive tokens and passwords
 */
export function safeLog(
  context: string,
  message: string,
  metadata?: Record<string, any>
) {
  if (process.env.NODE_ENV === "production" && !metadata) {
    console.log(`[ABFASHION][${context}] ${message}`);
    return;
  }

  const sanitizedMeta: Record<string, any> = {};
  if (metadata) {
    for (const [key, val] of Object.entries(metadata)) {
      const lowerKey = key.toLowerCase();
      if (
        lowerKey.includes("password") ||
        lowerKey.includes("key") ||
        lowerKey.includes("secret") ||
        lowerKey.includes("token") ||
        lowerKey.includes("auth")
      ) {
        sanitizedMeta[key] = "[REDACTED]";
      } else {
        sanitizedMeta[key] = val;
      }
    }
  }

  console.log(`[ABFASHION][${context}] ${message}`, Object.keys(sanitizedMeta).length > 0 ? sanitizedMeta : "");
}
