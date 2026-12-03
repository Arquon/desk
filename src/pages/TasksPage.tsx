import React from "react";
import { TasksTable } from "../components/tasks/TasksTable";
import { CustomButtonLink } from "../components/ui/CustomButtonLink";
import { Outlet } from "react-router-dom";
import { ETaskViewPages } from "./TaskViewPage";
import { useProjectView } from "@/hooks/useProjectView";

interface TasksPageProps {}

export const TasksPage = ({}: TasksPageProps) => {
   const { isSuccessFetch: isSuccess, tasks, statuses } = useProjectView();

   return (
      <>
         {isSuccess && (
            <>
               <div className="mb-3">
                  <TasksTable tasks={tasks} statuses={statuses} />
               </div>
               <CustomButtonLink className="fs-5" to={`new`}>
                  Создать задачу
               </CustomButtonLink>
            </>
         )}
         <Outlet context={{ currentPage: ETaskViewPages.tasks }} />
      </>
   );
};
