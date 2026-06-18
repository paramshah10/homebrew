import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type QuerySnapshot,
} from "firebase/firestore";
import { db } from "./firebase";
import { nowIso } from "./dates";
import type {
  AppUser,
  BrewAnalyticsBucket,
  BrewLog,
  BrewMethod,
  CoffeeBag,
  Equipment,
  Product,
  Roaster,
  UserCoffeeBagLink,
  UserCoffeeBagStatus,
  UserEquipmentLink,
} from "../types";

export type CoffeeBagInput = Omit<CoffeeBag, "id" | "createdByUserId" | "createdAt" | "updatedAt">;
export type EquipmentInput = Omit<Equipment, "id" | "createdByUserId" | "createdAt" | "updatedAt">;
export type BrewLogInput = Omit<BrewLog, "id" | "userId" | "createdAt" | "updatedAt">;
export type RoasterInput = Omit<Roaster, "id" | "createdByUserId" | "createdAt" | "updatedAt">;
export type ProductInput = Omit<Product, "id" | "createdByUserId" | "createdAt" | "updatedAt">;

type Subscriber<T> = (items: T[]) => void;
type DocumentSubscriber<T> = (item: T | null) => void;
type ErrorHandler = (error: Error) => void;

function mapSnapshot<T>(snapshot: QuerySnapshot<DocumentData>): T[] {
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as T);
}

function mapDocument<T>(snapshot: { id: string; exists: () => boolean; data: () => DocumentData | undefined }): T | null {
  return snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as T) : null;
}

function sanitizeCoffeeBagInput(input: CoffeeBagInput) {
  const { roastDate: _legacyRoastDate, ...data } = input as CoffeeBagInput & { roastDate?: string };
  return data;
}

export function analyticsBucketId(value: string, fallback = "unknown") {
  const raw = String(value || fallback).trim().toLowerCase() || fallback;
  return raw
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140) || fallback;
}

function subscribeCollection<T>(
  collectionName: string,
  subscriber: Subscriber<T>,
  onError?: ErrorHandler,
  sortField = "createdAt",
) {
  return onSnapshot(
    query(collection(db, collectionName), orderBy(sortField, "desc")),
    (snapshot) => subscriber(mapSnapshot<T>(snapshot)),
    onError,
  );
}

function subscribeDocument<T>(path: string, subscriber: DocumentSubscriber<T>, onError?: ErrorHandler) {
  return onSnapshot(
    doc(db, path),
    (snapshot) => subscriber(mapDocument<T>(snapshot)),
    onError,
  );
}

export async function upsertUserProfile(user: AppUser): Promise<void> {
  const ref = doc(db, "users", user.id);
  const existing = await getDoc(ref);
  await setDoc(
    ref,
    existing.exists()
      ? {
          displayName: user.displayName,
          email: user.email,
        }
      : user,
    { merge: true },
  );
}

export function subscribeCoffeeBags(subscriber: Subscriber<CoffeeBag>, onError?: ErrorHandler) {
  return subscribeCollection<CoffeeBag>("coffeeBags", subscriber, onError, "name");
}

export function subscribeUserCoffeeBagLinks(userId: string, subscriber: Subscriber<UserCoffeeBagLink>, onError?: ErrorHandler) {
  return onSnapshot(
    query(collection(db, "users", userId, "coffeeLinks"), orderBy("updatedAt", "desc")),
    (snapshot) => subscriber(mapSnapshot<UserCoffeeBagLink>(snapshot)),
    onError,
  );
}

export async function addCoffeeBagToUser(
  userId: string,
  coffeeBagId: string,
  status: UserCoffeeBagStatus = "current",
): Promise<void> {
  const timestamp = nowIso();
  await setDoc(
    doc(db, "users", userId, "coffeeLinks", coffeeBagId),
    {
      coffeeBagId,
      status,
      addedAt: timestamp,
      updatedAt: timestamp,
    },
    { merge: true },
  );
}

