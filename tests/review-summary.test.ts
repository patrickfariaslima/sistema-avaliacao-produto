import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getReviewSummary } from "@/server/ai/get-review-summary";

const mocks = vi.hoisted(() => ({
  generate: vi.fn(),
  saved: vi.fn(),
  upsert: vi.fn(),
}));

vi.mock("@/server/ai/review-summary-agent", () => ({
  reviewSummaryAgent: { generate: mocks.generate },
}));
vi.mock("@/server/supabase", () => ({
  getSupabaseAdmin: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: mocks.saved }) }),
      upsert: mocks.upsert,
    }),
  }),
}));

const reviews = [
  { score: 5, comment: "Ótimo", authorName: "Ana Silva" },
  { score: 2, comment: "Fraco", authorName: "Bia Souza" },
];

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("OPENAI_API_KEY", "teste");
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.saved.mockResolvedValue({ data: null, error: null });
  mocks.generate.mockResolvedValue({ text: " Resumo novo. " });
  mocks.upsert.mockResolvedValue({ error: null });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("getReviewSummary", () => {
  it("gera e salva, sem enviar o nome de quem avaliou", async () => {
    expect(await getReviewSummary("p1", reviews)).toBe("Resumo novo.");

    const [prompt] = mocks.generate.mock.calls[0];
    expect(prompt).toContain("Ótimo");
    expect(prompt).not.toContain("Ana Silva");
    expect(mocks.upsert.mock.calls[0][0]).toMatchObject({
      product_id: "p1",
      summary: "Resumo novo.",
      feedback_count: 2,
    });
  });

  it("reaproveita o resumo salvo se não há avaliação nova", async () => {
    mocks.saved.mockResolvedValue({
      data: { summary: "Salvo.", feedback_count: 2 },
      error: null,
    });

    expect(await getReviewSummary("p1", reviews)).toBe("Salvo.");
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("não chama a IA sem avaliações", async () => {
    expect(await getReviewSummary("p1", [])).toBeNull();
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("não chama a IA sem chave", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");

    expect(await getReviewSummary("p1", reviews)).toBeNull();
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("não chama a IA se não consegue ler o cache", async () => {
    mocks.saved.mockResolvedValue({ data: null, error: { message: "x" } });

    expect(await getReviewSummary("p1", reviews)).toBeNull();
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("não derruba a página quando a IA falha", async () => {
    mocks.generate.mockRejectedValue(new Error("fora do ar"));

    expect(await getReviewSummary("p1", reviews)).toBeNull();
  });
});
