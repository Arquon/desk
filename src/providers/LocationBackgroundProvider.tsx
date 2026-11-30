import { getModalRouteBackground } from "@/router/router";
import React, { type FC, createContext, useContext, type PropsWithChildren } from "react";
import { useLocation } from "react-router-dom";

type LocationBackgroundContextType = Location | string | undefined;

const LocationBackgroundContext = createContext<LocationBackgroundContextType>(undefined);

export const LocationBackgroundProvider: FC<PropsWithChildren> = ({ children }) => {
   const location = useLocation();

   const locationBackground: LocationBackgroundContextType = location.state?.background ?? getModalRouteBackground(location.pathname);

   return <LocationBackgroundContext.Provider value={locationBackground}>{children}</LocationBackgroundContext.Provider>;
};

export function useLocationBackground(): LocationBackgroundContextType {
   return useContext(LocationBackgroundContext);
}
