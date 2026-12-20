import "server-only";
import { router } from "./init";

// O sign-up usa a rota REST /api/v1/sign-up; novos procedimentos entram aqui.
export const appRouter = router({});

export type AppRouter = typeof appRouter;
