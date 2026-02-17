import React, { createContext, useContext, useMemo, useState } from "react";

const LocationFilterContext = createContext(null);

export function LocationFilterProvider({ children }) {
  const [location, setLocationState] = useState(null);
  // location shape:
  // { lat: number, lng: number, label: string }

  const setLocation = (loc) => setLocationState(loc);
  const clearLocation = () => setLocationState(null);

  const value = useMemo(
    () => ({ location, setLocation, clearLocation }),
    [location]
  );

  return (
    <LocationFilterContext.Provider value={value}>
      {children}
    </LocationFilterContext.Provider>
  );
}

export function useLocationFilter() {
  const ctx = useContext(LocationFilterContext);
  if (!ctx) throw new Error("useLocationFilter must be used within LocationFilterProvider");
  return ctx;
}
