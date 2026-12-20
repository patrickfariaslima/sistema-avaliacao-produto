import { cn } from "cn";

export const RATING_LEVELS = [
  { value: 1, label: "Ruim", height: "h-[36%]" },
  { value: 2, label: "Fraco", height: "h-[52%]" },
  { value: 3, label: "Razoável", height: "h-[68%]" },
  { value: 4, label: "Bom", height: "h-[84%]" },
  { value: 5, label: "Excelente", height: "h-full" },
] as const;

const sizes = {
  sm: { group: "h-4 gap-0.5", bar: "w-1 rounded-[1px]" },
  lg: { group: "h-10 gap-1", bar: "w-2.5 rounded-t-sm rounded-b-[2px]" },
};

/** Nota de 1 a 5, somente leitura. */
export function RatingBars({
  score,
  size = "sm",
  className,
}: {
  score: number;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const label = RATING_LEVELS.find((level) => level.value === score)?.label;

  return (
    <span className={cn("inline-flex", className)}>
      <span
        aria-hidden="true"
        className={cn("inline-flex items-end", sizes[size].group)}
      >
        {RATING_LEVELS.map((level) => (
          <span
            key={level.value}
            className={cn(
              sizes[size].bar,
              level.height,
              level.value <= score ? "bg-rating" : "bg-rating-track",
            )}
          />
        ))}
      </span>
      <span className="sr-only">
        Nota {score} de 5{label ? `: ${label}` : ""}
      </span>
    </span>
  );
}
