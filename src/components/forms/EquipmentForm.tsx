import { useMemo, useState } from "react";
import { compatibleBrewMethodsForEquipmentType, equipmentTypes } from "../../constants";
import type { Equipment } from "../../types";
import type { EquipmentInput } from "../../lib/firestore";
import { uploadCatalogImage } from "../../lib/storage";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";
import { Field, SelectInput, TextInput } from "../ui/Field";
import { ErrorState } from "../ui/Status";
import { useData } from "../../context/DataContext";

const emptyEquipment: EquipmentInput = {
  name: "",
  brand: "",
  equipmentType: "grinder",
  compatibleBrewMethods: compatibleBrewMethodsForEquipmentType("grinder"),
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
  const { user } = useAuth();
  const { brewMethods } = useData();
  const initial = useMemo<EquipmentInput>(() => {
    if (!equipment) return emptyEquipment;
    const { id: _id, createdByUserId: _createdByUserId, createdAt: _createdAt, updatedAt: _updatedAt, ...input } = equipment;
    return {
      ...input,
      compatibleBrewMethods: compatibleBrewMethodsForEquipmentType(input.equipmentType),
    };
  }, [equipment]);
  const [form, setForm] = useState<EquipmentInput>(initial);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState(initial.imageUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setEquipmentType(equipmentType: string) {
    setForm({
      ...form,
      equipmentType,
      compatibleBrewMethods: compatibleBrewMethodsForEquipmentType(equipmentType),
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
      const uploadedImage = imageFile && user ? await uploadCatalogImage(imageFile, user.uid, "equipment") : null;
      await onSubmit({ ...form, ...(uploadedImage ?? {}) });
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
        <Field label="Equipment type">
          <SelectInput
            value={form.equipmentType}
            onChange={(event) => setEquipmentType(event.target.value)}
          >
            {equipmentTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Picture" hint="Optional image stored in Firebase Storage">
          <input
            className="min-h-11 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-950 outline-none transition file:mr-3 file:rounded-md file:border-0 file:bg-neutral-950 file:px-3 file:py-1.5 file:text-sm file:font-bold file:text-white focus:border-neutral-950 focus:ring-4 focus:ring-neutral-100"
            type="file"
            accept="image/*"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setImageFile(file);
              setImagePreview(file ? URL.createObjectURL(file) : initial.imageUrl ?? "");
            }}
          />
        </Field>
      </div>
      {imagePreview ? (
        <img src={imagePreview} alt="Equipment preview" className="h-40 w-40 rounded-lg border border-neutral-200 object-cover" />
      ) : null}
      <section className="flex flex-col gap-3">
        <h3 className="text-sm font-bold text-neutral-800">Compatible brew methods</h3>
        <div className="flex flex-wrap gap-2">
          {brewMethods
            .filter((method) => form.compatibleBrewMethods.includes(method.id))
            .map((method) => (
              <span key={method.id} className="chip bg-neutral-100 text-neutral-950">
                {method.name}
              </span>
            ))}
        </div>
      </section>
      <Button type="submit" disabled={saving}>
        {saving ? "Saving" : submitLabel}
      </Button>
    </form>
  );
}
