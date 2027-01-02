import { protectedProcedure, publicProcedure, router } from "../index";
import { adminRouter } from "./admin";
import { animeRouter } from "./anime";
import { catalogRouter } from "./catalog";

export const appRouter = router({
  healthCheck: publicProcedure.query(() => {
    return "OK";
  }),
  privateData: protectedProcedure.query(({ ctx }) => {
    return {
      message: "This is private",
      user: ctx.session.user,
    };
  }),
  anime: animeRouter,
  catalog: catalogRouter,
  admin: adminRouter,
});
export type AppRouter = typeof appRouter;
