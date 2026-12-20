import bcrypt from "bcryptjs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST as signIn } from "@/app/api/v1/sign-in/route";
import { POST as signOut } from "@/app/api/v1/sign-out/route";
import { findAccountByEmail } from "@/server/accounts/repository";
import { getSession } from "@/server/auth/session";

vi.mock("@/server/accounts/repository", () => ({
  findAccountByEmail: vi.fn(),
}));

const jar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = jar.get(name);
      return value === undefined ? undefined : { name, value };
    },
    set: (name: string, value: string) => jar.set(name, value),
    delete: (name: string) => jar.delete(name),
  }),
}));

const valid = { email: " Ana@Example.com ", password: "senha-segura" };
const account = {
  id: "conta-1",
  password: bcrypt.hashSync("senha-segura", 4),
  active: true,
};

const post = (body: string) =>
  signIn(new Request("http://test/api/v1/sign-in", { method: "POST", body }));

const postSignOut = (headers?: HeadersInit) =>
  signOut(
    new Request("http://test/api/v1/sign-out", { method: "POST", headers }),
  );

beforeEach(() => {
  vi.stubEnv("SESSION_SECRET", "segredo-de-teste-com-pelo-menos-32-bytes");
  vi.mocked(findAccountByEmail).mockReset().mockResolvedValue(account);
  vi.restoreAllMocks();
  jar.clear();
});

describe("POST /api/v1/sign-in", () => {
  it("cria a sessão e responde com o id", async () => {
    const response = await post(JSON.stringify(valid));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: "conta-1" });
    expect(findAccountByEmail).toHaveBeenCalledWith("ana@example.com");
    expect(await getSession()).toEqual({ accountId: "conta-1" });
  });

  it.each([
    ["JSON inválido", "{"],
    ["corpo vazio", ""],
    ["null", "null"],
    ["campos vazios", JSON.stringify({ email: "", password: "" })],
    ["email inválido", JSON.stringify({ ...valid, email: "ana" })],
  ])("responde 400 para %s", async (_case, body) => {
    const response = await post(body);

    expect(response.status).toBe(400);
    expect(findAccountByEmail).not.toHaveBeenCalled();
    expect(jar.size).toBe(0);
  });

  it.each([
    ["email inexistente", null, valid.password],
    ["senha errada", account, "outra-senha"],
    ["conta inativa", { ...account, active: false }, valid.password],
  ])("responde o mesmo 401 para %s", async (_case, found, password) => {
    vi.mocked(findAccountByEmail).mockResolvedValue(found);
    const compare = vi.spyOn(bcrypt, "compare");

    const response = await post(JSON.stringify({ ...valid, password }));

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({
      message: "Email ou senha inválidos.",
    });
    // A comparação acontece mesmo sem conta, com um hash de custo real.
    expect(compare).toHaveBeenCalledOnce();
    expect(bcrypt.getRounds(compare.mock.calls[0][1])).toBe(found ? 4 : 12);
    expect(jar.size).toBe(0);
  });

  it("responde 500 sem expor o erro interno", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(findAccountByEmail).mockRejectedValue(new Error("segredo"));

    const response = await post(JSON.stringify(valid));

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("segredo");
    expect(jar.size).toBe(0);
  });
});

describe("POST /api/v1/sign-out", () => {
  it("apaga o cookie e volta para a home", async () => {
    await post(JSON.stringify(valid));

    const response = await postSignOut();

    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/");
    expect(await getSession()).toBeNull();
  });

  it("ignora o pedido vindo de outro site", async () => {
    await post(JSON.stringify(valid));

    const response = await postSignOut({ "sec-fetch-site": "cross-site" });

    expect(response.status).toBe(403);
    expect(await getSession()).toEqual({ accountId: "conta-1" });
  });
});
