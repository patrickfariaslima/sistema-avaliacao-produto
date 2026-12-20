import { deleteSession } from "@/server/auth/session";

export async function POST(request: Request) {
  // Impede que outro site encerre a sessão da pessoa.
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ message: "Origem não permitida." }, { status: 403 });
  }

  await deleteSession();

  // O formulário do cabeçalho envia sem JavaScript: o 303 recarrega a home e
  // descarta o que o roteador guardou com a pessoa logada.
  return new Response(null, { status: 303, headers: { Location: "/" } });
}
