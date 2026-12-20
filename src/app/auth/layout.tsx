import { RatingScale } from "@/components/auth/rating-scale";

export default function AuthLayout({ children }: LayoutProps<"/auth">) {
  return (
    <div className="grid flex-1 grid-rows-[auto_1fr] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-1">
      <aside className="flex flex-col justify-center gap-12 bg-primary px-6 py-8 text-white sm:px-10 lg:px-14 lg:py-10 xl:px-20">
        <div className="mx-auto w-full max-w-md">
          <p className="text-balance font-display text-3xl font-semibold leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl xl:text-5xl 2xl:text-6xl">
            Todo produto merece uma avaliação honesta.
          </p>
          <p className="mt-4 max-w-sm text-base text-white/85 lg:mt-6 lg:text-lg">
            Quem usa conta como foi. Quem faz descobre o que melhorar.
          </p>
          <div className="mt-10 hidden lg:block">
            <RatingScale />
          </div>
        </div>
      </aside>

      <main className="flex items-start justify-center px-6 py-10 sm:px-10 lg:items-center lg:py-14">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
