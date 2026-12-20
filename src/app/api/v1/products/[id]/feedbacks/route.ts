import { z } from "zod";
import { feedbackSchema } from "@/lib/validation/feedback";
import { getSession } from "@/server/auth/session";
import { createFeedback } from "@/server/feedbacks/create-feedback";
import { findActiveAuthor } from "@/server/feedbacks/find-active-author";
import { getProductById } from "@/server/products/get-product";

const failure = (status: number, message: string) =>
  Response.json({ message }, { status });

// Exigir JSON impede que um formulário de outro site publique pela pessoa.
const isJson = (request: Request) =>
  request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() ===
  "application/json";

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/v1/products/[id]/feedbacks">,
) {
  // Fora do `try`: as exceções do Next precisam chegar até ele.
  const session = await getSession();
  const loginRequired = () => failure(401, "Entre na sua conta para avaliar.");
  if (!session) return loginRequired();

  try {
    if (!(await findActiveAuthor(session.accountId))) return loginRequired();

    const body: unknown = isJson(request)
      ? await request.json().catch(() => undefined)
      : undefined;
    const parsed = feedbackSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        {
          message: "Dados inválidos.",
          fieldErrors: z.flattenError(parsed.error).fieldErrors,
        },
        { status: 400 },
      );
    }

    const { id: productId } = await params;

    if (!(await getProductById(productId))) {
      return failure(404, "Produto não encontrado.");
    }

    const feedback = await createFeedback({
      ...parsed.data,
      productId,
      accountId: session.accountId,
    });

    return Response.json(feedback, { status: 201 });
  } catch (error) {
    console.error(error);
    return failure(
      500,
      "Não foi possível publicar a avaliação. Tente novamente.",
    );
  }
}
