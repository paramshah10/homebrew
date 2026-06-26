import type { BeanType, CoffeeProcess, RoastLevel } from "./types";

export const roastLevels: RoastLevel[] = ["light", "medium-light", "medium", "medium-dark", "dark"];
export const coffeeProcesses: CoffeeProcess[] = ["washed", "natural", "honey", "anaerobic", "anaerobic fermentation", "banana washed", "anaerobic washed", "anaerobic naturals", "culture", "co-ferment", "experimental", "thermal shocked", "other"];
export const beanTypes: BeanType[] = ["arabica", "robusta", "blend"];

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

export const equipmentTypeBrewMethodMap: Record<string, string[]> = {
  "espresso machine": ["espresso"],
  grinder: ["espresso", "pour-over", "moka-pot", "french-press", "aeropress"],
  dripper: ["pour-over"],
  kettle: ["pour-over", "french-press", "aeropress"],
  scale: ["espresso", "pour-over", "moka-pot", "french-press", "aeropress"],
  "moka pot": ["moka-pot"],
  "french press": ["french-press"],
  aeropress: ["aeropress"],
  other: ["espresso", "pour-over", "moka-pot", "french-press", "aeropress"],
};

export function compatibleBrewMethodsForEquipmentType(equipmentType: string) {
  return equipmentTypeBrewMethodMap[equipmentType] ?? equipmentTypeBrewMethodMap.other;
}
