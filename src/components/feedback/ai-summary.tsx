import { SparklesIcon } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { getReviewSummary } from "@/server/ai/get-review-summary";
import {
  type Feedback,
  getProductFeedbacks,
} from "@/server/feedbacks/list-feedbacks";

export async function AiSummary({ productId }: { productId: string }) {
  // O resumo depende do momento da visita: nunca é gerado no prerender.
  await connection();
  const feedbacks = await getProductFeedbacks(productId);
  if (feedbacks.length === 0) return null;

  return (
    // A chave faz uma avaliação nova mostrar o carregamento em vez de segurar
    // a atualização da lista até o resumo ficar pronto.
    <Suspense
      key={feedbacks.length}
      fallback={<Panel>Lendo as avaliações…</Panel>}
    >
      <Summary productId={productId} feedbacks={feedbacks} />
    </Suspense>
  );
}

async function Summary({
  productId,
  feedbacks,
}: {
  productId: string;
  feedbacks: Feedback[];
}) {
  const summary = await getReviewSummary(productId, feedbacks);
  if (!summary) return null;

  return <Panel>{summary}</Panel>;
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <section
      aria-labelledby="ai-summary-title"
      className="mt-12 max-w-2xl rounded-xl bg-primary p-6 text-primary-foreground sm:p-8"
    >
      <h2
        id="ai-summary-title"
        className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight"
      >
        <SparklesIcon className="size-5 text-highlight" aria-hidden />
        Resumo gerado por IA
      </h2>
      <p className="mt-3 text-lg leading-relaxed wrap-break-word">{children}</p>
      <p className="mt-4 text-sm text-primary-foreground/80">
        Feito a partir das avaliações abaixo. Pode conter erros.
      </p>
    </section>
  );
}
