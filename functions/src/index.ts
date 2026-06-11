import { initializeApp } from "firebase-admin/app";
import { getFirestore, type Transaction } from "firebase-admin/firestore";
import { logger } from "firebase-functions";
import { onDocumentWritten } from "firebase-functions/v2/firestore";

initializeApp();

const db = getFirestore();
const SCHEMA_VERSION = 1;
const GLOBAL_SHARD_COUNT = 10;
const RATING_KEYS = ["overall", "acidity", "bitterness", "sweetness", "body", "aroma", "aftertaste"] as const;

type RatingKey = (typeof RATING_KEYS)[number];
type BrewLogVisibility = "private" | "public";

type BrewRating = Record<RatingKey, number>;
type BrewParameters = Record<string, string | number | boolean | null | undefined>;

interface CoffeeBagSnapshot {
  id: string;
  name: string;
  roasterCompany: string;
  origin: string;
  countryRegion: string;
  roastLevel: string;
  process: string;
  beanType: string;
}

interface BrewMethodSnapshot {
  id: string;
  name: string;
}

interface EquipmentSnapshot {
  id: string;
  name: string;
  equipmentType: string;
}

interface BrewLogData {
  userId: string;
  coffeeBagId: string;
  brewMethodId: string;
  equipmentIds: string[];
  brewParameters: BrewParameters;
  rating: BrewRating;
  visibility: BrewLogVisibility;
  brewedAt: string;
  updatedAt: string;
  coffeeBagSnapshot: CoffeeBagSnapshot;
  brewMethodSnapshot: BrewMethodSnapshot;
  equipmentSnapshots: EquipmentSnapshot[];
}

interface AggregateTarget {
  path: string;
  kind: string;
  metadata: Record<string, unknown>;
}

interface BrewLogContribution {
  brewLogId: string;
  userId: string;
  sourceUpdatedAt: string;
  sourceDeleted: false;
  visibility: BrewLogVisibility;
  publicEligible: boolean;
  rating: BrewRating;
  coffeeBag: CoffeeBagSnapshot;
  brewMethod: BrewMethodSnapshot;
  equipment: EquipmentSnapshot[];
  brewParameters: BrewParameters;
  normalizedBrewParameters: Record<string, string | number | boolean>;
  parameterSignature: string;
  parameterSignatureId: string;
  traitKeys: string[];
  aggregateTargets: AggregateTarget[];
  globalShardId: string;
  globalShardCount: number;
  schemaVersion: number;
  appliedAt: string;
}

interface RatingAccumulator {
  count: number;
  sums: Record<RatingKey, number>;
  averages: Record<RatingKey, number | null>;
}

interface AggregateDelta {
  count: number;
  sums: Record<RatingKey, number>;
  metadata: Record<string, unknown>;
  kind: string;
}

function nowIso() {
  return new Date().toISOString();
}

function zeroSums(): Record<RatingKey, number> {
  return RATING_KEYS.reduce((result, key) => ({ ...result, [key]: 0 }), {} as Record<RatingKey, number>);
}

function zeroAverages(): Record<RatingKey, null> {
  return RATING_KEYS.reduce((result, key) => ({ ...result, [key]: null }), {} as Record<RatingKey, null>);
}

function normalizeRating(rating: Partial<BrewRating>): BrewRating {
  return RATING_KEYS.reduce((result, key) => {
    const value = rating[key];
    return { ...result, [key]: typeof value === "number" ? value : 0 };
  }, {} as BrewRating);
}

function safeId(value: unknown, fallback = "unknown") {
  const raw = String(value ?? fallback).trim().toLowerCase() || fallback;
  return raw
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140) || fallback;
}

function hashToShard(value: string, shardCount = GLOBAL_SHARD_COUNT) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return String(hash % shardCount).padStart(2, "0");
}

function bucketNumber(key: string, value: number) {
  if (key.toLowerCase().includes("temperature")) return Math.round(value);
  if (key.toLowerCase().includes("time") || key.toLowerCase().includes("seconds")) return Math.round(value / 5) * 5;
  if (key.toLowerCase().includes("grams")) return Math.round(value * 2) / 2;
  return value;
}

function normalizeParameters(parameters: BrewParameters) {
  const normalized: Record<string, string | number | boolean> = {};
  Object.entries(parameters)
    .filter(([, value]) => value !== "" && value != null)
    .sort(([left], [right]) => left.localeCompare(right))
    .forEach(([key, value]) => {
      if (typeof value === "number") normalized[key] = bucketNumber(key, value);
      else if (typeof value === "boolean") normalized[key] = value;
      else normalized[key] = String(value).trim();
    });
  return normalized;
}

