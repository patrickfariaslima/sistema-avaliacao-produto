import "server-only";
import { getSupabaseAdmin } from "@/server/supabase";

export type Author = { first_name: string; last_name: string };

/** Conta que pode avaliar: `null` se não existir ou estiver inativa. */
export async function findActiveAuthor(
  accountId: string,
): Promise<Author | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("accounts")
    // Nunca incluir email ou password.
    .select("first_name, last_name")
    .eq("id", accountId)
    .eq("active", true)
    .maybeSingle<Author>();

  if (error) {
    throw new Error(`Falha ao ler a conta: ${error.code} ${error.message}`);
  }

  return data;
}
