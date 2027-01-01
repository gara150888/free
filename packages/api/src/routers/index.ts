import { protectedProcedure, publicProcedure, router } from "../index";
import { animeRouter } from "./anime";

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
});
export type AppRouter = typeof appRouter;
