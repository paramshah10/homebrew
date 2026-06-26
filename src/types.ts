export type RoastLevel = "light" | "medium-light" | "medium" | "medium-dark" | "dark";
export type CoffeeProcess = "washed" | "natural" | "honey" | "anaerobic" | "anaerobic fermentation" | "banana washed" | "anaerobic washed" | "anaerobic naturals" | "culture" | "co-ferment" | "experimental" | "thermal shocked" | "other";
export type BeanType = "arabica" | "robusta" | "blend" | "unknown";
export type ParameterType = "number" | "text" | "select";
export type ProductType = "coffee" | "equipment";
export type ProductStatus = "active" | "archived" | "coming-soon";
export type UserCoffeeBagStatus = "current" | "past";
export type BrewLogVisibility = "private" | "public";

export interface AppUser {
  id: string;
  displayName: string;
  email: string;
  createdAt: string;
}

export interface BrewParameterDefinition {
  key: string;
  label: string;
  type: ParameterType;
  unit?: string;
  options?: string[];
  required: boolean;
}

export interface IdealOutputDefinition {
  outputParameterKey: string;
  outputLabel: string;
  inputParameterKey?: string;
  targetValue?: number;
  targetRatio?: number;
  toleranceValue?: number;
  toleranceRatio?: number;
  unit: string;
}

export interface BrewMethod {
  id: string;
  name: string;
  idealOutput?: IdealOutputDefinition;
  allowedParameters: BrewParameterDefinition[];
  allowedParameterKeys: string[];
  requiredParameterKeys: string[];
}

