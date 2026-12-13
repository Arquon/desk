import { useFetchUserDataQueryState } from "@/store/user/api";
import React, { type ReactNode } from "react";
import { Navigate } from "react-router-dom";

interface WithoutAuthProps {
   to?: string | Location;
   children: ReactNode;
}

export const WithoutAuth = ({ children, to = "/" }: WithoutAuthProps) => {
   const { data, isLoading } = useFetchUserDataQueryState();

   if (isLoading) return null;
   if (data) return <Navigate to={to} replace />;
   return <>{children}</>;
};
