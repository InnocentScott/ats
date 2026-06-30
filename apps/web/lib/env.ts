// Server-only environment access. Never import this into a Client Component.
export const API_BASE_URL =
  process.env.API_BASE_URL ?? "http://localhost:4000/api";

export const ACCESS_COOKIE = "access_token";
export const REFRESH_COOKIE = "refresh_token";

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};
