const placeholders = ["a", "b", "c", "d"];

/** Provisória: a feature de listagem substitui o esqueleto. */
export default function HomePage() {
  return (
    <>
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        Produtos
      </h1>

      <div
        aria-hidden="true"
        className="mt-8 grid gap-x-12 sm:mt-10 lg:grid-cols-2"
      >
        {placeholders.map((key) => (
          <div
            key={key}
            className="grid gap-4 border-t py-6 sm:grid-cols-[2fr_3fr] sm:gap-6"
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
    </>
  );
}
