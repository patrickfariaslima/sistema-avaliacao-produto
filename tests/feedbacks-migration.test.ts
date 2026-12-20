import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const db = new PGlite();
const insert = (id: string, score: number, comment = "bom") =>
  db.query(
    "insert into products_feedbacks (id, score, comment, created_by, product_id) values ($1, $2, $3, 'conta', 'produto')",
    [id, score, comment],
  );

describe("migração de products_feedbacks", () => {
  beforeAll(async () => {
    // Papéis que o Supabase já traz prontos.
    await db.exec(
      "create role anon; create role authenticated; create role service_role;",
    );

    for (const file of [
      "20261217000000_create_accounts.sql",
      "20261220000100_create_products.sql",
      "20261220000200_create_products_feedbacks.sql",
    ]) {
      await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
    }

    await db.exec(`
      insert into accounts (id, first_name, last_name, email, password)
      values ('conta', 'a', 'b', 'a@example.com', 'hash');
      insert into products (id, name, image_url, external_link)
      values ('produto', 'p', 'https://example.com/a.png', 'https://example.com');
    `);
  });

  it("aceita notas de 1 a 5", async () => {
    await insert("1", 1);
    await insert("5", 5);
  });

  it.each([0, 6])("recusa nota %i", async (score) => {
    await expect(insert(`nota-${score}`, score)).rejects.toMatchObject({
      code: "23514",
    });
  });

  it.each([
    ["em branco", "  "],
    ["longo", "a".repeat(1001)],
  ])("recusa comentário %s", async (_case, comment) => {
    await expect(insert("x", 3, comment)).rejects.toMatchObject({
      code: "23514",
    });
  });

  it.each(["anon", "authenticated"])("nega acesso a %s", async (role) => {
    await db.exec(`set role ${role}`);

    await expect(
      db.query("select * from products_feedbacks"),
    ).rejects.toMatchObject({ code: "42501" });
    await expect(insert("y", 3)).rejects.toMatchObject({ code: "42501" });
    await db.exec("reset role");
  });

  it("apaga as avaliações junto com o produto", async () => {
    await db.exec("delete from products where id = 'produto'");

    const { rows } = await db.query("select * from products_feedbacks");
    expect(rows).toHaveLength(0);
  });
});
