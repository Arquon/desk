import { DeleteModal } from "@/components/modals/DeleteModal";
import { MediumModal } from "@/components/modals/MediumModal";
import { TaskForm } from "@/components/tasks/TaskForm";
import { AlternateButton } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Heading";
import { LightSpinner } from "@/components/ui/Spinner";
import { ModalProvider } from "@/providers/ModalProvider";
import { type ITask, type ITaskFormState } from "@/types/ITask";
import { getFormattedDateFromTimeStamp, toastError, toastSuccess } from "@/utils/functions";
import React, { useState, type FC, useCallback } from "react";
import { Navigate, useNavigate, useOutletContext, useParams } from "react-router-dom";
import { type IRouteParams } from "@/router/router";
import { useProjectView } from "@/hooks/useProjectView";
import { useDeleteTaskMutation, useUpdateTaskMutation } from "@/store/tasks/api";
import { useSafetyUserId } from "@/hooks/safety/useSafetyUserId";
import { RedirectWithToast } from "@/components/ui/RedirectWithToast";
import { tasksNetworkErrorsHandler } from "@/utils/networkErrorHandlers";

interface TaskViewPageProps {
   taskId: string;
}

export enum ETaskViewPages {
   history = "history",
   tasks = "tasks",
}

interface ITaskViewOutletContext {
   currentPage: ETaskViewPages;
}

export const TaskViewPage: FC<TaskViewPageProps> = ({ taskId }) => {
   const userId = useSafetyUserId();
   const { isLoadingFetch: isLoading, isErrorFetch: isError, tasks } = useProjectView();

   const navigate = useNavigate();
   const { currentPage } = useOutletContext<ITaskViewOutletContext>();

   const isTasksPage = currentPage === ETaskViewPages.tasks;
   const isHistoryPage = currentPage === ETaskViewPages.history;

   const [isDeleteModalShow, setIsDeleteModalShow] = useState(false);

   const currentTask = !isLoading && !isError ? tasks.find((task) => task.id === taskId) : undefined;

   const navigateToParentRoute = useCallback(() => {
      navigate("../");
   }, [navigate]);

   const openDeleteModal = (): void => {
      setIsDeleteModalShow(true);
   };

   const [updateTaskMutation, { isLoading: isLoadingEditTask }] = useUpdateTaskMutation();
   const [deleteTaskMutation, { isLoading: isLoadingDeleteTask, isSuccess: isTaskDeleted }] = useDeleteTaskMutation();

   const onUpdateHandler = async (data: ITaskFormState): Promise<void> => {
      if (!currentTask) return;
      const now = new Date().getTime();
      const updatedTask: ITask = {
         ...currentTask,
         ...data,
         updatedAt: now,
         statusUpdatedAt: data.statusId !== currentTask.statusId ? now : currentTask.statusUpdatedAt,
      };
      try {
         await updateTaskMutation({ task: updatedTask, userId }).unwrap();
         toastSuccess("Задача обновлена");
      } catch (error) {
         const message = tasksNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const onDeleteHandler = async (): Promise<void> => {
      if (!currentTask) return;
      try {
         await deleteTaskMutation({ projectId: currentTask.projectId, userId, id: currentTask.id }).unwrap();
         toastSuccess("Задача удалена");
         navigateToParentRoute();
      } catch (error) {
         const message = tasksNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const onHistoryHandler = async (inHistory: boolean): Promise<void> => {
      if (!currentTask) return;
      const now = new Date().getTime();
      const updatedTask: ITask = { ...currentTask, inHistory, updatedAt: now };
      await updateTaskMutation({ task: updatedTask, userId }).unwrap();
      navigateToParentRoute();
   };

   const onHistoryPushHandler = async (): Promise<void> => {
      try {
         await onHistoryHandler(true);
         toastSuccess("Задача помещена в историю");
      } catch (error) {
         const message = tasksNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const onHistoryReturnHandler = async (): Promise<void> => {
      try {
         await onHistoryHandler(false);
         toastSuccess("Задача возвращена из истории");
      } catch (error) {
         const message = tasksNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const onSubmitHandler = async (data: ITaskFormState): Promise<void> => {
      if (isTasksPage) await onUpdateHandler(data);
      else await onHistoryReturnHandler();
   };

   const closeDeleteModal = () => {
      if (isLoadingDeleteTask) return;
      setIsDeleteModalShow(false);
   };

   if (isError) return <Navigate to={"../"} />;
   if (isLoading)
      return (
         <ModalProvider>
            <LightSpinner />
         </ModalProvider>
      );

   if (!currentTask) {
      if (isTaskDeleted) return null;
      return <RedirectWithToast error="Задача не найдена" to={"../"} />;
   }

   return (
      <>
         <ModalProvider close={navigateToParentRoute}>
            {isLoadingEditTask && <LightSpinner />}

            <MediumModal hidden={isLoadingEditTask}>
               <div className="d-flex flex-wrap justify-content-between mb-1">
                  <div className="d-flex align-items-end flex-wrap">
                     <Heading className="mb-1 me-3">Просмотр задачи</Heading>
                     <span className="fs-6 me-3 d-inline-block mb-1 ">
                        последнее изменение статуса {getFormattedDateFromTimeStamp(currentTask.statusUpdatedAt)}
                     </span>
                  </div>
                  <div className="d-flex">
                     {isTasksPage && (
                        <AlternateButton onClick={onHistoryPushHandler} className="mb-1 me-1">
                           Убрать в историю
                        </AlternateButton>
                     )}
                     <AlternateButton onClick={openDeleteModal} className="mb-1">
                        Удалить задачу
                     </AlternateButton>
                  </div>
               </div>
               <TaskForm
                  onSubmit={onSubmitHandler}
                  serverData={currentTask}
                  buttonText={isTasksPage ? "Обновить задачу" : "Вернуть задачу"}
                  isSubmitting={isLoadingEditTask}
                  readOnly={isHistoryPage}
               />
            </MediumModal>
         </ModalProvider>
         {isDeleteModalShow && (
            <ModalProvider close={closeDeleteModal}>
               {isLoadingDeleteTask ? (
                  <LightSpinner />
               ) : (
                  <DeleteModal text="Вы уверены, что хотите удалить задачу" onDelete={onDeleteHandler} />
               )}
            </ModalProvider>
         )}
      </>
   );
};

export const TaskViewLayout: FC = () => {
   const { taskId } = useParams<IRouteParams["taskView"]>();

   if (!taskId) return <Navigate to={"../"} />;

   return <TaskViewPage taskId={taskId} />;
};
