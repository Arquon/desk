import { MediumModal } from "@/components/modals/MediumModal";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { Heading } from "@/components/ui/Heading";
import { LightSpinner } from "@/components/ui/Spinner";
import { ModalProvider } from "@/providers/ModalProvider";
import { EProjectsBasicRoutePaths } from "@/router/router";
import { type IProjectFormState } from "@/types/IProject";
import React, { type FC } from "react";
import { generatePath, useNavigate } from "react-router-dom";
import { toastError, toastSuccess } from "@/utils/functions";
import { useCreateProjectMutation } from "@/store/projects/api";
import { useSafetyUserId } from "@/hooks/safety/useSafetyUserId";
import { useCreateDefaultProjectStatusesMutation } from "@/store/statuses/api";
import { projectNetworkErrorsHandler } from "@/utils/networkErrorHandlers";

interface ProjectCreatePageProps {}

export const ProjectCreatePage: FC<ProjectCreatePageProps> = () => {
   const navigate = useNavigate();
   const userId = useSafetyUserId();

   const [createProjectMutation, { isLoading: isLoadingCreateProject }] = useCreateProjectMutation();
   const [createProjectStatusesMutation, { isLoading: isLoadingCreateProjectStatuses }] =
      useCreateDefaultProjectStatusesMutation();

   const isLoadingCreate = isLoadingCreateProject || isLoadingCreateProjectStatuses;

   const onSubmitHandler = async (data: IProjectFormState): Promise<void> => {
      try {
         const { id } = await createProjectMutation({ project: data, userId }).unwrap();
         await createProjectStatusesMutation({ projectId: id, userId }).unwrap();
         const path = generatePath(EProjectsBasicRoutePaths.allProjects);
         toastSuccess("Проект создан");
         navigate(path);
      } catch (error) {
         const message = projectNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const onBackgroundClickHandler = (): void => {
      const path = generatePath(EProjectsBasicRoutePaths.allProjects);
      navigate(path);
   };

   return (
      <>
         <ModalProvider close={onBackgroundClickHandler}>
            <MediumModal>
               <Heading>Создание проекта</Heading>
               <ProjectForm buttonText="Создать проект" onSubmit={onSubmitHandler} isSubmitting={isLoadingCreate} />
            </MediumModal>
         </ModalProvider>
         {isLoadingCreate && (
            <ModalProvider>
               <LightSpinner />
            </ModalProvider>
         )}
      </>
   );
};
