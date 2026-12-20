import { getSession } from "@/server/auth/session";
import { findActiveAuthor } from "@/server/feedbacks/find-active-author";
import { FeedbackForm } from "./feedback-form";
import { LoginPrompt } from "./login-prompt";

/** Formulário para quem está logado; convite para entrar para os demais. */
export async function FeedbackComposer({ productId }: { productId: string }) {
  const session = await getSession();
  const author = session && (await findActiveAuthor(session.accountId));

  return (
    <div className="mt-10">
      {author ? (
        <FeedbackForm key={productId} productId={productId} />
      ) : (
        <LoginPrompt />
      )}
    </div>
  );
}
