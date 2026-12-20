import { createHash, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import {
  createProductFromJsonSchema,
  createProductSchema,
  listProductsSchema,
} from "@/lib/validation/product";
import {
  createProduct,
  createProductFromUrl,
} from "@/server/products/create-product";
import {
  InvalidCursorError,
  listProducts,
} from "@/server/products/list-products";

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Sem `ADMIN_API_KEY` definida, ninguém cadastra. */
function isAdmin(request: Request) {
  const expected = process.env.ADMIN_API_KEY;
  const received = request.headers.get("x-admin-key");

  if (!expected || !received) return false;
  return timingSafeEqual(digest(received), digest(expected));
}

function invalid(error: z.ZodError) {
  return Response.json(
    {
      message: "Dados inválidos.",
      fieldErrors: z.flattenError(error).fieldErrors,
    },
    { status: 400 },
  );
}

export async function GET(request: Request) {
  // Fora do `try`: no prerender, o Next interrompe a leitura da URL com um erro.
  const { searchParams } = new URL(request.url);
  const parsed = listProductsSchema.safeParse(Object.fromEntries(searchParams));

  if (!parsed.success) return invalid(parsed.error);

  try {
    return Response.json(await listProducts(parsed.data));
  } catch (error) {
    if (error instanceof InvalidCursorError) {
      return Response.json({ message: error.message }, { status: 400 });
    }

    console.error(error);
    return Response.json(
      { message: "Não foi possível carregar os produtos. Tente novamente." },
      { status: 500 },
    );
  }
}

function creationFailed(error: unknown) {
  console.error(error);
  return Response.json(
    { message: "Não foi possível cadastrar o produto. Tente novamente." },
    { status: 500 },
  );
}

/** Público por decisão do projeto, por enquanto: não exige chave. */
async function createFromJson(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const parsed = createProductFromJsonSchema.safeParse(body);

  if (!parsed.success) return invalid(parsed.error);

  try {
    return Response.json(await createProductFromUrl(parsed.data), {
      status: 201,
    });
  } catch (error) {
    return creationFailed(error);
  }
}

export async function POST(request: Request) {
  const type = request.headers.get("content-type")?.split(";")[0].trim();
  if (type?.toLowerCase() === "application/json") {
    return createFromJson(request);
  }

  // O upload de arquivo grava no Storage e continua exigindo a chave.
  if (!isAdmin(request)) {
    return Response.json({ message: "Não autorizado." }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);

  if (!form) {
    return Response.json(
      { message: "Envie os dados como multipart/form-data." },
      { status: 400 },
    );
  }

  const parsed = createProductSchema.safeParse(Object.fromEntries(form));

  if (!parsed.success) return invalid(parsed.error);

  try {
    return Response.json(await createProduct(parsed.data), { status: 201 });
  } catch (error) {
    return creationFailed(error);
  }
}
