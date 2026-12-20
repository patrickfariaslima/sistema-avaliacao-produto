import { z } from "zod";
import { signUpSchema } from "@/lib/validation/sign-up";
import { createAccount } from "@/server/accounts/create-account";
import { EmailAlreadyRegisteredError } from "@/server/accounts/errors";

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = signUpSchema.safeParse(body);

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
    const account = await createAccount(parsed.data);
    return Response.json(account, { status: 201 });
  } catch (error) {
    if (error instanceof EmailAlreadyRegisteredError) {
      return Response.json({ message: error.message }, { status: 409 });
    }

    console.error(error);
    return Response.json(
      { message: "Não foi possível criar a conta. Tente novamente." },
      { status: 500 },
    );
  }
}
