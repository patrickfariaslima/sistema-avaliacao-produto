import "server-only";
import { getSupabaseAdmin } from "@/server/supabase";
import { reviewSummaryAgent } from "./review-summary-agent";

const TIMEOUT_MS = 20_000;

type Review = { score: number; comment: string };

/**
 * Devolve o resumo salvo enquanto a quantidade de avaliações não muda; senão,
 * gera outro. Qualquer falha é registrada e não derruba a página.
 */
export async function getReviewSummary(
  productId: string,
  reviews: Review[],
): Promise<string | null> {
  if (reviews.length === 0) return null;

  try {
    const table = () => getSupabaseAdmin().from("product_ai_summaries");
    const { data: saved, error } = await table()
      .select("summary, feedback_count")
      .eq("product_id", productId)
      .maybeSingle<{ summary: string; feedback_count: number }>();

    // Sem onde salvar, não gera: cada visita seria uma chamada paga.
    if (error) throw new Error(`Falha ao ler o resumo: ${error.message}`);
    if (saved?.feedback_count === reviews.length) return saved.summary;
    if (!process.env.OPENAI_API_KEY) return saved?.summary ?? null;

    // Só nota e comentário saem para a OpenAI: sem nome, email ou id.
    const payload = reviews.map(({ score, comment }) => ({ score, comment }));
    const { text } = await reviewSummaryAgent.generate(
      `Avaliações (nota de 1 a 5):\n${JSON.stringify(payload)}`,
      { abortSignal: AbortSignal.timeout(TIMEOUT_MS) },
    );
    const summary = text.trim();
    if (!summary) return saved?.summary ?? null;

    const stored = await table().upsert({
      product_id: productId,
      summary,
      feedback_count: reviews.length,
      generated_at: new Date().toISOString(),
    });
    if (stored.error) {
      console.error(`Falha ao salvar o resumo: ${stored.error.message}`);
    }

    return summary;
  } catch (error) {
    console.error(error);
    return null;
  }
}
