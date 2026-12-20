import "server-only";
import bcrypt from "bcryptjs";
import type { SignInInput } from "@/lib/validation/sign-in";
import { findAccountByEmail } from "./repository";

// Hash de uma senha aleatória descartada, com o mesmo custo do cadastro. Sem
// conta, a comparação ainda acontece e o tempo de resposta não denuncia o email.
const DUMMY_HASH =
  "$2b$12$PcKHpQsAlNJVaVOV7cxcpuVErJi.xs1I1i3av8tsya31jJZcJmMTy";

export async function authenticate({
  email,
  password,
}: SignInInput): Promise<{ id: string } | null> {
  const account = await findAccountByEmail(email);
  const matches = await bcrypt.compare(
    password,
    account?.password ?? DUMMY_HASH,
  );

  return account?.active && matches ? { id: account.id } : null;
}
