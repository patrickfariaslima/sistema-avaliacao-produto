import { SignJWT } from "jose";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createSession,
  deleteSession,
  getSession,
} from "@/server/auth/session";

const jar = new Map<string, string>();
const set = vi.fn((name: string, value: string, _options: object) => {
  jar.set(name, value);
});

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = jar.get(name);
      return value === undefined ? undefined : { name, value };
    },
    set,
    delete: (name: string) => jar.delete(name),
  }),
}));

const secret = "segredo-de-teste-com-pelo-menos-32-bytes";

const sign = (key: string, expiration: string) =>
  new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject("conta-1")
    .setExpirationTime(expiration)
    .sign(new TextEncoder().encode(key));

describe("sessão", () => {
  beforeEach(() => {
    vi.stubEnv("SESSION_SECRET", secret);
    jar.clear();
    set.mockClear();
  });

  it("cria, lê e apaga a sessão", async () => {
    await createSession("conta-1");

    expect(set.mock.calls[0][2]).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      maxAge: 604800,
    });
    expect(await getSession()).toEqual({ accountId: "conta-1" });

    await deleteSession();

    expect(await getSession()).toBeNull();
  });

  it.each([
    ["inválido", async () => "nao-e-um-token"],
    ["assinado com outra chave", () => sign(`${secret}-outra`, "1h")],
    ["expirado", () => sign(secret, "-1s")],
  ])("ignora cookie %s", async (_case, token) => {
    jar.set("session", await token());

    expect(await getSession()).toBeNull();
  });

  it("falha claramente sem SESSION_SECRET", async () => {
    vi.stubEnv("SESSION_SECRET", "");

    await expect(createSession("conta-1")).rejects.toThrow("SESSION_SECRET");
  });
});
