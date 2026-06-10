import { useMemo, useState } from "react";
import { equipmentTypes } from "../../constants";
import type { Equipment } from "../../types";
import type { EquipmentInput } from "../../lib/firestore";
import { Button } from "../ui/Button";
import { Field, SelectInput, TextInput } from "../ui/Field";
import { ErrorState } from "../ui/Status";
import { useData } from "../../context/DataContext";

const emptyEquipment: EquipmentInput = {
  name: "",
  brand: "",
  model: "",
  equipmentType: "grinder",
  compatibleBrewMethods: [],
};

export function EquipmentForm({
  equipment,
  onSubmit,
  submitLabel,
}: {
  equipment?: Equipment;
  onSubmit: (input: EquipmentInput) => Promise<void>;
  submitLabel: string;
}) {
  const { brewMethods } = useData();
  const initial = useMemo<EquipmentInput>(() => {
    if (!equipment) return emptyEquipment;
    const { id: _id, createdByUserId: _createdByUserId, createdAt: _createdAt, updatedAt: _updatedAt, ...input } = equipment;
    return input;
  }, [equipment]);
  const [form, setForm] = useState<EquipmentInput>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function toggleMethod(methodId: string) {
    const exists = form.compatibleBrewMethods.includes(methodId);
    setForm({
      ...form,
      compatibleBrewMethods: exists
        ? form.compatibleBrewMethods.filter((id) => id !== methodId)
        : [...form.compatibleBrewMethods, methodId],
    });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!form.name.trim() || form.compatibleBrewMethods.length === 0) {
      setError("Name and at least one compatible brew method are required.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(form);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Equipment save failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error ? <ErrorState message={error} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Equipment name" required>
          <TextInput value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
        </Field>
        <Field label="Brand">
          <TextInput value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} />
        </Field>
        <Field label="Model">
          <TextInput value={form.model} onChange={(event) => setForm({ ...form, model: event.target.value })} />
        </Field>
        <Field label="Equipment type">
          <SelectInput
            value={form.equipmentType}
            onChange={(event) => setForm({ ...form, equipmentType: event.target.value })}
          >
            {equipmentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Picture URL" hint="Optional image URL for this equipment">
          <TextInput
            type="url"
            value={form.imageUrl ?? ""}
            onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
          />
        </Field>
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-bold text-neutral-800">Compatible brew methods *</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {brewMethods.map((method) => (
            <label key={method.id} className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white p-3 text-sm transition hover:border-neutral-950 hover:bg-neutral-50">
              <input
                type="checkbox"
                checked={form.compatibleBrewMethods.includes(method.id)}
                onChange={() => toggleMethod(method.id)}
              />
              {method.name}
            </label>
          ))}
        </div>
      </fieldset>
      <Button type="submit" disabled={saving}>
        {saving ? "Saving" : submitLabel}
      </Button>
    </form>
  );
}
