import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { getPermissionsForUser } from '../db-staff';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);

/**
 * staffProcedure: allows admin OR active staff member with the given permission.
 * Usage: staffProcedure('orders.view').query(...)
 */
export function staffProcedure(requiredPermission: string) {
  return t.procedure.use(
    t.middleware(async opts => {
      const { ctx, next } = opts;

      if (!ctx.user) {
        throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
      }

      // Admins always pass
      if (ctx.user.role === 'admin') {
        return next({ ctx: { ...ctx, user: ctx.user } });
      }

      // Check staff permissions
      const permissions = await getPermissionsForUser(ctx.user.id);
      if (!permissions.includes(requiredPermission)) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: `ليس لديك صلاحية: ${requiredPermission}`,
        });
      }

      return next({ ctx: { ...ctx, user: ctx.user } });
    }),
  );
}
