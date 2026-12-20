import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/v1/products/[id]/feedbacks/route";
import { getSession } from "@/server/auth/session";
import { createFeedback } from "@/server/feedbacks/create-feedback";
import { findActiveAuthor } from "@/server/feedbacks/find-active-author";
import { getProductById } from "@/server/products/get-product";

vi.mock("@/server/auth/session", () => ({ getSession: vi.fn() }));
vi.mock("@/server/feedbacks/create-feedback", () => ({
  createFeedback: vi.fn(),
}));
vi.mock("@/server/feedbacks/find-active-author", () => ({
  findActiveAuthor: vi.fn(),
}));
vi.mock("@/server/products/get-product", () => ({ getProductById: vi.fn() }));

const valid = { score: 4, comment: " Muito bom " };

const post = (body: string, contentType = "application/json") =>
  POST(
    new Request("http://test/api/v1/products/produto-1/feedbacks", {
      method: "POST",
      headers: { "Content-Type": contentType },
      body,
    }),
    { params: Promise.resolve({ id: "produto-1" }) },
  );

describe("POST /api/v1/products/{id}/feedbacks", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getSession).mockResolvedValue({ accountId: "conta-1" });
    vi.mocked(findActiveAuthor).mockResolvedValue({
      first_name: "Ana",
      last_name: "Silva",
    });
    vi.mocked(getProductById).mockResolvedValue({
      id: "produto-1",
      name: "Produto",
      description: null,
      imageUrl: "https://example.com/a.png",
      externalLink: "https://example.com",
      price: null,
      createdAt: "2026-12-20T00:00:00Z",
    });
    vi.mocked(createFeedback).mockResolvedValue({ id: "avaliacao-1" });
  });

  it("cria com o autor da sessão e ignora o enviado no corpo", async () => {
    const response = await post(
      JSON.stringify({
        ...valid,
        created_by: "outra-conta",
        accountId: "outra-conta",
        productId: "outro-produto",
      }),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ id: "avaliacao-1" });
    expect(createFeedback).toHaveBeenCalledWith({
      score: 4,
      comment: "Muito bom",
      accountId: "conta-1",
      productId: "produto-1",
    });
  });

  it.each([
    ["JSON inválido", "{"],
    ["corpo vazio", ""],
    ["null", "null"],
    ["sem nota", JSON.stringify({ comment: "ok" })],
    ["nota 0", JSON.stringify({ ...valid, score: 0 })],
    ["nota 6", JSON.stringify({ ...valid, score: 6 })],
    ["nota quebrada", JSON.stringify({ ...valid, score: 4.5 })],
    ["nota em texto", JSON.stringify({ ...valid, score: "4" })],
    ["comentário em branco", JSON.stringify({ ...valid, comment: "  " })],
    [
      "comentário longo",
      JSON.stringify({ ...valid, comment: "a".repeat(1001) }),
    ],
  ])("responde 400 para %s", async (_case, body) => {
    expect((await post(body)).status).toBe(400);
    expect(createFeedback).not.toHaveBeenCalled();
  });

  it("responde 400 sem Content-Type JSON", async () => {
    const response = await post(JSON.stringify(valid), "text/plain");

    expect(response.status).toBe(400);
    expect(createFeedback).not.toHaveBeenCalled();
  });

  it("responde 401 sem sessão", async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    expect((await post(JSON.stringify(valid))).status).toBe(401);
    expect(createFeedback).not.toHaveBeenCalled();
  });

  it("responde 401 para conta inexistente ou inativa", async () => {
    vi.mocked(findActiveAuthor).mockResolvedValue(null);

    expect((await post(JSON.stringify(valid))).status).toBe(401);
    expect(createFeedback).not.toHaveBeenCalled();
  });

  it("responde 404 para produto inexistente", async () => {
    vi.mocked(getProductById).mockResolvedValue(null);

    expect((await post(JSON.stringify(valid))).status).toBe(404);
    expect(createFeedback).not.toHaveBeenCalled();
  });

  it("responde 500 sem expor o erro interno", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(createFeedback).mockRejectedValue(new Error("segredo"));

    const response = await post(JSON.stringify(valid));

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("segredo");
  });
});
