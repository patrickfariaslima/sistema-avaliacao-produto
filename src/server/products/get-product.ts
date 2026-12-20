import "server-only";
import { getSupabaseAdmin } from "@/server/supabase";

export type Product = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string;
  externalLink: string;
  createdAt: string;
};

export type ProductRow = {
  id: string;
  name: string;
  description: string | null;
  image_url: string;
  external_link: string;
  created_at: string;
};

export const PRODUCT_COLUMNS =
  "id, name, description, image_url, external_link, created_at";

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    imageUrl: row.image_url,
    externalLink: row.external_link,
    createdAt: row.created_at,
  };
}

export async function getProductById(id: string): Promise<Product | null> {
  const { data, error } = await getSupabaseAdmin()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("id", id)
    .maybeSingle<ProductRow>();

  if (error) {
    throw new Error(`Falha ao ler o produto: ${error.code} ${error.message}`);
  }

  return data ? toProduct(data) : null;
}
