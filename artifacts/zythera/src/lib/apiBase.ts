/**
 * Base URL for all API calls.
 *
 * In Replit (development):
 *   VITE_API_BASE_URL is NOT set → empty string → relative URLs like /api/…
 *   are handled by Replit's built-in reverse proxy which routes /api to the
 *   Express backend.
 *
 * On Vercel (production):
 *   Set VITE_API_BASE_URL to your deployed Replit backend URL, e.g.
 *   https://zythera-api.replit.app
 *   Then all API calls will be prefixed with that origin.
 */
export const API_ORIGIN: string =
  ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "").replace(/\/$/, "");
