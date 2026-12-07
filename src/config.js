export const BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:4000"
).replace(/\/$/, "");

export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "1090867938230-5ou6j3v3qv3f1v3u5b5g4f3j6r4u2j8m.apps.googleusercontent.com";
