import "server-only";
import { cache } from "react";
import { getSupabaseAdmin } from "@/server/supabase";
import type { Author } from "./find-active-author";

export type Feedback = {
  id: string;
  score: number;
  comment: string;
  createdAt: string;
  authorName: string;
};

type FeedbackRow = {
  id: string;
  score: number;
  comment: string;
  created_at: string;
  author: Author;
};

// O Supabase limita quantas linhas devolve por consulta.
const BATCH_SIZE = 1000;

/** Todas as avaliações do produto, da mais recente para a mais antiga. */
export async function listFeedbacks(productId: string): Promise<Feedback[]> {
  const supabase = getSupabaseAdmin();
  const rows: FeedbackRow[] = [];
  let total = 0;

  do {
    const { data, count, error } = await supabase
      .from("products_feedbacks")
      .select(
        "id, score, comment, created_at, author:accounts!inner(first_name, last_name)",
        { count: "exact" },
      )
      .eq("product_id", productId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(rows.length, rows.length + BATCH_SIZE - 1)
      .overrideTypes<FeedbackRow[], { merge: false }>();

    if (error) {
      throw new Error(
        `Falha ao listar as avaliações: ${error.code} ${error.message}`,
      );
    }

    if (data.length === 0) break;
    rows.push(...data);
    total = count ?? 0;
  } while (rows.length < total);

  return rows.map((row) => ({
    id: row.id,
    score: row.score,
    comment: row.comment,
    createdAt: row.created_at,
    authorName: `${row.author.first_name} ${row.author.last_name}`,
  }));
}

/** Uma consulta por requisição, compartilhada entre a lista e o resumo. */
export const getProductFeedbacks = cache(listFeedbacks);