function parameterSignature(parameters: Record<string, string | number | boolean>) {
  return Object.entries(parameters)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`)
    .join("|") || "no-parameters";
}

function dimensionTargets(log: BrewLogData) {
  return [
    ["roastLevel", log.coffeeBagSnapshot.roastLevel],
    ["countryRegion", log.coffeeBagSnapshot.countryRegion],
    ["origin", log.coffeeBagSnapshot.origin],
    ["process", log.coffeeBagSnapshot.process],
    ["beanType", log.coffeeBagSnapshot.beanType],
    ["roasterCompany", log.coffeeBagSnapshot.roasterCompany],
    ["brewMethod", log.brewMethodSnapshot.id],
  ].filter(([, value]) => value != null && String(value).trim() !== "");
}

function compositeTraitKey(log: BrewLogData) {
  return [
    `roastLevel=${safeId(log.coffeeBagSnapshot.roastLevel)}`,
    `countryRegion=${safeId(log.coffeeBagSnapshot.countryRegion)}`,
    `process=${safeId(log.coffeeBagSnapshot.process)}`,
  ].join("|");
}

function target(path: string, kind: string, metadata: Record<string, unknown>): AggregateTarget {
  return { path, kind, metadata: { ...metadata, kind, schemaVersion: SCHEMA_VERSION } };
}

function shardPair(rootPath: string, shardId: string, metadata: Record<string, unknown>, kind: string) {
  return [
    target(rootPath, kind, { ...metadata, aggregateMode: "rollup" }),
    target(`${rootPath}/shards/${shardId}`, kind, {
      ...metadata,
      aggregateMode: "shard",
      shardId,
      shardCount: GLOBAL_SHARD_COUNT,
    }),
  ];
}

function buildContribution(brewLogId: string, log: BrewLogData): BrewLogContribution {
  const timestamp = nowIso();
  const rating = normalizeRating(log.rating);
  const normalizedBrewParameters = normalizeParameters(log.brewParameters ?? {});
  const signature = parameterSignature(normalizedBrewParameters);
  const parameterSignatureId = safeId(signature, "no-parameters");
  const methodStatId = `${safeId(log.coffeeBagId)}_${safeId(log.brewMethodId)}`;
  const shardId = hashToShard(brewLogId);
  const targets: AggregateTarget[] = [];
  const dimensions = dimensionTargets(log);
  const compositeKey = compositeTraitKey(log);
  const baseMetadata = {
    userId: log.userId,
    brewLogId,
    coffeeBagId: log.coffeeBagId,
    brewMethodId: log.brewMethodId,
    coffeeBagSnapshot: log.coffeeBagSnapshot,
    brewMethodSnapshot: log.brewMethodSnapshot,
    lastLogAt: log.brewedAt,
  };

  targets.push(target(`users/${log.userId}/analytics/summary`, "userSummary", { userId: log.userId, lastLogAt: log.brewedAt }));
  targets.push(target(`users/${log.userId}/coffeeBagAnalytics/${safeId(log.coffeeBagId)}`, "userCoffeeBag", baseMetadata));
  targets.push(target(`users/${log.userId}/coffeeBagMethodAnalytics/${methodStatId}`, "userCoffeeBagMethod", baseMetadata));
  targets.push(
    target(
      `users/${log.userId}/coffeeBagMethodAnalytics/${methodStatId}/parameterProfiles/${parameterSignatureId}`,
      "userCoffeeBagMethodParameterProfile",
      {
        ...baseMetadata,
        parameterSignature: signature,
        parameterSignatureId,
        brewParameters: normalizedBrewParameters,
      },
    ),
  );

  dimensions.forEach(([dimension, value]) => {
    const bucketId = `${safeId(dimension)}_${safeId(value)}`;
    targets.push(
      target(`users/${log.userId}/preferenceBuckets/${bucketId}`, "userPreferenceBucket", {
        userId: log.userId,
        dimension,
        value,
        bucketId,
        lastLogAt: log.brewedAt,
      }),
    );
  });
  targets.push(
    target(`users/${log.userId}/compositePreferenceBuckets/${safeId(compositeKey)}`, "userCompositePreferenceBucket", {
      userId: log.userId,
      compositeKey,
      roastLevel: log.coffeeBagSnapshot.roastLevel,
      countryRegion: log.coffeeBagSnapshot.countryRegion,
      process: log.coffeeBagSnapshot.process,
      lastLogAt: log.brewedAt,
    }),
  );

  log.equipmentSnapshots.forEach((equipment) => {
    const equipmentId = safeId(equipment.id);
    targets.push(target(`users/${log.userId}/equipmentAnalytics/${equipmentId}`, "userEquipment", { ...baseMetadata, equipmentSnapshot: equipment }));
    targets.push(
      target(`users/${log.userId}/equipmentAnalytics/${equipmentId}/coffeeBuckets/${methodStatId}`, "userEquipmentCoffeeBucket", {
        ...baseMetadata,
        equipmentSnapshot: equipment,
      }),
    );
    dimensions.forEach(([dimension, value]) => {
      const bucketId = `${safeId(dimension)}_${safeId(value)}`;
      targets.push(
        target(`users/${log.userId}/equipmentAnalytics/${equipmentId}/traitBuckets/${bucketId}`, "userEquipmentTraitBucket", {
          userId: log.userId,
          equipmentSnapshot: equipment,
          dimension,
          value,
          bucketId,
          lastLogAt: log.brewedAt,
        }),
      );
    });
  });

  if (log.visibility === "public") {
    const globalBase = {
      coffeeBagId: log.coffeeBagId,
      brewMethodId: log.brewMethodId,
      coffeeBagSnapshot: log.coffeeBagSnapshot,
      brewMethodSnapshot: log.brewMethodSnapshot,
      publicOnly: true,
      lastLogAt: log.brewedAt,
    };
    targets.push(...shardPair(`globalCoffeeBagAnalytics/${safeId(log.coffeeBagId)}`, shardId, globalBase, "globalCoffeeBag"));
    targets.push(
      ...shardPair(
        `globalCoffeeBagAnalytics/${safeId(log.coffeeBagId)}/brewMethods/${safeId(log.brewMethodId)}`,
        shardId,
        globalBase,
        "globalCoffeeBagMethod",
      ),
    );
    targets.push(
      ...shardPair(
        `globalCoffeeBagAnalytics/${safeId(log.coffeeBagId)}/brewMethods/${safeId(log.brewMethodId)}/parameterProfiles/${parameterSignatureId}`,
        shardId,
        { ...globalBase, parameterSignature: signature, parameterSignatureId, brewParameters: normalizedBrewParameters },
        "globalCoffeeBagMethodParameterProfile",
      ),
    );
    log.equipmentSnapshots.forEach((equipment) => {
      targets.push(
        ...shardPair(
          `globalCoffeeBagAnalytics/${safeId(log.coffeeBagId)}/brewMethods/${safeId(log.brewMethodId)}/equipmentBuckets/${safeId(equipment.id)}`,
          shardId,
          { ...globalBase, equipmentSnapshot: equipment },
          "globalCoffeeBagMethodEquipmentBucket",
        ),
      );
      targets.push(
        ...shardPair(
          `globalCoffeeBagAnalytics/${safeId(log.coffeeBagId)}/brewMethods/${safeId(log.brewMethodId)}/equipmentTypeBuckets/${safeId(equipment.equipmentType)}`,
          shardId,
          { ...globalBase, equipmentType: equipment.equipmentType },
          "globalCoffeeBagMethodEquipmentTypeBucket",
        ),
      );
      targets.push(
        ...shardPair(
          `globalRecommendationBuckets/${safeId(`${log.coffeeBagId}_${log.brewMethodId}_${equipment.id}`)}`,
          shardId,
          { ...globalBase, equipmentSnapshot: equipment, parameterSignature: signature, parameterSignatureId, brewParameters: normalizedBrewParameters },
          "globalRecommendationExactEquipment",
        ),
      );
      targets.push(
        ...shardPair(
          `globalRecommendationBuckets/${safeId(`${log.coffeeBagId}_${log.brewMethodId}_${equipment.equipmentType}`)}`,
          shardId,
          { ...globalBase, equipmentType: equipment.equipmentType, parameterSignature: signature, parameterSignatureId, brewParameters: normalizedBrewParameters },
          "globalRecommendationEquipmentType",
        ),
      );
    });
  }

  return {
    brewLogId,
    userId: log.userId,
    sourceUpdatedAt: log.updatedAt,
    sourceDeleted: false,
    visibility: log.visibility,
    publicEligible: log.visibility === "public",
    rating,
    coffeeBag: log.coffeeBagSnapshot,
    brewMethod: log.brewMethodSnapshot,
    equipment: log.equipmentSnapshots,
    brewParameters: log.brewParameters ?? {},
    normalizedBrewParameters,
    parameterSignature: signature,
    parameterSignatureId,
    traitKeys: dimensions.map(([dimension, value]) => `${dimension}:${value}`),
    aggregateTargets: targets,
    globalShardId: shardId,
    globalShardCount: GLOBAL_SHARD_COUNT,
    schemaVersion: SCHEMA_VERSION,
    appliedAt: timestamp,
  };
}

function addDelta(deltas: Map<string, AggregateDelta>, contribution: BrewLogContribution, sign: 1 | -1) {
  contribution.aggregateTargets.forEach((aggregateTarget) => {
    const current = deltas.get(aggregateTarget.path) ?? {
      count: 0,
      sums: zeroSums(),
      metadata: aggregateTarget.metadata,
      kind: aggregateTarget.kind,
    };
    current.count += sign;
    RATING_KEYS.forEach((key) => {
      current.sums[key] += sign * contribution.rating[key];
    });
    if (sign > 0) {
      current.metadata = aggregateTarget.metadata;
      current.kind = aggregateTarget.kind;
    }
    deltas.set(aggregateTarget.path, current);
  });
}

function applyDeltaToAccumulator(existing: FirebaseFirestore.DocumentData | undefined, delta: AggregateDelta, timestamp: string): RatingAccumulator & Record<string, unknown> {
  const oldCount = typeof existing?.count === "number" ? existing.count : 0;
  const oldSums = existing?.sums && typeof existing.sums === "object" ? existing.sums as Partial<Record<RatingKey, number>> : {};
  const nextCount = Math.max(0, oldCount + delta.count);
  const nextSums = zeroSums();

  RATING_KEYS.forEach((key) => {
    const value = (oldSums[key] ?? 0) + delta.sums[key];
    nextSums[key] = nextCount > 0 ? value : 0;
  });

  const averages = nextCount > 0
    ? RATING_KEYS.reduce((result, key) => ({ ...result, [key]: nextSums[key] / nextCount }), {} as Record<RatingKey, number>)
    : zeroAverages();

  return {
    ...delta.metadata,
    count: nextCount,
    sums: nextSums,
    averages,
    updatedAt: timestamp,
    schemaVersion: SCHEMA_VERSION,
  };
}

async function writeAggregateDeltas(transaction: Transaction, deltas: Map<string, AggregateDelta>) {
  const timestamp = nowIso();
  const entries = [...deltas.entries()].filter(([, delta]) => delta.count !== 0 || RATING_KEYS.some((key) => delta.sums[key] !== 0));
  const snapshots = await Promise.all(entries.map(([path]) => transaction.get(db.doc(path))));

  entries.forEach(([path, delta], index) => {
    const snapshot = snapshots[index];
    const nextData = applyDeltaToAccumulator(snapshot.exists ? snapshot.data() : undefined, delta, timestamp);
    transaction.set(db.doc(path), nextData, { merge: true });
  });
}

export const aggregateBrewLog = onDocumentWritten("brewLogs/{brewLogId}", async (event) => {
  const brewLogId = event.params.brewLogId;
  const after = event.data?.after;
  const desiredContribution = after?.exists ? buildContribution(brewLogId, after.data() as BrewLogData) : null;
  const contributionRef = db.collection("brewLogAggregateContributions").doc(brewLogId);

  await db.runTransaction(async (transaction) => {
    const storedContributionSnapshot = await transaction.get(contributionRef);
    const storedContribution = storedContributionSnapshot.exists ? storedContributionSnapshot.data() as BrewLogContribution : null;
    const deltas = new Map<string, AggregateDelta>();

    if (storedContribution) addDelta(deltas, storedContribution, -1);
    if (desiredContribution) addDelta(deltas, desiredContribution, 1);

    await writeAggregateDeltas(transaction, deltas);

    if (desiredContribution) {
      transaction.set(contributionRef, desiredContribution);
    } else {
      transaction.delete(contributionRef);
    }
  });

  logger.info("Aggregated brew log", {
    brewLogId,
    userId: desiredContribution?.userId,
    targetCount: desiredContribution?.aggregateTargets.length ?? 0,
    publicEligible: desiredContribution?.publicEligible ?? false,
    schemaVersion: SCHEMA_VERSION,
  });
});
