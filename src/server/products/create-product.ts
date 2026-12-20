import "server-only";
import { nanoid } from "nanoid";
import {
  type CreateProductFromJsonInput,
  type CreateProductInput,
  PRODUCT_IMAGE_EXTENSIONS,
  type ProductImageType,
} from "@/lib/validation/product";
import { getSupabaseAdmin } from "@/server/supabase";
import {
  PRODUCT_COLUMNS,
  type Product,
  type ProductRow,
  toProduct,
} from "./get-product";

const BUCKET = "product-images";

function insertProduct(row: {
  id: string;
  name: string;
  description: string | null;
  external_link: string;
  image_url: string;
  price?: number | null;
}) {
  return getSupabaseAdmin()
    .from("products")
    .insert(row)
    .select(PRODUCT_COLUMNS)
    .single<ProductRow>();
}

/** A imagem fica onde está: o servidor não baixa o endereço recebido. */
export async function createProductFromUrl({
  name,
  link,
  image,
  price,
}: CreateProductFromJsonInput): Promise<Product> {
  const { data, error } = await insertProduct({
    id: nanoid(),
    name,
    description: null,
    external_link: link,
    image_url: image,
    price,
  });

  if (error) {
    throw new Error(
      `Falha ao inserir o produto: ${error.code} ${error.message}`,
    );
  }

  return toProduct(data);
}

export async function createProduct({
  name,
  description,
  external_link,
  image,
}: CreateProductInput): Promise<Product> {
  const supabase = getSupabaseAdmin();
  const bucket = supabase.storage.from(BUCKET);
  const id = nanoid();
  const type = image.type as ProductImageType;
  const path = `${id}.${PRODUCT_IMAGE_EXTENSIONS[type]}`;

  const upload = await bucket.upload(path, image, {
    contentType: type,
    // O nome é único e o arquivo nunca é sobrescrito.
    cacheControl: "31536000",
  });

  if (upload.error) {
    throw new Error(`Falha ao enviar a imagem: ${upload.error.message}`);
  }

  const { data, error } = await insertProduct({
    id,
    name,
    description,
    external_link,
    image_url: bucket.getPublicUrl(path).data.publicUrl,
  });

  if (error) {
    const removal = await bucket.remove([path]);
    if (removal.error) {
      console.error(`Imagem órfã no bucket: ${path}`, removal.error.message);
    }
    throw new Error(
      `Falha ao inserir o produto: ${error.code} ${error.message}`,
    );
  }

  return toProduct(data);
}
