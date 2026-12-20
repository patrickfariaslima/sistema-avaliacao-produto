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

export type AccountCredentials = {
  id: string;
  password: string;
  active: boolean;
};

export type AccountProfile = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  active: boolean;
};

/** O email precisa chegar normalizado (minúsculas), como é gravado. */
export async function findAccountByEmail(
  email: string,
): Promise<AccountCredentials | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("accounts")
    .select("id, password, active")
    .eq("email", email)
    .maybeSingle<AccountCredentials>();

  if (error) {
    throw new Error(`Falha ao buscar a conta: ${error.code} ${error.message}`);
  }

  return data;
}

/** Dados exibíveis da conta: a senha nunca é selecionada. */
export async function findAccountById(
  id: string,
): Promise<AccountProfile | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("accounts")
    .select("id, first_name, last_name, email, active")
    .eq("id", id)
    .maybeSingle<AccountProfile>();

  if (error) {
    throw new Error(`Falha ao buscar a conta: ${error.code} ${error.message}`);
  }

  return data;
}
