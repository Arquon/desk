import { MediumModal } from "@/components/modals/MediumModal";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Heading } from "@/components/ui/Heading";
import { LightSpinner } from "@/components/ui/Spinner";
import { ModalProvider } from "@/providers/ModalProvider";
import { ETasksBasicRoutePaths } from "@/router/router";
import { type ITaskFormState } from "@/types/ITask";
import React from "react";
import { Navigate, generatePath, useNavigate } from "react-router-dom";
import { toastError, toastSuccess } from "@/utils/functions";
import { useProjectView } from "@/hooks/useProjectView";
import { useSafetyProjectId } from "@/hooks/safety/useSafetyProjectId";
import { useCreateTaskMutation } from "@/store/tasks/api";
import { useSafetyUserId } from "@/hooks/safety/useSafetyUserId";
import { tasksNetworkErrorsHandler } from "@/utils/networkErrorHandlers";

interface TaskCreatePageProps {}

export const TaskCreatePage = ({}: TaskCreatePageProps) => {
   const projectId = useSafetyProjectId();
   const userId = useSafetyUserId();
   const { isLoadingFetch: isLoading, isErrorFetch: isError } = useProjectView();

   const navigate = useNavigate();

   const [createTaskMutation, { isLoading: isLoadingCreateTask }] = useCreateTaskMutation();

   const onSubmitHandler = async (data: ITaskFormState): Promise<void> => {
      try {
         await createTaskMutation({ taskFormState: data, projectId, userId }).unwrap();
         const path = generatePath(ETasksBasicRoutePaths.projectTasks, {
            projectId,
         });
         toastSuccess("Задача добавлена");
         navigate(path);
      } catch (error) {
         const message = tasksNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const onBackgroundClickHandler = (): void => {
      const path = generatePath(ETasksBasicRoutePaths.projectTasks, {
         projectId,
      });
      navigate(path);
   };

   if (isError) {
      const path = generatePath(ETasksBasicRoutePaths.projectTasks, {
         projectId,
      });
      return <Navigate to={path} />;
   }

   if (isLoading) {
      return (
         <ModalProvider>
            <LightSpinner />
         </ModalProvider>
      );
   }

   return (
      <>
         <ModalProvider close={onBackgroundClickHandler}>
            <MediumModal>
               <Heading>Создание задачи</Heading>
               <TaskForm onSubmit={onSubmitHandler} buttonText="Добавить задачу" isSubmitting={isLoadingCreateTask} />
            </MediumModal>
         </ModalProvider>
         {isLoadingCreateTask && (
            <ModalProvider>
               <LightSpinner />
            </ModalProvider>
         )}
      </>
   );
};
