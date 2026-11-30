import { useLocationBackground } from "@/providers/LocationBackgroundProvider";
import React, { type PropsWithChildren, type FC } from "react";
import { createPortal } from "react-dom";
import { Outlet, useNavigate } from "react-router-dom";

interface MainPortalProps {}

export const PortalComponent: FC<PropsWithChildren<MainPortalProps>> = ({ children }) => {
   const navigate = useNavigate();
   const locationBackground = useLocationBackground();

   const backgroundClickHandler = (event: React.MouseEvent<HTMLDivElement>): void => {
      if (event.target !== event.currentTarget) return;
      if (!locationBackground) {
         console.error("Default Location(Something went wrong)");
         navigate("/");
         return;
      }
      navigate(locationBackground);
   };

   return (
      <>
         {createPortal(
            <div className="desk-modal" onMouseDown={backgroundClickHandler}>
               {children}
            </div>,
            document.body
         )}
      </>
   );
};

export const PortalPage: FC<PropsWithChildren<MainPortalProps>> = () => (
   <PortalComponent>
      <Outlet />
   </PortalComponent>
);
