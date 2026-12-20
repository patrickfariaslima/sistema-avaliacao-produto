import { z } from "zod";

export const PRODUCTS_PAGE_SIZE = 12;
export const PRODUCTS_MAX_PAGE_SIZE = 48;
// A Vercel recusa corpos acima de ~4,5 MB; a folga cobre os campos de texto.
export const PRODUCT_IMAGE_MAX_BYTES = 4 * 1024 * 1024;
export const PRODUCT_IMAGE_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export type ProductImageType = keyof typeof PRODUCT_IMAGE_EXTENSIONS;

export const listProductsSchema = z.object({
  // Id (nanoid) do último item recebido.
  cursor: z
    .string()
    .regex(/^[A-Za-z0-9_-]{1,64}$/, "Cursor inválido.")
    .optional(),
  limit: z.coerce
    .number("Limite inválido.")
    .int("Limite inválido.")
    .min(1, "Limite inválido.")
    .max(PRODUCTS_MAX_PAGE_SIZE, "Limite inválido.")
    .default(PRODUCTS_PAGE_SIZE),
});

export const createProductSchema = z.object({
  name: z
    .string("Informe o nome.")
    .trim()
    .min(1, "Informe o nome.")
    .max(500, "O nome deve ter no máximo 500 caracteres."),
  description: z
    .string("Descrição inválida.")
    .trim()
    .max(2000, "A descrição deve ter no máximo 2000 caracteres.")
    .optional()
    .transform((value) => value || null),
  external_link: z
    .string("Informe o link.")
    .trim()
    .max(2048, "Link muito longo.")
    // Só http(s): bloqueia links `javascript:` e `data:`.
    .pipe(
      z.url({
        protocol: /^https?$/,
        error: "Informe um link http ou https válido.",
      }),
    ),
  image: z
    .file("Envie a imagem.")
    .min(1, "A imagem está vazia.")
    .max(PRODUCT_IMAGE_MAX_BYTES, "A imagem deve ter no máximo 4 MB.")
    .mime(
      Object.keys(PRODUCT_IMAGE_EXTENSIONS) as ProductImageType[],
      "A imagem deve ser JPEG, PNG ou WebP.",
    ),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

/** Corpo JSON: a imagem é o endereço de um arquivo já hospedado. */
export const createProductFromJsonSchema = z.object(
  {
    name: createProductSchema.shape.name,
    link: createProductSchema.shape.external_link,
    // Número, sem aspas nem símbolo de moeda. Pode faltar ou vir `null`.
    price: z
      .number("O preço deve ser um número.")
      .min(0, "O preço não pode ser negativo.")
      .max(9_999_999_999.99, "Preço alto demais.")
      .nullish()
      .transform((value) => value ?? null),
    image: z
      .string("Informe o endereço da imagem.")
      .trim()
      .max(2048, "Endereço da imagem muito longo.")
      .pipe(
        z.url({
          protocol: /^https?$/,
          error: "A imagem deve ser um endereço http ou https válido.",
        }),
      ),
  },
  "Envie um objeto JSON.",
);

export type CreateProductFromJsonInput = z.infer<
  typeof createProductFromJsonSchema
>;
