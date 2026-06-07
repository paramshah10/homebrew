import type { AverageStat, BrewLog, BrewRating, PersonalAnalytics } from "../types";

const ratingKeys: Array<keyof BrewRating> = [
  "overall",
  "acidity",
  "bitterness",
  "sweetness",
  "body",
  "aroma",
  "aftertaste",
];

interface Bucket {
  id: string;
  label: string;
  sum: number;
  count: number;
}

export function averageRating(logs: BrewLog[], key: keyof BrewRating = "overall"): number | null {
  if (logs.length === 0) return null;
  const sum = logs.reduce((total, log) => total + log.rating[key], 0);
  return sum / logs.length;
}

export function ratingBreakdown(logs: BrewLog[]): Record<keyof BrewRating, number | null> {
  return ratingKeys.reduce(
    (result, key) => ({
      ...result,
      [key]: averageRating(logs, key),
    }),
    {} as Record<keyof BrewRating, number | null>,
  );
}

function toStats(buckets: Map<string, Bucket>, sortBy: "average" | "count" = "average"): AverageStat[] {
  const stats = [...buckets.values()].map((bucket) => ({
    id: bucket.id,
    label: bucket.label,
    average: bucket.sum / bucket.count,
    count: bucket.count,
  }));

  return stats.sort((a, b) => {
    if (sortBy === "count") return b.count - a.count || b.average - a.average;
    return b.average - a.average || b.count - a.count;
  });
}

function addToBucket(buckets: Map<string, Bucket>, id: string, label: string, rating: number): void {
  const current = buckets.get(id) ?? { id, label, sum: 0, count: 0 };
  current.sum += rating;
  current.count += 1;
  buckets.set(id, current);
}

export function averageBy(logs: BrewLog[], keyForLog: (log: BrewLog) => { id: string; label: string }): AverageStat[] {
  const buckets = new Map<string, Bucket>();
  logs.forEach((log) => {
    const key = keyForLog(log);
    addToBucket(buckets, key.id || "unknown", key.label || "Unknown", log.rating.overall);
  });
  return toStats(buckets);
}

export function averageByEquipment(logs: BrewLog[]): AverageStat[] {
  const buckets = new Map<string, Bucket>();
  logs.forEach((log) => {
    log.equipmentSnapshots.forEach((item) => {
      addToBucket(buckets, item.id, item.name, log.rating.overall);
    });
  });
  return toStats(buckets);
}

export function mostUsed(stats: AverageStat[]): AverageStat[] {
  return [...stats].sort((a, b) => b.count - a.count || b.average - a.average);
}

export function computePersonalAnalytics(logs: BrewLog[]): PersonalAnalytics {
  const averageByCoffeeBag = averageBy(logs, (log) => ({
    id: log.coffeeBagSnapshot.id,
    label: log.coffeeBagSnapshot.name,
  }));
  const averageByBrewMethod = averageBy(logs, (log) => ({
    id: log.brewMethodSnapshot.id,
    label: log.brewMethodSnapshot.name,
  }));
  const averageByEquipmentStats = averageByEquipment(logs);
  const averageByRoastLevel = averageBy(logs, (log) => ({
    id: log.coffeeBagSnapshot.roastLevel,
    label: log.coffeeBagSnapshot.roastLevel,
  }));
  const averageByOrigin = averageBy(logs, (log) => ({
    id: log.coffeeBagSnapshot.origin,
    label: log.coffeeBagSnapshot.origin,
  }));
  const averageByProcess = averageBy(logs, (log) => ({
    id: log.coffeeBagSnapshot.process,
    label: log.coffeeBagSnapshot.process,
  }));
  const averageByRoasterCompany = averageBy(logs, (log) => ({
    id: log.coffeeBagSnapshot.roasterCompany,
    label: log.coffeeBagSnapshot.roasterCompany,
  }));
  const averageByBeanType = averageBy(logs, (log) => ({
    id: log.coffeeBagSnapshot.beanType,
    label: log.coffeeBagSnapshot.beanType,
  }));

  return {
    totalLogs: logs.length,
    averageOverall: averageRating(logs),
    averageByCoffeeBag,
    averageByBrewMethod,
    averageByEquipment: averageByEquipmentStats,
    averageByRoastLevel,
    averageByOrigin,
    averageByProcess,
    averageByRoasterCompany,
    averageByBeanType,
    mostUsedCoffeeBags: mostUsed(averageByCoffeeBag),
    mostUsedBrewMethods: mostUsed(averageByBrewMethod),
    mostUsedEquipment: mostUsed(averageByEquipmentStats),
    bestCoffeeBag: averageByCoffeeBag[0],
    bestBrewMethod: averageByBrewMethod[0],
    bestEquipment: averageByEquipmentStats[0],
    bestRoastLevel: averageByRoastLevel[0],
    bestOrigin: averageByOrigin[0],
    bestProcess: averageByProcess[0],
    bestBeanType: averageByBeanType[0],
    bestRoasterCompany: averageByRoasterCompany[0],
  };
}

export function topParameterCombinations(logs: BrewLog[]): AverageStat[] {
  const buckets = new Map<string, Bucket>();
  logs.forEach((log) => {
    const label = Object.entries(log.brewParameters)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}: ${value}`)
      .join(", ");
    addToBucket(buckets, label || "No parameters", label || "No parameters", log.rating.overall);
  });
  return toStats(buckets).slice(0, 5);
}

export function parameterValueInsights(logs: BrewLog[]): AverageStat[] {
  const buckets = new Map<string, Bucket>();
  logs.forEach((log) => {
    Object.entries(log.brewParameters).forEach(([key, value]) => {
      if (value === "" || value == null) return;
      addToBucket(buckets, `${key}:${value}`, `${key} = ${value}`, log.rating.overall);
    });
  });
  return toStats(buckets).slice(0, 8);
}
