import { z } from "zod";
import { signInSchema } from "@/lib/validation/sign-in";
import { authenticate } from "@/server/accounts/authenticate";
import { createSession } from "@/server/auth/session";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = signInSchema.safeParse(body);

  if (!parsed.success) {
    return Response.json(
      {
        message: "Dados inválidos.",
        fieldErrors: z.flattenError(parsed.error).fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const account = await authenticate(parsed.data);

    if (!account) {
      return Response.json(
        { message: "Email ou senha inválidos." },
        { status: 401 },
      );
    }

    await createSession(account.id);
    return Response.json(account);
  } catch (error) {
    console.error(error);
    return Response.json(
      { message: "Não foi possível entrar. Tente novamente." },
      { status: 500 },
    );
  }
}
