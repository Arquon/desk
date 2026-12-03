import { type ITask, type TFilteredTasks } from "@/types/ITask";
import { type Nullable } from "@/types/default";
import React, { useState, type FC, useMemo } from "react";
import { ColumnTask } from "./TasksColumn";
import { PortalModal } from "../portal/PortalModal";
import { LightSpinner } from "../ui/Spinner";
import { type ITaskStatus } from "@/types/ITaskStatus";
import { useUpdateTaskMutation } from "@/store/tasks/api";
import { useSafetyUserId } from "@/hooks/safety/useSafetyUserId";
import { tasksNetworkErrorsHandler } from "@/utils/networkErrorHandlers";
import { toastError } from "@/utils/functions";

interface TasksTableProps {
   tasks: ITask[];
   statuses: ITaskStatus[];
}

export const TasksTable: FC<TasksTableProps> = ({ tasks, statuses }) => {
   const userId = useSafetyUserId();
   const taskStatusesToShow = useMemo(() => [...statuses].sort((a, b) => a.order - b.order), [statuses]);

   const allTasks: TFilteredTasks[] = useMemo(() => {
      const allTasks: TFilteredTasks[] = taskStatusesToShow.map((status) => ({
         id: status.id,
         order: status.order,
         tasks: [],
      }));

      for (const task of tasks) {
         if (task.inHistory) continue;
         const tasksObject = allTasks.find((filteredTasksObject) => task.statusId === filteredTasksObject.id);
         if (tasksObject) {
            tasksObject.tasks.push(task);
         } else {
            allTasks[0]?.tasks.push(task);
         }
      }

      for (const tasksObject of allTasks) {
         tasksObject.tasks.sort((a, b) => {
            if (!a.statusUpdatedAt) {
               return -1;
            } else if (!b.statusUpdatedAt) {
               return 1;
            }

            return a.statusUpdatedAt - b.statusUpdatedAt;
         });
      }

      return allTasks;
   }, [taskStatusesToShow, tasks]);

   const [currentTask, setCurrentTask] = useState<Nullable<ITask>>(null);

   const onDragStartHandler = (task: ITask): void => {
      setCurrentTask(task);
   };

   const [updateTask, { isLoading: isLoadingUpdateTaskStatus }] = useUpdateTaskMutation();

   const onDropHandler = async (newStatusId: string): Promise<void> => {
      if (!currentTask) return;
      const now = new Date().getTime();
      const updatedTask: ITask = { ...currentTask, updatedAt: now, statusUpdatedAt: now, statusId: newStatusId };
      try {
         await updateTask({ task: updatedTask, userId }).unwrap();
      } catch (error) {
         const message = tasksNetworkErrorsHandler(error);
         toastError(message);
      }
      setCurrentTask(null);
   };

   return (
      <>
         <div className="project__wrap">
            <div className="project__table">
               <div style={{ minWidth: 1000 }}>
                  <div className="project__row">
                     {taskStatusesToShow.map((taskStatus) => (
                        <div className="project__heading" key={taskStatus.id}>
                           <p className="text-center">{taskStatus.title}</p>
                        </div>
                     ))}
                  </div>
                  <div className="project__row">
                     {allTasks.map((tasksObject, index) => (
                        <ColumnTask
                           key={tasksObject.id}
                           tasks={tasksObject.tasks}
                           onDragStart={onDragStartHandler}
                           onDrop={async () => await onDropHandler(tasksObject.id)}
                           currentTaskStatusId={currentTask?.statusId}
                           columnStatusId={tasksObject.id}
                           draggable
                        />
                     ))}
                  </div>
               </div>
            </div>
         </div>
         {isLoadingUpdateTaskStatus && (
            <PortalModal>
               <LightSpinner />
            </PortalModal>
         )}
      </>
   );
};
