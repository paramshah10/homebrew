import { useMemo, useState } from "react";
import { useData } from "../../context/DataContext";
import { dateTimeInputValue } from "../../lib/dates";
import type { BrewLog, BrewParameters, BrewRating } from "../../types";
import type { BrewLogInput } from "../../lib/firestore";
import { Button } from "../ui/Button";
import { Field, SelectInput, TextArea, TextInput } from "../ui/Field";
import { ErrorState } from "../ui/Status";
import { defaultRating, RatingInput } from "./RatingInput";

export function BrewLogForm({
  brewLog,
  onSubmit,
  submitLabel,
}: {
  brewLog?: BrewLog;
  onSubmit: (input: BrewLogInput) => Promise<void>;
  submitLabel: string;
}) {
  const { coffeeBags, brewMethods, equipment } = useData();
  const [coffeeBagId, setCoffeeBagId] = useState(brewLog?.coffeeBagId ?? coffeeBags[0]?.id ?? "");
  const [brewMethodId, setBrewMethodId] = useState(brewLog?.brewMethodId ?? brewMethods[0]?.id ?? "");
  const [equipmentIds, setEquipmentIds] = useState<string[]>(brewLog?.equipmentIds ?? []);
  const [brewParameters, setBrewParameters] = useState<BrewParameters>(brewLog?.brewParameters ?? {});
  const [rating, setRating] = useState<BrewRating>(brewLog?.rating ?? defaultRating);
  const [notes, setNotes] = useState(brewLog?.notes ?? "");
  const [visibility, setVisibility] = useState(brewLog?.visibility ?? "private");
  const [brewedAt, setBrewedAt] = useState(
    brewLog ? dateTimeInputValue(new Date(brewLog.brewedAt)) : dateTimeInputValue(),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedMethod = brewMethods.find((method) => method.id === brewMethodId);
  const compatibleEquipment = useMemo(
    () => equipment.filter((item) => item.compatibleBrewMethods.includes(brewMethodId)),
    [equipment, brewMethodId],
  );

  function updateParameter(key: string, value: string, type: "number" | "text" | "select") {
    setBrewParameters({
      ...brewParameters,
      [key]: type === "number" && value !== "" ? Number(value) : value,
    });
  }

  function toggleEquipment(id: string) {
    setEquipmentIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function validate(): string | null {
    if (!coffeeBagId) return "Select a coffee bag.";
    if (!brewMethodId || !selectedMethod) return "Select a brew method.";
    if (equipmentIds.length === 0) return "Select at least one compatible equipment item.";
    const missing = selectedMethod.allowedParameters.find((param) => param.required && !String(brewParameters[param.key] ?? "").trim());
    if (missing) return `${missing.label} is required.`;
    const ratings = Object.values(rating);
    if (ratings.some((value) => value < 1 || value > 10 || !Number.isFinite(value))) return "Ratings must be between 1 and 10.";
    return null;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const coffeeBag = coffeeBags.find((bag) => bag.id === coffeeBagId);
    const method = brewMethods.find((item) => item.id === brewMethodId);
    const selectedEquipment = equipment.filter((item) => equipmentIds.includes(item.id));
    if (!coffeeBag || !method || selectedEquipment.length === 0) {
      setError("Selected coffee, method, or equipment could not be found.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        coffeeBagId,
        brewMethodId,
        equipmentIds,
        brewParameters,
        rating,
        notes,
        visibility,
        brewedAt: new Date(brewedAt).toISOString(),
        coffeeBagSnapshot: {
          id: coffeeBag.id,
          name: coffeeBag.name,
          roasterCompany: coffeeBag.roasterCompany,
          origin: coffeeBag.origin,
          countryRegion: coffeeBag.countryRegion,
          roastLevel: coffeeBag.roastLevel,
          process: coffeeBag.process,
          beanType: coffeeBag.beanType,
        },
        brewMethodSnapshot: {
          id: method.id,
          name: method.name,
        },
        equipmentSnapshots: selectedEquipment.map((item) => ({
          id: item.id,
          name: item.name,
          equipmentType: item.equipmentType,
        })),
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Brew log save failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {error ? <ErrorState message={error} /> : null}
      <div className="grid gap-4 lg:grid-cols-3">
        <Field label="Coffee bag" required>
          <SelectInput value={coffeeBagId} onChange={(event) => setCoffeeBagId(event.target.value)}>
            <option value="">Select coffee</option>
            {coffeeBags.map((bag) => (
              <option key={bag.id} value={bag.id}>
                {bag.name} - {bag.roasterCompany}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Brew method" required>
          <SelectInput
            value={brewMethodId}
            onChange={(event) => {
              setBrewMethodId(event.target.value);
              setEquipmentIds([]);
              setBrewParameters({});
            }}
          >
            <option value="">Select method</option>
            {brewMethods.map((method) => (
              <option key={method.id} value={method.id}>
                {method.name}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Brewed at">
          <TextInput type="datetime-local" value={brewedAt} onChange={(event) => setBrewedAt(event.target.value)} />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-bold text-neutral-800">Compatible equipment *</legend>
        {compatibleEquipment.length === 0 ? (
          <p className="rounded-lg border border-dashed border-neutral-300 p-4 text-sm text-neutral-500">
            Add equipment compatible with this brew method first.
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {compatibleEquipment.map((item) => (
              <label key={item.id} className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white p-3 text-sm transition hover:border-neutral-950 hover:bg-neutral-50">
                <input type="checkbox" checked={equipmentIds.includes(item.id)} onChange={() => toggleEquipment(item.id)} />
                <span>
                  {item.name}
                  <span className="block text-xs text-neutral-500">{item.equipmentType}</span>
                </span>
              </label>
            ))}
          </div>
        )}
      </fieldset>

      {selectedMethod ? (
        <section className="flex flex-col gap-4">
          <h3 className="text-base font-black text-neutral-950">{selectedMethod.name} parameters</h3>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {selectedMethod.allowedParameters.map((param) => (
              <Field key={param.key} label={param.label} required={param.required} hint={param.unit}>
                {param.type === "select" ? (
                  <SelectInput
                    value={String(brewParameters[param.key] ?? "")}
                    onChange={(event) => updateParameter(param.key, event.target.value, param.type)}
                  >
                    <option value="">Select</option>
                    {param.options?.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </SelectInput>
                ) : (
                  <TextInput
                    type={param.type === "number" ? "number" : "text"}
                    value={String(brewParameters[param.key] ?? "")}
                    onChange={(event) => updateParameter(param.key, event.target.value, param.type)}
                  />
                )}
              </Field>
            ))}
          </div>
        </section>
      ) : null}

      <section className="flex flex-col gap-4">
        <h3 className="text-base font-black text-neutral-950">Ratings</h3>
        <RatingInput value={rating} onChange={setRating} />
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_220px]">
        <Field label="Notes">
          <TextArea value={notes} onChange={(event) => setNotes(event.target.value)} />
        </Field>
        <Field label="Visibility">
          <SelectInput value={visibility} onChange={(event) => setVisibility(event.target.value as "private" | "public")}>
            <option value="private">Private</option>
            <option value="public">Public</option>
          </SelectInput>
        </Field>
      </div>

      <Button type="submit" disabled={saving || coffeeBags.length === 0 || compatibleEquipment.length === 0}>
        {saving ? "Saving" : submitLabel}
      </Button>
    </form>
  );
}
