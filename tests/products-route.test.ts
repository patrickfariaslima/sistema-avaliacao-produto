import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/v1/products/route";

const mocks = vi.hoisted(() => {
  const list = {
    or: vi.fn(),
    order: vi.fn(),
    limit: vi.fn(),
    overrideTypes: vi.fn(),
  };
  const cursorRow = vi.fn();
  const inserted = vi.fn();
  const insert = vi.fn();
  const bucket = {
    upload: vi.fn(),
    remove: vi.fn(),
    getPublicUrl: vi.fn(),
  };
  const from = () => ({
    select: (columns: string) =>
      columns === "created_at"
        ? { eq: () => ({ maybeSingle: cursorRow }) }
        : list,
    insert: (row: unknown) => {
      insert(row);
      return { select: () => ({ single: inserted }) };
    },
  });

  return { list, cursorRow, inserted, insert, bucket, from };
});

vi.mock("@/server/supabase", () => ({
  getSupabaseAdmin: () => ({
    from: mocks.from,
    storage: { from: () => mocks.bucket },
  }),
}));

const row = (id: string) => ({
  id,
  name: `Produto ${id}`,
  description: null,
  image_url: `https://x.supabase.co/${id}.png`,
  external_link: "https://example.com",
  price: null,
  created_at: "2026-12-20T10:00:00.123456+00:00",
});

const get = (query = "") =>
  GET(new Request(`http://test/api/v1/products${query}`));

const image = (type = "image/png", size = 8) =>
  new File([new Uint8Array(size)], "foto", { type });

const post = (
  fields: Record<string, string | File | undefined> = {},
  key: string | null = "chave-admin",
) => {
  const body = new FormData();
  const values = {
    name: " Fone ",
    external_link: "https://example.com/fone",
    image: image(),
    ...fields,
  };
  for (const [name, value] of Object.entries(values)) {
    if (value !== undefined) body.append(name, value);
  }

  return POST(
    new Request("http://test/api/v1/products", {
      method: "POST",
      body,
      headers: key === null ? {} : { "x-admin-key": key },
    }),
  );
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("ADMIN_API_KEY", "chave-admin");
  mocks.list.or.mockReturnValue(mocks.list);
  mocks.list.order.mockReturnValue(mocks.list);
  mocks.list.limit.mockReturnValue(mocks.list);
  mocks.list.overrideTypes.mockResolvedValue({ data: [], error: null });
  mocks.bucket.upload.mockResolvedValue({ error: null });
  mocks.bucket.remove.mockResolvedValue({ error: null });
  mocks.bucket.getPublicUrl.mockImplementation((path: string) => ({
    data: { publicUrl: `https://x.supabase.co/${path}` },
  }));
  mocks.inserted.mockResolvedValue({ data: row("novo"), error: null });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("GET /api/v1/products", () => {
  it("devolve lista vazia sem próxima página", async () => {
    const response = await get();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [], nextCursor: null });
    expect(mocks.list.limit).toHaveBeenCalledWith(13);
    expect(mocks.list.or).not.toHaveBeenCalled();
  });

  it("usa o id do último item como próximo cursor", async () => {
    mocks.list.overrideTypes.mockResolvedValue({
      data: [row("c"), row("b"), row("a")],
      error: null,
    });

    const body = await (await get("?limit=2")).json();

    expect(body.items.map((item: { id: string }) => item.id)).toEqual([
      "c",
      "b",
    ]);
    expect(body.nextCursor).toBe("b");
    expect(mocks.list.order.mock.calls).toEqual([
      ["created_at", { ascending: false }],
      ["id", { ascending: false }],
    ]);
  });

  it("filtra a partir do cursor sem perder os microssegundos", async () => {
    const createdAt = "2026-12-20T10:00:00.123456+00:00";
    mocks.cursorRow.mockResolvedValue({
      data: { created_at: createdAt },
      error: null,
    });
    mocks.list.overrideTypes.mockResolvedValue({
      data: [row("a")],
      error: null,
    });

    const response = await get("?cursor=-V1_abc&limit=2");

    expect((await response.json()).nextCursor).toBeNull();
    expect(mocks.list.or).toHaveBeenCalledWith(
      `created_at.lt."${createdAt}",and(created_at.eq."${createdAt}",id.lt."-V1_abc")`,
    );
  });

  it("responde 400 para cursor inexistente", async () => {
    mocks.cursorRow.mockResolvedValue({ data: null, error: null });

    expect((await get("?cursor=nao-existe")).status).toBe(400);
  });

  it.each([
    "?cursor=",
    "?cursor=a%22),id.gt.(",
    `?cursor=${"a".repeat(65)}`,
    "?limit=0",
    "?limit=49",
    "?limit=1.5",
    "?limit=abc",
  ])("responde 400 para %s", async (query) => {
    expect((await get(query)).status).toBe(400);
    expect(mocks.cursorRow).not.toHaveBeenCalled();
    expect(mocks.list.limit).not.toHaveBeenCalled();
  });

  it("responde 500 sem expor o erro interno", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.list.overrideTypes.mockResolvedValue({
      data: null,
      error: { code: "X", message: "segredo" },
    });

    const response = await get();

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("segredo");
  });
});

