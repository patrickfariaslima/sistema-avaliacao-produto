import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const db = new PGlite();
const migrate = async (file: string) =>
  db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));

describe("migrações de products", () => {
  beforeAll(async () => {
    // Papéis e tabela de buckets que o Supabase já traz prontos.
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema storage;
      create table storage.buckets (
        id text primary key, name text not null, public boolean,
        file_size_limit bigint, allowed_mime_types text[]
      );
    `);
    await migrate("20261217000000_create_accounts.sql");
    await migrate("20261220000100_create_products.sql");
    await migrate("20261220000110_create_product_images_bucket.sql");
    await migrate("20261220000300_add_price_to_products.sql");
    await db.exec(
      "insert into products (id, name, image_url, external_link) values ('1', 'a', 'i', 'l')",
    );
  });

  it.each(["anon", "authenticated"])("nega acesso a %s", async (role) => {
    await db.exec(`set role ${role}`);

    await expect(db.query("select * from products")).rejects.toMatchObject({
      code: "42501",
    });
    await db.exec("reset role");
  });

  it("recusa preço negativo", async () => {
    await expect(
      db.query("update products set price = -1"),
    ).rejects.toMatchObject({ code: "23514" });
  });

  it("cria o bucket público com limite de 4 MB", async () => {
    const { rows } = await db.query(
      "select public, file_size_limit from storage.buckets where id = 'product-images'",
    );

    expect(rows).toEqual([{ public: true, file_size_limit: 4194304 }]);
  });
});
