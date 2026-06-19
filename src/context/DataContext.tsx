import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { brewMethods as seedBrewMethods } from "../data/brewMethods";
import {
  subscribeBrewLogsForUser,
  subscribeBrewMethods,
  subscribeCoffeeBags,
  subscribeEquipment,
  subscribeUserCoffeeBagLinks,
  subscribeUserEquipmentLinks,
} from "../lib/firestore";
import type { BrewLog, BrewMethod, CoffeeBag, Equipment, UserCoffeeBagLink, UserEquipmentLink } from "../types";
import { useAuth } from "./AuthContext";

interface DataContextValue {
  allCoffeeBags: CoffeeBag[];
  coffeeBags: CoffeeBag[];
  userCoffeeBagLinks: UserCoffeeBagLink[];
  currentCoffeeBags: CoffeeBag[];
  pastCoffeeBags: CoffeeBag[];
  allEquipment: Equipment[];
  brewMethods: BrewMethod[];
  equipment: Equipment[];
  userEquipmentLinks: UserEquipmentLink[];
  brewLogs: BrewLog[];
  loading: boolean;
  error: string | null;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

function mergeBrewMethodsWithSeed(methods: BrewMethod[]) {
  if (methods.length === 0) return seedBrewMethods;
  const seedById = new Map(seedBrewMethods.map((method) => [method.id, method]));
  return methods.map((method) => {
    const seed = seedById.get(method.id);
    return seed ? { ...seed, ...method, idealOutput: method.idealOutput ?? seed.idealOutput } : method;
  });
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [allCoffeeBags, setAllCoffeeBags] = useState<CoffeeBag[]>([]);
  const [userCoffeeBagLinks, setUserCoffeeBagLinks] = useState<UserCoffeeBagLink[]>([]);
  const [brewMethods, setBrewMethods] = useState<BrewMethod[]>(seedBrewMethods);
  const [allEquipment, setAllEquipment] = useState<Equipment[]>([]);
  const [userEquipmentLinks, setUserEquipmentLinks] = useState<UserEquipmentLink[]>([]);
  const [brewLogs, setBrewLogs] = useState<BrewLog[]>([]);
  const [pendingSources, setPendingSources] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setAllCoffeeBags([]);
      setUserCoffeeBagLinks([]);
      setAllEquipment([]);
      setUserEquipmentLinks([]);
      setBrewLogs([]);
      setPendingSources(0);
      return;
    }

    setPendingSources(6);
    const handleError = (caught: Error) => {
      setError(caught.message);
      setPendingSources((count) => Math.max(0, count - 1));
    };
    const markReady = () => setPendingSources((count) => Math.max(0, count - 1));
    const setReady = <T,>(setter: (items: T[]) => void, transform?: (items: T[]) => T[]) => {
      return (items: T[]) => {
        setter(transform ? transform(items) : items);
        markReady();
      };
    };

    const unsubscribers = [
      subscribeCoffeeBags(setReady(setAllCoffeeBags), handleError),
      subscribeUserCoffeeBagLinks(user.uid, setReady(setUserCoffeeBagLinks), handleError),
      subscribeBrewMethods(setReady(setBrewMethods, mergeBrewMethodsWithSeed), handleError),
      subscribeEquipment(setReady(setAllEquipment), handleError),
      subscribeUserEquipmentLinks(user.uid, setReady(setUserEquipmentLinks), handleError),
      subscribeBrewLogsForUser(user.uid, setReady(setBrewLogs), handleError),
    ];

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [user]);

  const linkedCoffeeIds = useMemo(() => new Set(userCoffeeBagLinks.map((link) => link.coffeeBagId)), [userCoffeeBagLinks]);
  const linkedEquipmentIds = useMemo(() => new Set(userEquipmentLinks.map((link) => link.equipmentId)), [userEquipmentLinks]);

  const coffeeBags = useMemo(
    () => allCoffeeBags.filter((bag) => linkedCoffeeIds.has(bag.id)),
    [allCoffeeBags, linkedCoffeeIds],
  );
  const currentCoffeeBags = useMemo(() => {
    const currentIds = new Set(userCoffeeBagLinks.filter((link) => link.status === "current").map((link) => link.coffeeBagId));
    return allCoffeeBags.filter((bag) => currentIds.has(bag.id));
  }, [allCoffeeBags, userCoffeeBagLinks]);
  const pastCoffeeBags = useMemo(() => {
    const pastLinks = new Map(userCoffeeBagLinks.filter((link) => link.status === "past").map((link) => [link.coffeeBagId, link]));
    return allCoffeeBags
      .filter((bag) => pastLinks.has(bag.id))
      .sort((a, b) => (pastLinks.get(b.id)?.lastBrewedAt ?? "").localeCompare(pastLinks.get(a.id)?.lastBrewedAt ?? ""));
  }, [allCoffeeBags, userCoffeeBagLinks]);
  const equipment = useMemo(
    () => allEquipment.filter((item) => linkedEquipmentIds.has(item.id)),
    [allEquipment, linkedEquipmentIds],
  );
  const visibleBrewLogs = useMemo(
    () => brewLogs.filter((log) => linkedCoffeeIds.has(log.coffeeBagId) && log.equipmentIds.every((id) => linkedEquipmentIds.has(id))),
    [brewLogs, linkedCoffeeIds, linkedEquipmentIds],
  );

  const value = useMemo(
    () => ({
      allCoffeeBags,
      coffeeBags,
      userCoffeeBagLinks,
      currentCoffeeBags,
      pastCoffeeBags,
      allEquipment,
      brewMethods,
      equipment,
      userEquipmentLinks,
      brewLogs: visibleBrewLogs,
      loading: pendingSources > 0,
      error,
    }),
    [
      allCoffeeBags,
      coffeeBags,
      userCoffeeBagLinks,
      currentCoffeeBags,
      pastCoffeeBags,
      allEquipment,
      brewMethods,
      equipment,
      userEquipmentLinks,
      visibleBrewLogs,
      pendingSources,
      error,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used inside DataProvider");
  return context;
}