describe("POST /api/v1/products", () => {
  it("envia a imagem, grava o produto e responde 201", async () => {
    const response = await post();
    const [inserted] = mocks.insert.mock.calls[0];

    expect(response.status).toBe(201);
    expect((await response.json()).id).toBe("novo");
    expect(inserted).toMatchObject({
      name: "Fone",
      description: null,
      external_link: "https://example.com/fone",
      image_url: `https://x.supabase.co/${inserted.id}.png`,
    });
    expect(mocks.bucket.upload.mock.calls[0][0]).toBe(`${inserted.id}.png`);
  });

  it.each([null, "errada"])("responde 401 com a chave %s", async (key) => {
    expect((await post({}, key)).status).toBe(401);
    expect(mocks.bucket.upload).not.toHaveBeenCalled();
  });

  it("responde 401 quando a chave não está configurada", async () => {
    vi.stubEnv("ADMIN_API_KEY", "");

    expect((await post()).status).toBe(401);
  });

  it.each([
    ["sem nome", { name: undefined }],
    ["nome em branco", { name: "  " }],
    ["sem link", { external_link: undefined }],
    ["link javascript", { external_link: "javascript:alert(1)" }],
    ["link ftp", { external_link: "ftp://example.com" }],
    ["sem imagem", { image: undefined }],
    ["imagem como texto", { image: "foto.png" }],
    ["tipo recusado", { image: image("image/svg+xml") }],
    ["imagem vazia", { image: image("image/png", 0) }],
    ["imagem grande", { image: image("image/png", 4 * 1024 * 1024 + 1) }],
  ])("responde 400 para %s", async (_case, fields) => {
    expect((await post(fields)).status).toBe(400);
    expect(mocks.bucket.upload).not.toHaveBeenCalled();
  });

  it("responde 400 para corpo que não é multipart", async () => {
    const response = await POST(
      new Request("http://test/api/v1/products", {
        method: "POST",
        body: "{}",
        headers: { "x-admin-key": "chave-admin" },
      }),
    );

    expect(response.status).toBe(400);
  });

  it("apaga a imagem quando a inserção falha", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.inserted.mockResolvedValue({
      data: null,
      error: { code: "X", message: "segredo" },
    });

    const response = await post();
    const [path] = mocks.bucket.upload.mock.calls[0];

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("segredo");
    expect(mocks.bucket.remove).toHaveBeenCalledWith([path]);
  });
});

describe("POST /api/v1/products com JSON", () => {
  const valid = {
    name: " Fone ",
    link: "https://example.com/fone",
    image: "https://example.com/fone.jpg",
    price: 199.9,
  };
  const postJson = (body: unknown) =>
    POST(
      new Request("http://test/api/v1/products", {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "content-type": "application/json; charset=utf-8" },
      }),
    );

  it("cadastra sem chave, gravando os endereços recebidos", async () => {
    const response = await postJson(valid);

    expect(response.status).toBe(201);
    expect(mocks.insert.mock.calls[0][0]).toMatchObject({
      name: "Fone",
      description: null,
      external_link: valid.link,
      image_url: valid.image,
      price: 199.9,
    });
    expect(mocks.bucket.upload).not.toHaveBeenCalled();
  });

  it.each([
    ["null", null],
    ["sem nome", { ...valid, name: undefined }],
    ["nome acima de 500", { ...valid, name: "a".repeat(501) }],
    ["sem link", { ...valid, link: undefined }],
    ["link javascript", { ...valid, link: "javascript:alert(1)" }],
    ["sem imagem", { ...valid, image: undefined }],
    ["preço como texto", { ...valid, price: "199,90" }],
    ["preço negativo", { ...valid, price: -1 }],
    ["imagem data:", { ...valid, image: "data:image/png;base64,AA==" }],
  ])("responde 400 para %s", async (_case, body) => {
    expect((await postJson(body)).status).toBe(400);
    expect(mocks.insert).not.toHaveBeenCalled();
  });
});
