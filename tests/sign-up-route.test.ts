import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/v1/sign-up/route";
import { EmailAlreadyRegisteredError } from "@/server/accounts/errors";
import { insertAccount } from "@/server/accounts/repository";

vi.mock("@/server/accounts/repository", () => ({ insertAccount: vi.fn() }));

const valid = {
  firstName: " Ana ",
  lastName: "Silva",
  email: " Ana@Example.com ",
  password: "senha-segura",
  confirmPassword: "senha-segura",
};

const post = (body: string) =>
  POST(new Request("http://test/api/v1/sign-up", { method: "POST", body }));

describe("POST /api/v1/sign-up", () => {
  beforeEach(() => {
    vi.mocked(insertAccount).mockReset();
  });

  it("cria a conta com dados normalizados e senha em hash", async () => {
    const response = await post(JSON.stringify(valid));
    const [account] = vi.mocked(insertAccount).mock.calls[0];

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: account.id });
    expect(account).toMatchObject({
      first_name: "Ana",
      last_name: "Silva",
      email: "ana@example.com",
    });
    expect(account.password).not.toBe(valid.password);
    expect(await bcrypt.compare(valid.password, account.password)).toBe(true);
  });

  it.each([
    ["JSON inválido", "{"],
    ["corpo vazio", ""],
    ["null", "null"],
    ["email inválido", JSON.stringify({ ...valid, email: "ana" })],
    [
      "senha curta",
      JSON.stringify({ ...valid, password: "1", confirmPassword: "1" }),
    ],
    [
      "senha acima de 72 bytes",
      JSON.stringify({
        ...valid,
        password: "á".repeat(37),
        confirmPassword: "á".repeat(37),
      }),
    ],
    [
      "senhas diferentes",
      JSON.stringify({ ...valid, confirmPassword: "outra-senha" }),
    ],
    ["nome em branco", JSON.stringify({ ...valid, firstName: "  " })],
  ])("responde 400 para %s", async (_case, body) => {
    const response = await post(body);

    expect(response.status).toBe(400);
    expect(insertAccount).not.toHaveBeenCalled();
  });

  it("responde 409 para email já cadastrado", async () => {
    vi.mocked(insertAccount).mockRejectedValue(
      new EmailAlreadyRegisteredError(),
    );

    expect((await post(JSON.stringify(valid))).status).toBe(409);
  });

  it("responde 500 sem expor o erro interno", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(insertAccount).mockRejectedValue(new Error("segredo"));

    const response = await post(JSON.stringify(valid));

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("segredo");
  });
});
