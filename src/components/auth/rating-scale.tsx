"use client";

import { useState } from "react";

const scores = [
  { value: 1, label: "Ruim", height: "h-[36%]" },
  { value: 2, label: "Fraco", height: "h-[52%]" },
  { value: 3, label: "Razoável", height: "h-[68%]" },
  { value: 4, label: "Bom", height: "h-[84%]" },
  { value: 5, label: "Excelente", height: "h-full" },
];

/** Demonstração da avaliação: a nota não é salva nem enviada. */
export function RatingScale() {
  const [score, setScore] = useState(4);

  return (
    <fieldset>
      <legend className="max-w-xs text-base text-white">
        Que nota você daria ao último produto que usou?
      </legend>

      <p
        aria-live="polite"
        className="mt-6 font-display text-4xl font-semibold text-highlight"
      >
        {scores[score - 1].label}
      </p>

      <div className="mt-4 flex h-36 items-stretch gap-2">
        {scores.map((item) => (
          <label
            key={item.value}
            className="group flex flex-1 cursor-pointer flex-col justify-end gap-2"
          >
            <input
              type="radio"
              name="rating-demo"
              value={item.value}
              checked={score === item.value}
              onChange={() => setScore(item.value)}
              aria-label={`${item.value} de 5: ${item.label}`}
              className="peer sr-only"
            />
            <span className="flex flex-1 items-end rounded-t-lg rounded-b-sm outline-offset-4 outline-white group-has-focus-visible:outline-2">
              <span
                className={`w-full rounded-t-lg rounded-b-sm transition-colors duration-200 motion-reduce:transition-none ${item.height} ${
                  item.value <= score
                    ? "bg-highlight"
                    : "bg-white/20 group-hover:bg-white/35"
                }`}
              />
            </span>
            <span className="text-center text-sm text-white/80 peer-checked:font-semibold peer-checked:text-white">
              {item.value}
            </span>
          </label>
        ))}
      </div>

      <p className="mt-4 text-sm text-white/75">
        É só um exemplo, a nota não é salva.
      </p>
    </fieldset>
  );
}
