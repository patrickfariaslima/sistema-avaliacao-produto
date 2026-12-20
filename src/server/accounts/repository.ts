import "server-only";
import { getSupabaseAdmin } from "@/server/supabase";
import { EmailAlreadyRegisteredError } from "./errors";

export type NewAccount = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
};

const UNIQUE_VIOLATION = "23505";

export async function insertAccount(account: NewAccount): Promise<void> {
  const { error } = await getSupabaseAdmin().from("accounts").insert(account);

  if (!error) return;
  if (error.code === UNIQUE_VIOLATION) throw new EmailAlreadyRegisteredError();

  // Sem `details`: ele pode conter dados pessoais.
  throw new Error(`Falha ao inserir a conta: ${error.code} ${error.message}`);
}
