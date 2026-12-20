import { Suspense } from "react";
import { ProductList } from "@/components/products/product-list";
import { ProductListSkeleton } from "@/components/products/product-list-skeleton";

export default function HomePage() {
  return (
    <>
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        Produtos
      </h1>

      <div className="mt-8 sm:mt-10">
        <Suspense fallback={<ProductListSkeleton />}>
          <ProductList />
        </Suspense>
      </div>
    </>
  );
}
