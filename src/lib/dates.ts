export function nowIso(): string {
  return new Date().toISOString();
}

export function todayInputValue(): string {
  return new Date().toISOString().slice(0, 10);
}

export function dateTimeInputValue(date = new Date()): string {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export function displayDate(value: string): string {
  if (!value) return "No date";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: value.includes("T") ? "short" : undefined,
  }).format(new Date(value));
}
