import React from "react";
import { useRoutes } from "react-router-dom";
import { defaultRoutes, modalRoutes } from "@/router/router";
import { useLocationBackground } from "@/providers/LocationBackgroundProvider";
import { ToastContainer } from "react-toastify";
import { useFetchUserDataQuery } from "@/store/user/api";

export const App: React.FC = () => {
   const locationBackground = useLocationBackground();
   const { isLoading } = useFetchUserDataQuery();

   const appRoutes = useRoutes(defaultRoutes, locationBackground);
   const appModalRoutes = useRoutes(modalRoutes);

   return (
      <div className="wrapper">
         {!isLoading && (
            <>
               {appRoutes}
               {appModalRoutes}
            </>
         )}
         <ToastContainer />
      </div>
   );
};
