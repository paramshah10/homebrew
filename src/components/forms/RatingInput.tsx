import type { BrewRating } from "../../types";

const ratingFields: Array<{ key: keyof BrewRating; label: string; required?: boolean }> = [
  { key: "overall", label: "Overall", required: true },
  { key: "acidity", label: "Acidity" },
  { key: "bitterness", label: "Bitterness" },
  { key: "sweetness", label: "Sweetness" },
  { key: "body", label: "Body" },
  { key: "aroma", label: "Aroma" },
  { key: "aftertaste", label: "Aftertaste" },
];

export const defaultRating: BrewRating = {
  overall: 8,
  acidity: 8,
  bitterness: 8,
  sweetness: 8,
  body: 8,
  aroma: 8,
  aftertaste: 8,
};

export function RatingInput({ value, onChange }: { value: BrewRating; onChange: (next: BrewRating) => void }) {
  function updateRating(key: keyof BrewRating, nextValue: number) {
    if (key === "overall") {
      onChange(
        ratingFields.reduce(
          (next, field) => ({ ...next, [field.key]: nextValue }),
          {} as BrewRating,
        ),
      );
      return;
    }

    onChange({ ...value, [key]: nextValue });
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {ratingFields.map((field) => {
        const current = value[field.key];
        return (
          <label key={field.key} className={field.key === "overall" ? "rounded-lg border border-neutral-200 bg-white p-4 sm:col-span-2" : "block"}>
            <span className="flex items-center justify-between gap-4">
              <span className="text-sm font-black text-neutral-950">
                {field.label}
                {field.required ? <span className="text-red-500"> *</span> : null}
              </span>
              <span className="font-mono text-xl font-black text-neutral-950">{current}</span>
            </span>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={current}
              onChange={(event) => updateRating(field.key, Number(event.target.value))}
              className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-red-500"
            />
            <span className="mt-2 flex justify-between font-mono text-[0.65rem] font-bold text-neutral-400">
              <span>1</span>
              <span>10</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
