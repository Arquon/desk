import { useAppSelector } from "@/store/store";
import React, { type ReactNode } from "react";
import { Navigate } from "react-router-dom";

interface AuthRequireProps {
   to?: string | Location;
   children: ReactNode;
}

export const WithoutAuth = ({ children, to = "/" }: AuthRequireProps) => {
   const { user } = useAppSelector((state) => state.user);
   if (user) return <Navigate to={to} replace />;
   return <>{children}</>;
};
