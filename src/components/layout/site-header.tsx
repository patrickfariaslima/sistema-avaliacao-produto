import Link from "next/link";
import { Suspense } from "react";
import { RATING_LEVELS } from "@/components/rating/rating-bars";
import { UserSlot } from "./user-slot";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-10">
        <Link
          href="/"
          className="flex shrink-0 items-end gap-2.5 rounded-sm font-display text-lg leading-none font-semibold tracking-tight"
        >
          <span aria-hidden="true" className="flex h-4 items-end gap-0.5">
            {RATING_LEVELS.map((level) => (
              <span
                key={level.value}
                className={`w-[3px] rounded-[1px] bg-rating ${level.height}`}
              />
            ))}
          </span>
          Avaliação
          <span className="sr-only">de Produto, página inicial</span>
        </Link>

        <div className="flex min-w-0 justify-end">
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="h-9 w-20 rounded-lg bg-muted"
              />
            }
          >
            <UserSlot />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
