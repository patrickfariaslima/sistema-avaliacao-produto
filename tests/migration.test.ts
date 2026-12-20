import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const db = new PGlite();
const insert = (id: string, email: string) =>
  db.query(
    "insert into accounts (id, first_name, last_name, email, password) values ($1, 'a', 'b', $2, 'hash')",
    [id, email],
  );

describe("migração de accounts", () => {
  beforeAll(async () => {
    // Papéis que o Supabase já traz prontos.
    await db.exec(
      "create role anon; create role authenticated; create role service_role;",
    );
    await db.exec(
      await readFile(
        "supabase/migrations/20261217000000_create_accounts.sql",
        "utf8",
      ),
    );
  });

  it("recusa email repetido, ignorando maiúsculas", async () => {
    await insert("1", "ana@example.com");

    await expect(insert("2", "ANA@example.com")).rejects.toMatchObject({
      code: "23505",
    });
  });

  it("nega acesso aos papéis públicos", async () => {
    await db.exec("set role anon");

    await expect(db.query("select * from accounts")).rejects.toMatchObject({
      code: "42501",
    });
    await db.exec("reset role");
  });
});
