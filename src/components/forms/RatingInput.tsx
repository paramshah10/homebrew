import type { BrewRating } from "../../types";
import { Field, TextInput } from "../ui/Field";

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
  acidity: 5,
  bitterness: 5,
  sweetness: 5,
  body: 5,
  aroma: 5,
  aftertaste: 5,
};

export function RatingInput({ value, onChange }: { value: BrewRating; onChange: (next: BrewRating) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {ratingFields.map((field) => (
        <Field key={field.key} label={field.label} required={field.required}>
          <TextInput
            type="number"
            min={1}
            max={10}
            step={1}
            value={value[field.key]}
            onChange={(event) => onChange({ ...value, [field.key]: Number(event.target.value) })}
          />
        </Field>
      ))}
    </div>
  );
}
