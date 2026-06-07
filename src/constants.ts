import type { BeanType, CoffeeProcess, RoastLevel } from "./types";

export const roastLevels: RoastLevel[] = ["light", "medium-light", "medium", "medium-dark", "dark"];
export const coffeeProcesses: CoffeeProcess[] = ["washed", "natural", "honey", "anaerobic", "other"];
export const beanTypes: BeanType[] = ["arabica", "robusta", "blend", "unknown"];

export const equipmentTypes = [
  "espresso machine",
  "grinder",
  "dripper",
  "kettle",
  "scale",
  "moka pot",
  "french press",
  "aeropress",
  "other",
];
