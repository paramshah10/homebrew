import type { CoffeeBag, CoffeeProcess, RoastLevel } from "../types";

export interface CoffeeFilters {
  roastLevel: string[];
  originType: string[];
  countryRegion: string[];
  process: string[];
  roaster: string[];
  beanType: string[];
}

export const emptyCoffeeFilters: CoffeeFilters = {
  roastLevel: [],
  originType: [],
  countryRegion: [],
  process: [],
  roaster: [],
  beanType: [],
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

function matchesAny(selected: string[], value: string) {
  return selected.length === 0 || selected.includes(value);
}

export function coffeeMatchesFilters(bag: CoffeeBag, filters: CoffeeFilters) {
  return (
    matchesAny(filters.roastLevel, bag.roastLevel) &&
    matchesAny(filters.originType, bag.origin) &&
    matchesAny(filters.countryRegion, bag.countryRegion) &&
    matchesAny(filters.process, bag.process) &&
    matchesAny(filters.roaster, roasterKey(bag.roasterCompany)) &&
    matchesAny(filters.beanType, bag.beanType)
  );
}

export function uniqueOptions(values: string[]) {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b));
}

export function coffeeFilterOptions(bags: CoffeeBag[]) {
  return {
    roasters: uniqueOptions(bags.map((bag) => bag.roasterCompany)),
    originTypes: uniqueOptions(bags.map((bag) => bag.origin)),
    countryRegions: uniqueOptions(bags.map((bag) => bag.countryRegion)),
    processes: uniqueOptions(bags.map((bag) => bag.process)),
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