export interface CoffeeBag {
  id: string;
  productId?: string;
  roasterId?: string;
  name: string;
  roasterCompany: string;
  origin: string;
  countryRegion: string;
  roastLevel: RoastLevel;
  process: CoffeeProcess;
  beanType: BeanType;
  tastingNotes: string[];
  imageUrl?: string;
  imagePath?: string;
  producer?: string;
  variety?: string;
  altitudeMeters?: number;
  quantityGrams?: number;
  caffeine?: string;
  description?: string;
  recommendedBrewMethods?: string[];
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Roaster {
  id: string;
  name: string;
  slug: string;
  countryRegion: string;
  website?: string;
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Equipment {
  id: string;
  productId?: string;
  name: string;
  brand: string;
  model?: string;
  equipmentType: string;
  imageUrl?: string;
  imagePath?: string;
  compatibleBrewMethods: string[];
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserEquipmentLink {
  id: string;
  equipmentId: string;
  addedAt: string;
}

export interface UserCoffeeBagLink {
  id: string;
  coffeeBagId: string;
  status: UserCoffeeBagStatus;
  addedAt: string;
  updatedAt: string;
  lastBrewedAt?: string;
}

export interface ProductBase {
  id: string;
  productType: ProductType;
  name: string;
  parentId?: string;
  parentName?: string;
  status: ProductStatus;
  searchKeywords: string[];
  createdByUserId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CoffeeProduct extends ProductBase {
  productType: "coffee";
  parentId: string;
  parentName: string;
  coffee: Omit<CoffeeBag, "id" | "productId" | "createdByUserId" | "createdAt" | "updatedAt">;
}

export interface EquipmentProduct extends ProductBase {
  productType: "equipment";
  equipment: Omit<Equipment, "id" | "productId" | "createdByUserId" | "createdAt" | "updatedAt">;
}

export type Product = CoffeeProduct | EquipmentProduct;

export interface BrewRating {
  overall: number;
  acidity: number;
  bitterness: number;
  sweetness: number;
  body: number;
  aroma: number;
  aftertaste: number;
}

export type BrewParameters = Record<string, string | number | boolean>;

export interface CoffeeBagSnapshot {
  id: string;
  name: string;
  roasterCompany: string;
  origin: string;
  countryRegion: string;
  roastLevel: RoastLevel;
  process: CoffeeProcess;
  beanType: BeanType;
}

export interface BrewMethodSnapshot {
  id: string;
  name: string;
}

export interface EquipmentSnapshot {
  id: string;
  name: string;
  equipmentType: string;
}

export interface BrewLog {
  id: string;
  userId: string;
  coffeeBagId: string;
  brewMethodId: string;
  equipmentIds: string[];
  brewParameters: BrewParameters;
  rating: BrewRating;
  notes: string;
  visibility?: BrewLogVisibility;
  brewedAt: string;
  createdAt: string;
  updatedAt: string;
  coffeeBagSnapshot: CoffeeBagSnapshot;
  brewMethodSnapshot: BrewMethodSnapshot;
  equipmentSnapshots: EquipmentSnapshot[];
}

export interface CoffeeBagBrewMethodStats {
  id: string;
  coffeeBagId: string;
  brewMethodId: string;
  averageOverallRating: number;
  averageAcidity: number;
  averageBitterness: number;
  averageSweetness: number;
  averageBody: number;
  averageAroma: number;
  averageAftertaste: number;
  ratingCount: number;
  updatedAt: string;
}

export type RatingSums = Record<keyof BrewRating, number>;
export type RatingAverages = Record<keyof BrewRating, number | null>;

export interface RatingAggregate {
  count: number;
  sums: RatingSums;
  averages: RatingAverages;
  updatedAt: string;
  schemaVersion: number;
  lastLogAt?: string;
}

export interface BrewAnalyticsBucket extends RatingAggregate {
  id: string;
  kind: string;
  userId?: string;
  coffeeBagId?: string;
  brewMethodId?: string;
  equipmentId?: string;
  equipmentType?: string;
  dimension?: string;
  value?: string;
  bucketId?: string;
  compositeKey?: string;
  parameterSignature?: string;
  parameterSignatureId?: string;
  brewParameters?: BrewParameters;
  coffeeBagSnapshot?: CoffeeBagSnapshot;
  brewMethodSnapshot?: BrewMethodSnapshot;
  equipmentSnapshot?: EquipmentSnapshot;
  aggregateMode?: "rollup" | "shard";
  shardId?: string;
  shardCount?: number;
  publicOnly?: boolean;
}

export interface BrewLogAggregateContribution {
  id: string;
  brewLogId: string;
  userId: string;
  sourceUpdatedAt: string;
  sourceDeleted: false;
  publicEligible: boolean;
  rating: BrewRating;
  coffeeBag: CoffeeBagSnapshot;
  brewMethod: BrewMethodSnapshot;
  equipment: EquipmentSnapshot[];
  brewParameters: BrewParameters;
  normalizedBrewParameters: BrewParameters;
  parameterSignature: string;
  parameterSignatureId: string;
  traitKeys: string[];
  aggregateTargets: Array<{
    path: string;
    kind: string;
    metadata: Record<string, unknown>;
  }>;
  globalShardId: string;
  globalShardCount: number;
  schemaVersion: number;
  appliedAt: string;
}

export interface AverageStat {
  id: string;
  label: string;
  average: number;
  count: number;
}

export interface PersonalAnalytics {
  totalLogs: number;
  averageOverall: number | null;
  averageByCoffeeBag: AverageStat[];
  averageByBrewMethod: AverageStat[];
  averageByEquipment: AverageStat[];
  averageByRoastLevel: AverageStat[];
  averageByOrigin: AverageStat[];
  averageByProcess: AverageStat[];
  averageByRoasterCompany: AverageStat[];
  averageByBeanType: AverageStat[];
  mostUsedCoffeeBags: AverageStat[];
  mostUsedBrewMethods: AverageStat[];
  mostUsedEquipment: AverageStat[];
  bestCoffeeBag?: AverageStat;
  bestBrewMethod?: AverageStat;
  bestEquipment?: AverageStat;
  bestRoastLevel?: AverageStat;
  bestOrigin?: AverageStat;
  bestProcess?: AverageStat;
  bestBeanType?: AverageStat;
  bestRoasterCompany?: AverageStat;
}
