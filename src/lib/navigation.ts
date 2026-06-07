import { useEffect, useState } from "react";

export function navigate(path: string): void {
  window.location.hash = path;
}

export function useHashRoute(): string {
  const [route, setRoute] = useState(() => window.location.hash.replace(/^#/, "") || "/dashboard");

  useEffect(() => {
    function handleHashChange() {
      setRoute(window.location.hash.replace(/^#/, "") || "/dashboard");
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  return route;
}
