import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { hasPermission } from "../../../shared/permissions";

/**
 * Returns the current user's staff permissions.
 * Admins always have all permissions (returns isAdmin=true).
 * Non-staff users get empty permissions.
 */
export function useStaffPermissions() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const { data, isLoading } = trpc.staff.myPermissions.useQuery(undefined, {
    enabled: !!user && !isAdmin,
    staleTime: 60_000, // cache for 1 minute
  });

  const permissions: string[] = isAdmin
    ? ["*"] // admins have everything
    : (data?.permissions ?? []);

  const isStaff = isAdmin || (data?.isStaff ?? false);
  const isActive = isAdmin || (data?.isActive ?? false);

  function can(permission: string): boolean {
    if (isAdmin) return true;
    if (!isActive) return false;
    return permissions.includes(permission);
  }

  return {
    permissions,
    isAdmin,
    isStaff,
    isActive,
    isLoading: !isAdmin && isLoading,
    can,
  };
}
