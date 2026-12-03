import React from "react";
import { toastError } from "@/utils/functions";
import { type ComponentProps, useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";

interface RedirectWithToastProps extends ComponentProps<typeof Navigate> {
   error: string;
}

export const RedirectWithToast = ({ error, ...restProps }: RedirectWithToastProps) => {
   const shown = useRef(false);

   useEffect(() => {
      if (shown.current) return;

      shown.current = true;

      toastError(error);
   }, [error]);

   return <Navigate {...restProps} replace />;
};
