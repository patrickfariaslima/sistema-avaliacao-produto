import "server-only";
import { createClient } from "@supabase/supabase-js";
import { EmailAlreadyRegisteredError } from "./errors";

export type NewAccount = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
};

const UNIQUE_VIOLATION = "23505";

function createSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error("Defina SUPABASE_URL e SUPABASE_SECRET_KEY.");
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function insertAccount(account: NewAccount): Promise<void> {
  const { error } = await createSupabaseAdmin()
    .from("accounts")
    .insert(account);

  if (!error) return;
  if (error.code === UNIQUE_VIOLATION) throw new EmailAlreadyRegisteredError();

  // Sem `details`: ele pode conter dados pessoais.
  throw new Error(`Falha ao inserir a conta: ${error.code} ${error.message}`);
}
