const placeholders = ["a", "b", "c", "d"];

/** Mesmas medidas dos itens, para a lista não saltar quando chegar. */
export function ProductListSkeleton() {
  return (
    <output className="block">
      <span className="sr-only">Carregando produtos</span>
      <div aria-hidden="true" className="grid gap-x-12 lg:grid-cols-2">
        {placeholders.map((key) => (
          <div
            key={key}
            className="grid animate-pulse content-start gap-4 border-t py-6 sm:grid-cols-[2fr_3fr] sm:gap-6"
          >
            <div className="aspect-[4/3] rounded-lg bg-muted" />
            <div className="space-y-3 pt-1">
              <div className="h-6 w-3/4 rounded bg-muted" />
              <div className="h-4 w-full rounded bg-muted" />
              <div className="h-4 w-2/3 rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </output>
  );
}
