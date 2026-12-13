import { useFetchUserDataQueryState } from "@/store/user/api";
import React, { type PropsWithChildren, type FC } from "react";
import { Navigate, useLocation } from "react-router-dom";

interface AuthRequireProps {
   to?: string | Location;
}

export const AuthRequire: FC<PropsWithChildren<AuthRequireProps>> = ({ children, to = "/login" }) => {
   const { data, isLoading } = useFetchUserDataQueryState();
   const location = useLocation();

   if (isLoading) return null;
   if (!data) return <Navigate to={to} state={{ from: location }} />;
   return <>{children}</>;
};
