import { authService } from "@/services/auth";

export type UserRole = "ADMIN" | "USER" | string;

export function isAdminRole(role?: string | null): boolean {
  return typeof role === "string" && role.trim().toUpperCase() === "ADMIN";
}

export function getRedirectPathByRole(role?: string | null): string {
  return isAdminRole(role) ? "/admin" : "/";
}

export function extractRoleFromJwt(token?: string | null): string | null {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded));
    return typeof payload?.role === "string" ? payload.role : null;
  } catch {
    return null;
  }
}

/**
 * Resolve the authenticated user's role from:
 * 1. Auth API response payload (data.user.role / data.role / data.data.role)
 * 2. JWT token claims (payload.role)
 * 3. Fallback GET /users/profile (after token cookie has been set)
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function resolveUserRoleAfterAuth(data: any, token?: string): Promise<string | null> {
  const directRole =
    data?.user?.role ||
    data?.role ||
    data?.data?.user?.role ||
    data?.data?.role;

  if (typeof directRole === "string" && directRole.trim()) {
    return directRole;
  }

  const jwtRole = extractRoleFromJwt(token || data?.token);
  if (jwtRole) {
    return jwtRole;
  }

  try {
    const profile = await authService.getProfile();
    if (typeof profile?.role === "string" && profile.role.trim()) {
      return profile.role;
    }
  } catch (err) {
    console.warn("Could not resolve role from profile:", err);
  }

  return null;
}
