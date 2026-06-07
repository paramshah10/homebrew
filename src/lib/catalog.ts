import type { CoffeeBag, CoffeeProcess, RoastLevel } from "../types";

export interface CoffeeFilters {
  roastLevel: RoastLevel | "all";
  origin: string;
  process: CoffeeProcess | "all";
  roaster: string;
  beanType: string;
}

export const emptyCoffeeFilters: CoffeeFilters = {
  roastLevel: "all",
  origin: "all",
  process: "all",
  roaster: "all",
  beanType: "all",
};

export function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function titleCase(value: string) {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function roasterKey(roasterCompany: string) {
  return slugify(roasterCompany || "unknown-roaster");
}

export function coffeeMatchesFilters(bag: CoffeeBag, filters: CoffeeFilters) {
  return (
    (filters.roastLevel === "all" || bag.roastLevel === filters.roastLevel) &&
    (filters.origin === "all" || bag.origin === filters.origin || bag.countryRegion === filters.origin) &&
    (filters.process === "all" || bag.process === filters.process) &&
    (filters.roaster === "all" || roasterKey(bag.roasterCompany) === filters.roaster) &&
    (filters.beanType === "all" || bag.beanType === filters.beanType)
  );
}

export function uniqueOptions(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b));
}

export function coffeeFilterOptions(bags: CoffeeBag[]) {
  return {
    roasters: uniqueOptions(bags.map((bag) => bag.roasterCompany)),
    origins: uniqueOptions(bags.flatMap((bag) => [bag.origin, bag.countryRegion])),
    beanTypes: uniqueOptions(bags.map((bag) => bag.beanType)),
  };
}

export function formatLabel(value: string) {
  return titleCase(value || "Unknown");
}

export function coffeeSummary(bag: CoffeeBag) {
  const notes = bag.tastingNotes.join(", ");
  const origin = [bag.origin, bag.countryRegion].filter(Boolean).join(", ");
  const profile = notes ? `Tasting Notes: ${titleCase(notes)}` : "Tasting Notes: Not listed";
  const details = `${formatLabel(bag.process)} ${formatLabel(bag.beanType)} coffee${origin ? ` from ${origin}` : ""}.`;
  return { profile, details };
}
