export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

// Generate Google OAuth login URL (independent from Manus)
export const getLoginUrl = (returnTo?: string) => {
  const path = returnTo || window.location.pathname;
  return `/api/auth/google?returnTo=${encodeURIComponent(path)}`;
};
