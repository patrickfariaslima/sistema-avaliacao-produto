import { ExternalLinkIcon } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AiSummary } from "@/components/feedback/ai-summary";
import { FeedbackComposer } from "@/components/feedback/feedback-composer";
import { FeedbackList } from "@/components/feedback/feedback-list";
import { Button } from "@/components/ui/button";
import { getProductById } from "@/server/products/get-product";

export default function ProductPage({ params }: PageProps<"/products/[id]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      {params.then(({ id }) => (
        <ProductDetail id={id} />
      ))}
    </Suspense>
  );
}

async function ProductDetail({ id }: { id: string }) {
  const product = await getProductById(id);
  if (!product) notFound();

  return (
    <>
      <article className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
        <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-muted">
          <Image
            src={product.imageUrl}
            alt={`Imagem de ${product.name}`}
            fill
            unoptimized
            sizes="(min-width: 1024px) 640px, 100vw"
            loading="eager"
            fetchPriority="high"
            className="object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-col items-start gap-5 wrap-break-word">
          <h1 className="max-w-full font-display text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">
            {product.name}
          </h1>
          {product.description && (
            <p className="max-w-prose text-lg leading-relaxed whitespace-pre-line text-muted-foreground">
              {product.description}
            </p>
          )}
          <Button asChild variant="outline" className="h-11 rounded-xl px-4">
            <a
              href={product.externalLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visitar site do produto
              <ExternalLinkIcon aria-hidden />
              <span className="sr-only">(abre em nova aba)</span>
            </a>
          </Button>
        </div>
      </article>

      <Suspense fallback={null}>
        <AiSummary productId={product.id} />
      </Suspense>

      <section aria-labelledby="reviews-title" className="mt-16 max-w-2xl">
        <h2
          id="reviews-title"
          className="font-display text-2xl font-semibold tracking-tight"
        >
          Avaliações
        </h2>

        <Suspense fallback={<Block className="mt-6 h-32" />}>
          <FeedbackList productId={product.id} />
        </Suspense>
        <Suspense fallback={<Block className="mt-10 h-64" />}>
          <FeedbackComposer productId={product.id} />
        </Suspense>
      </section>
    </>
  );
}

function Block({ className }: { className: string }) {
  return (
    <div aria-hidden="true" className={`rounded-xl bg-muted ${className}`} />
  );
}

function ProductSkeleton() {
  return (
    <output className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
      <span className="sr-only">Carregando produto</span>
      <Block className="aspect-4/3" />
      <div className="flex flex-col gap-5">
        <Block className="h-12 w-3/4" />
        <Block className="h-24" />
      </div>
    </output>
  );
}
