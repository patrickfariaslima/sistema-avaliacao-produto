"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { ProductPage } from "@/server/products/list-products";
import { ProductItem } from "./product-item";
import { ProductListMessage } from "./product-list-message";
import { ProductListSkeleton } from "./product-list-skeleton";

async function fetchProducts(
  cursor: string | null,
  signal: AbortSignal,
): Promise<ProductPage> {
  const query = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  const response = await fetch(`/api/v1/products${query}`, { signal });

  if (!response.ok) {
    throw new Error(`Falha ao carregar os produtos (${response.status}).`);
  }
  return response.json();
}

export function ProductList() {
  const {
    data,
    isPending,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["products"],
    queryFn: ({ pageParam, signal }) => fetchProducts(pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    staleTime: 60_000,
    retry: 1,
  });
  const sentinel = useRef<HTMLDivElement>(null);
  // Depois de uma falha, só o botão tenta de novo.
  const autoLoad = hasNextPage && !isFetching && !isFetchNextPageError;

  useEffect(() => {
    const node = sentinel.current;
    if (!node || !autoLoad) return;

    // Recriado a cada página: se o fim continuar visível, carrega a próxima.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [autoLoad, fetchNextPage]);

  if (isPending) return <ProductListSkeleton />;

  if (!data) {
    return (
      <ProductListMessage
        title="Os produtos não carregaram"
        description="Confira sua conexão e tente novamente."
        onRetry={() => refetch()}
      />
    );
  }

  const products = data.pages.flatMap((page) => page.items);

  if (products.length === 0) {
    return (
      <ProductListMessage
        title="Ainda não há produtos"
        description="Assim que um produto for cadastrado, ele aparece aqui."
      />
    );
  }

  return (
    <>
      <ul className="grid gap-x-12 lg:grid-cols-2">
        {products.map((product, index) => (
          <li key={product.id}>
            <ProductItem product={product} eager={index < 2} />
          </li>
        ))}
      </ul>

      <div ref={sentinel} className="border-t pt-6">
        {isFetchNextPageError && (
          <p role="alert" className="mb-3 text-destructive">
            Não foi possível carregar mais produtos.
          </p>
        )}
        {hasNextPage ? (
          <Button
            variant="outline"
            size="lg"
            disabled={isFetching}
            onClick={() => fetchNextPage()}
          >
            {isFetchingNextPage
              ? "Carregando..."
              : isFetchNextPageError
                ? "Tentar novamente"
                : "Carregar mais"}
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">
            Você viu todos os produtos.
          </p>
        )}
      </div>
    </>
  );
}
