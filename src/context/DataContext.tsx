import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { brewMethods as seedBrewMethods } from "../data/brewMethods";
import {
  subscribeBrewLogsForUser,
  subscribeBrewMethods,
  subscribeCoffeeBags,
  subscribeEquipment,
} from "../lib/firestore";
import type { BrewLog, BrewMethod, CoffeeBag, Equipment } from "../types";
import { useAuth } from "./AuthContext";

interface DataContextValue {
  coffeeBags: CoffeeBag[];
  brewMethods: BrewMethod[];
  equipment: Equipment[];
  brewLogs: BrewLog[];
  loading: boolean;
  error: string | null;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [coffeeBags, setCoffeeBags] = useState<CoffeeBag[]>([]);
  const [brewMethods, setBrewMethods] = useState<BrewMethod[]>(seedBrewMethods);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [brewLogs, setBrewLogs] = useState<BrewLog[]>([]);
  const [pendingSources, setPendingSources] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setCoffeeBags([]);
      setEquipment([]);
      setBrewLogs([]);
      setPendingSources(0);
      return;
    }

    setPendingSources(4);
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
      subscribeCoffeeBags(setReady(setCoffeeBags), handleError),
      subscribeBrewMethods(setReady(setBrewMethods, (items) => (items.length > 0 ? items : seedBrewMethods)), handleError),
      subscribeEquipment(setReady(setEquipment), handleError),
      subscribeBrewLogsForUser(user.uid, setReady(setBrewLogs), handleError),
    ];

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [user]);

  const value = useMemo(
    () => ({ coffeeBags, brewMethods, equipment, brewLogs, loading: pendingSources > 0, error }),
    [coffeeBags, brewMethods, equipment, brewLogs, pendingSources, error],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used inside DataProvider");
  return context;
}
