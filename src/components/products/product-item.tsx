import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/server/products/get-product";

export function ProductItem({
  product,
  eager,
}: {
  product: Product;
  eager: boolean;
}) {
  const href = `/products/${product.id}`;

  return (
    <article className="grid h-full content-start gap-4 border-t py-6 sm:grid-cols-[2fr_3fr] sm:gap-6">
      {/* Atalho para o mouse; o nome é o link para teclado e leitor de tela. */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[4/3] self-start overflow-hidden rounded-lg bg-muted"
      >
        <Image
          src={product.imageUrl}
          alt=""
          fill
          unoptimized
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 1024px) 200px, (min-width: 640px) 40vw, 100vw"
          className="object-cover"
        />
      </Link>

      <div className="min-w-0 wrap-anywhere">
        <h2 className="line-clamp-3 font-display text-2xl leading-tight font-semibold tracking-tight">
          <Link
            href={href}
            className="rounded-sm underline-offset-4 hover:text-primary hover:underline"
          >
            {product.name}
          </Link>
        </h2>
        {product.description && (
          <p className="mt-2 line-clamp-2 leading-relaxed text-muted-foreground">
            {product.description}
          </p>
        )}
      </div>
    </article>
  );
}
