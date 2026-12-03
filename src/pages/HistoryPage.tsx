import { HistoryTable } from "@/components/history/HistoryTable";
import React, { type FC } from "react";
import { Outlet } from "react-router-dom";
import { ETaskViewPages } from "./TaskViewPage";
import { useProjectView } from "@/hooks/useProjectView";

interface HistoryPageProps {}

export const HistoryPage: FC<HistoryPageProps> = ({}) => {
   const { isSuccessFetch: isSuccess } = useProjectView();

   return (
      <>
         {isSuccess && <HistoryTable />}
         <Outlet context={{ currentPage: ETaskViewPages.history }} />
      </>
   );
};
