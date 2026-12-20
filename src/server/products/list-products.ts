import "server-only";
import { getSupabaseAdmin } from "@/server/supabase";
import {
  PRODUCT_COLUMNS,
  type Product,
  type ProductRow,
  toProduct,
} from "./get-product";

export type ProductPage = {
  items: Product[];
  nextCursor: string | null;
};

export class InvalidCursorError extends Error {
  constructor() {
    super("Cursor inválido.");
    this.name = "InvalidCursorError";
  }
}

/**
 * O `created_at` volta como texto e é devolvido assim ao banco: um `Date`
 * cortaria os microssegundos e repetiria ou pularia itens.
 */
async function getCursorCreatedAt(id: string): Promise<string> {
  const { data, error } = await getSupabaseAdmin()
    .from("products")
    .select("created_at")
    .eq("id", id)
    .maybeSingle<{ created_at: string }>();

  if (error) {
    throw new Error(`Falha ao ler o cursor: ${error.code} ${error.message}`);
  }
  if (!data) throw new InvalidCursorError();

  return data.created_at;
}

/** `cursor` é o id do último item já entregue, validado antes da chamada. */
export async function listProducts({
  cursor,
  limit,
}: {
  cursor?: string;
  limit: number;
}): Promise<ProductPage> {
  const createdAt = cursor ? await getCursorCreatedAt(cursor) : null;

  let query = getSupabaseAdmin().from("products").select(PRODUCT_COLUMNS);

  if (createdAt) {
    // Aspas: o PostgREST trata `.`, `:`, `,` e parênteses como sintaxe.
    query = query.or(
      `created_at.lt."${createdAt}",and(created_at.eq."${createdAt}",id.lt."${cursor}")`,
    );
  }

  const { data, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    // Um a mais, só para saber se existe próxima página.
    .limit(limit + 1)
    .overrideTypes<ProductRow[], { merge: false }>();

  if (error) {
    throw new Error(
      `Falha ao listar os produtos: ${error.code} ${error.message}`,
    );
  }

  const items = data.slice(0, limit).map(toProduct);

  return {
    items,
    nextCursor: data.length > limit ? (items.at(-1)?.id ?? null) : null,
  };
}