export async function updateUserCoffeeBagStatus(
  userId: string,
  coffeeBagId: string,
  status: UserCoffeeBagStatus,
  lastBrewedAt?: string,
): Promise<void> {
  const timestamp = nowIso();
  await setDoc(
    doc(db, "users", userId, "coffeeLinks", coffeeBagId),
    {
      coffeeBagId,
      status,
      updatedAt: timestamp,
      ...(lastBrewedAt ? { lastBrewedAt } : {}),
    },
    { merge: true },
  );
}

export function subscribeRoasters(subscriber: Subscriber<Roaster>, onError?: ErrorHandler) {
  return subscribeCollection<Roaster>("roasters", subscriber, onError, "name");
}

export async function createRoaster(input: RoasterInput, userId: string): Promise<string> {
  const timestamp = nowIso();
  const ref = await addDoc(collection(db, "roasters"), {
    ...input,
    createdByUserId: userId,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  return ref.id;
}

export async function updateRoaster(id: string, input: RoasterInput): Promise<void> {
  await updateDoc(doc(db, "roasters", id), {
    ...input,
    updatedAt: nowIso(),
  });
}

export async function deleteRoaster(id: string): Promise<void> {
  await deleteDoc(doc(db, "roasters", id));
}

export function subscribeProducts(subscriber: Subscriber<Product>, onError?: ErrorHandler) {
  return subscribeCollection<Product>("products", subscriber, onError, "name");
}

export async function createProduct(input: ProductInput, userId: string): Promise<string> {
  const timestamp = nowIso();
  const ref = await addDoc(collection(db, "products"), {
    ...input,
    createdByUserId: userId,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  return ref.id;
}

export async function updateProduct(id: string, input: ProductInput): Promise<void> {
  await updateDoc(doc(db, "products", id), {
    ...input,
    updatedAt: nowIso(),
  });
}

export async function deleteProduct(id: string): Promise<void> {
  await deleteDoc(doc(db, "products", id));
}

export async function createCoffeeBag(input: CoffeeBagInput, userId: string): Promise<string> {
  const timestamp = nowIso();
  const ref = await addDoc(collection(db, "coffeeBags"), {
    ...sanitizeCoffeeBagInput(input),
    createdByUserId: userId,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  await addCoffeeBagToUser(userId, ref.id, "current");
  return ref.id;
}

export async function updateCoffeeBag(id: string, input: CoffeeBagInput): Promise<void> {
  await updateDoc(doc(db, "coffeeBags", id), {
    ...sanitizeCoffeeBagInput(input),
    roastDate: deleteField(),
    updatedAt: nowIso(),
  });
}

export async function deleteCoffeeBag(id: string): Promise<void> {
  await deleteDoc(doc(db, "coffeeBags", id));
}

export function subscribeEquipment(subscriber: Subscriber<Equipment>, onError?: ErrorHandler) {
  return subscribeCollection<Equipment>("equipment", subscriber, onError, "name");
}

export function subscribeUserEquipmentLinks(userId: string, subscriber: Subscriber<UserEquipmentLink>, onError?: ErrorHandler) {
  return onSnapshot(
    query(collection(db, "users", userId, "equipmentLinks"), orderBy("addedAt", "desc")),
    (snapshot) => subscriber(mapSnapshot<UserEquipmentLink>(snapshot)),
    onError,
  );
}

export async function addEquipmentToUser(userId: string, equipmentId: string): Promise<void> {
  await setDoc(doc(db, "users", userId, "equipmentLinks", equipmentId), {
    equipmentId,
    addedAt: nowIso(),
  });
}

export async function removeEquipmentFromUser(userId: string, equipmentId: string): Promise<void> {
  await deleteDoc(doc(db, "users", userId, "equipmentLinks", equipmentId));
}

export async function createEquipment(input: EquipmentInput, userId: string): Promise<string> {
  const timestamp = nowIso();
  const ref = await addDoc(collection(db, "equipment"), {
    ...input,
    createdByUserId: userId,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  await addEquipmentToUser(userId, ref.id);
  return ref.id;
}

export async function updateEquipment(id: string, input: EquipmentInput): Promise<void> {
  await updateDoc(doc(db, "equipment", id), {
    ...input,
    updatedAt: nowIso(),
  });
}

export async function deleteEquipment(id: string): Promise<void> {
  await deleteDoc(doc(db, "equipment", id));
}

export function subscribeBrewMethods(subscriber: Subscriber<BrewMethod>, onError?: ErrorHandler) {
  return subscribeCollection<BrewMethod>("brewMethods", subscriber, onError, "name");
}

export function subscribeBrewLogsForUser(userId: string, subscriber: Subscriber<BrewLog>, onError?: ErrorHandler) {
  return onSnapshot(
    query(collection(db, "brewLogs"), where("userId", "==", userId), orderBy("brewedAt", "desc")),
    (snapshot) => subscriber(mapSnapshot<BrewLog>(snapshot)),
    onError,
  );
}

export async function createBrewLog(input: BrewLogInput, userId: string): Promise<string> {
  const timestamp = nowIso();
  const ref = await addDoc(collection(db, "brewLogs"), {
    ...input,
    visibility: input.visibility ?? "public",
    userId,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  await updateUserCoffeeBagStatus(userId, input.coffeeBagId, "current", input.brewedAt);
  return ref.id;
}

export async function updateBrewLog(id: string, input: BrewLogInput): Promise<void> {
  await updateDoc(doc(db, "brewLogs", id), {
    ...input,
    visibility: input.visibility ?? "public",
    updatedAt: nowIso(),
  });
}

export async function deleteBrewLog(id: string): Promise<void> {
  await deleteDoc(doc(db, "brewLogs", id));
}

export function subscribeUserAnalyticsSummary(userId: string, subscriber: DocumentSubscriber<BrewAnalyticsBucket>, onError?: ErrorHandler) {
  return subscribeDocument<BrewAnalyticsBucket>(`users/${userId}/analytics/summary`, subscriber, onError);
}

export function subscribeUserCoffeeBagAnalytics(userId: string, coffeeBagId: string, subscriber: DocumentSubscriber<BrewAnalyticsBucket>, onError?: ErrorHandler) {
  return subscribeDocument<BrewAnalyticsBucket>(`users/${userId}/coffeeBagAnalytics/${analyticsBucketId(coffeeBagId)}`, subscriber, onError);
}

export function subscribeUserCoffeeBagMethodAnalytics(
  userId: string,
  coffeeBagId: string,
  brewMethodId: string,
  subscriber: DocumentSubscriber<BrewAnalyticsBucket>,
  onError?: ErrorHandler,
) {
  return subscribeDocument<BrewAnalyticsBucket>(
    `users/${userId}/coffeeBagMethodAnalytics/${analyticsBucketId(`${coffeeBagId}_${brewMethodId}`)}`,
    subscriber,
    onError,
  );
}

export function subscribeUserEquipmentAnalytics(userId: string, equipmentId: string, subscriber: DocumentSubscriber<BrewAnalyticsBucket>, onError?: ErrorHandler) {
  return subscribeDocument<BrewAnalyticsBucket>(`users/${userId}/equipmentAnalytics/${analyticsBucketId(equipmentId)}`, subscriber, onError);
}

export function subscribeGlobalCoffeeBagAnalytics(coffeeBagId: string, subscriber: DocumentSubscriber<BrewAnalyticsBucket>, onError?: ErrorHandler) {
  return subscribeDocument<BrewAnalyticsBucket>(`globalCoffeeBagAnalytics/${analyticsBucketId(coffeeBagId)}`, subscriber, onError);
}

export function subscribeGlobalCoffeeBagMethodAnalytics(
  coffeeBagId: string,
  brewMethodId: string,
  subscriber: DocumentSubscriber<BrewAnalyticsBucket>,
  onError?: ErrorHandler,
) {
  return subscribeDocument<BrewAnalyticsBucket>(
    `globalCoffeeBagAnalytics/${analyticsBucketId(coffeeBagId)}/brewMethods/${analyticsBucketId(brewMethodId)}`,
    subscriber,
    onError,
  );
}

export function subscribeGlobalRecommendationBucket(bucketKey: string, subscriber: DocumentSubscriber<BrewAnalyticsBucket>, onError?: ErrorHandler) {
  return subscribeDocument<BrewAnalyticsBucket>(`globalRecommendationBuckets/${analyticsBucketId(bucketKey)}`, subscriber, onError);
}
