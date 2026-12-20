import { cn } from "cn";
import { type Ref, useId } from "react";
import { RATING_LEVELS } from "@/components/rating/rating-bars";

/** Seletor de nota: opções de rádio desenhadas como barras crescentes. */
export function RatingInput({
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: {
  value: number | undefined;
  onChange: (value: number) => void;
  onBlur: () => void;
  inputRef: Ref<HTMLInputElement>;
  error?: string;
}) {
  // A página anterior continua no DOM: nomes fixos misturariam os grupos.
  const id = useId();
  const selected = RATING_LEVELS.find((level) => level.value === value);

  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="text-sm font-medium">Sua nota</legend>

      <div className="mt-3 flex items-end gap-4">
        <div className="flex h-20 w-full max-w-64 shrink items-stretch gap-1.5">
          {RATING_LEVELS.map((level, index) => (
            <label
              key={level.value}
              className="group flex flex-1 cursor-pointer flex-col gap-1.5"
            >
              <input
                // O foco do erro de validação vai para a primeira opção.
                ref={index === 0 ? inputRef : undefined}
                type="radio"
                name={id}
                value={level.value}
                checked={value === level.value}
                onChange={() => onChange(level.value)}
                onBlur={onBlur}
                aria-label={`${level.value} de 5: ${level.label}`}
                className="peer sr-only"
              />
              <span className="flex flex-1 items-end rounded-sm outline-offset-2 outline-ring group-has-focus-visible:outline-2">
                <span
                  className={cn(
                    "w-full rounded-t-md rounded-b-[2px] transition-colors",
                    level.height,
                    level.value <= (value ?? 0)
                      ? "bg-rating"
                      : "bg-rating-track group-hover:bg-rating/40",
                  )}
                />
              </span>
              <span
                aria-hidden="true"
                className="text-center text-sm text-muted-foreground peer-checked:font-semibold peer-checked:text-foreground"
              >
                {level.value}
              </span>
            </label>
          ))}
        </div>

        <p
          aria-live="polite"
          className="min-w-24 pb-6 font-display text-lg font-semibold text-primary"
        >
          {selected?.label}
        </p>
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
