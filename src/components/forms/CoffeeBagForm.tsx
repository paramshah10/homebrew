import { useMemo, useState } from "react";
import { beanTypes, coffeeProcesses, roastLevels } from "../../constants";
import type { CoffeeBag } from "../../types";
import type { CoffeeBagInput } from "../../lib/firestore";
import { todayInputValue } from "../../lib/dates";
import { Button } from "../ui/Button";
import { Field, SelectInput, TextArea, TextInput } from "../ui/Field";
import { ErrorState } from "../ui/Status";

const emptyBag: CoffeeBagInput = {
  name: "",
  roasterCompany: "",
  origin: "",
  countryRegion: "",
  roastLevel: "medium-light",
  roastDate: todayInputValue(),
  process: "washed",
  beanType: "arabica",
  tastingNotes: [],
};

export function CoffeeBagForm({
  coffeeBag,
  onSubmit,
  submitLabel,
}: {
  coffeeBag?: CoffeeBag;
  onSubmit: (input: CoffeeBagInput) => Promise<void>;
  submitLabel: string;
}) {
  const initial = useMemo<CoffeeBagInput>(() => {
    if (!coffeeBag) return emptyBag;
    const { id: _id, createdByUserId: _createdByUserId, createdAt: _createdAt, updatedAt: _updatedAt, ...input } = coffeeBag;
    return input;
  }, [coffeeBag]);
  const [form, setForm] = useState<CoffeeBagInput>(initial);
  const [notes, setNotes] = useState(initial.tastingNotes.join(", "));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || !form.roasterCompany.trim()) {
      setError("Name and roaster/company are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        ...form,
        tastingNotes: notes
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Coffee bag save failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error ? <ErrorState message={error} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Coffee name" required>
          <TextInput value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </Field>
        <Field label="Roaster/company" required>
          <TextInput
            value={form.roasterCompany}
            onChange={(event) => setForm({ ...form, roasterCompany: event.target.value })}
          />
        </Field>
        <Field label="Origin">
          <SelectInput value={form.origin} onChange={(event) => setForm({ ...form, origin: event.target.value })}>
            <option value="">Select origin type</option>
            <option value="single">Single</option>
            <option value="blend">Blend</option>
          </SelectInput>
        </Field>
        <Field label="Country/region">
          <TextInput
            value={form.countryRegion}
            onChange={(event) => setForm({ ...form, countryRegion: event.target.value })}
          />
        </Field>
        <Field label="Roast level">
          <SelectInput
            value={form.roastLevel}
            onChange={(event) => setForm({ ...form, roastLevel: event.target.value as CoffeeBagInput["roastLevel"] })}
          >
            {roastLevels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Roast date">
          <TextInput
            type="date"
            value={form.roastDate}
            onChange={(event) => setForm({ ...form, roastDate: event.target.value })}
          />
        </Field>
        <Field label="Process">
          <SelectInput
            value={form.process}
            onChange={(event) => setForm({ ...form, process: event.target.value as CoffeeBagInput["process"] })}
          >
            {coffeeProcesses.map((process) => (
              <option key={process} value={process}>
                {process}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Bean type">
          <SelectInput
            value={form.beanType}
            onChange={(event) => setForm({ ...form, beanType: event.target.value as CoffeeBagInput["beanType"] })}
          >
            {beanTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Picture URL" hint="Optional image URL for this coffee bag">
          <TextInput
            type="url"
            value={form.imageUrl ?? ""}
            onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
          />
        </Field>
      </div>
      <Field label="Tasting notes" hint="Comma-separated, e.g. jasmine, peach, caramel">
        <TextArea value={notes} onChange={(event) => setNotes(event.target.value)} />
      </Field>
      <Button type="submit" disabled={saving}>
        {saving ? "Saving" : submitLabel}
      </Button>
    </form>
  );
}
