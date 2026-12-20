import { RatingBars } from "@/components/rating/rating-bars";
import { getProductFeedbacks } from "@/server/feedbacks/list-feedbacks";

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "America/Sao_Paulo",
});

export async function FeedbackList({ productId }: { productId: string }) {
  const feedbacks = await getProductFeedbacks(productId);

  if (feedbacks.length === 0) {
    return (
      <p className="mt-4 text-muted-foreground">
        Ainda não há avaliações. Seja a primeira pessoa a avaliar este produto.
      </p>
    );
  }

  return (
    <ul className="mt-2 divide-y">
      {feedbacks.map((feedback) => (
        <li key={feedback.id} className="py-6 wrap-break-word">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <RatingBars score={feedback.score} />
            <h3 className="font-semibold">{feedback.authorName}</h3>
            <time
              dateTime={feedback.createdAt}
              className="text-sm text-muted-foreground"
            >
              {dateFormat.format(new Date(feedback.createdAt))}
            </time>
          </div>
          <p className="mt-2 leading-relaxed whitespace-pre-line">
            {feedback.comment}
          </p>
        </li>
      ))}
    </ul>
  );
}
