import "server-only";
import { nanoid } from "nanoid";
import type { FeedbackInput } from "@/lib/validation/feedback";
import { getSupabaseAdmin } from "@/server/supabase";

export async function createFeedback(
  input: FeedbackInput & { productId: string; accountId: string },
) {
  const id = nanoid();

  const { error } = await getSupabaseAdmin().from("products_feedbacks").insert({
    id,
    score: input.score,
    comment: input.comment,
    created_by: input.accountId,
    product_id: input.productId,
  });

  if (error) {
    throw new Error(
      `Falha ao inserir a avaliação: ${error.code} ${error.message}`,
    );
  }

  return { id };
}
