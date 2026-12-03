import { ModalProvider } from "@/providers/ModalProvider";
import { EProjectsBasicRoutePaths } from "@/router/router";
import { type IProject, type IProjectFormState } from "@/types/IProject";
import { type Nullable } from "@/types/default";
import { toastError, toastSuccess } from "@/utils/functions";
import React, { useState, type FC } from "react";
import { useNavigate } from "react-router-dom";
import { DeleteModal } from "../modals/DeleteModal";
import { MediumModal } from "../modals/MediumModal";
import { Button } from "../ui/Button";
import { Heading } from "../ui/Heading";
import { LightSpinner } from "../ui/Spinner";
import { ProjectForm } from "./ProjectForm";
import { useProjectView } from "@/hooks/useProjectView";
import { projectNetworkErrorsHandler } from "@/utils/networkErrorHandlers";

interface ProjectButtonsProps {
   deleteProject: (projectId: string) => Promise<void>;
   isLoadingDeleteProject: boolean;
   updateProject: (project: IProject) => Promise<void>;
   isLoadingUpdateProject: boolean;
}

enum EProjectViewPageModal {
   delete = "delete",
   edit = "edit",
}

export const ProjectButtons: FC<ProjectButtonsProps> = ({
   deleteProject,
   isLoadingDeleteProject,
   updateProject,
   isLoadingUpdateProject,
}) => {
   const navigate = useNavigate();
   const { project: currentProject } = useProjectView();

   const [currentModalShow, setCurrentModalShow] = useState<Nullable<EProjectViewPageModal>>(null);

   const openDeleteModal = (): void => {
      setCurrentModalShow(EProjectViewPageModal.delete);
   };
   const openEditModal = (): void => {
      setCurrentModalShow(EProjectViewPageModal.edit);
   };
   const closeModal = (): void => {
      setCurrentModalShow(null);
   };

   if (!currentProject) return null;

   const onDeleteHandler = async (): Promise<void> => {
      try {
         await deleteProject(currentProject.id);
         toastSuccess("Проект удален");
         navigate(EProjectsBasicRoutePaths.allProjects);
      } catch (error) {
         const message = projectNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const onUpdateSubmit = async (projectState: IProjectFormState): Promise<void> => {
      try {
         await updateProject({ ...currentProject, ...projectState });
         toastSuccess("Проект изменен");
      } catch (error) {
         const message = projectNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   return (
      <>
         <div className="row mb-3">
            <Heading className="col-6">{currentProject.name}</Heading>
            <div className="col-3">
               <Button onClick={openEditModal} type="button">
                  Редактировать проект
               </Button>
            </div>
            <div className="col-3">
               <Button onClick={openDeleteModal} type="button">
                  Удалить проект
               </Button>
            </div>
         </div>

         {currentModalShow !== null && (
            <>
               <ModalProvider close={closeModal}>
                  {currentModalShow === EProjectViewPageModal.delete && (
                     <DeleteModal text="Вы уверены что хотите удалить проект?" onDelete={onDeleteHandler} />
                  )}

                  {currentModalShow === EProjectViewPageModal.edit && (
                     <MediumModal>
                        <Heading>Обновление проекта</Heading>
                        <ProjectForm
                           buttonText="Обновить проект"
                           onSubmit={onUpdateSubmit}
                           initialData={currentProject}
                           isSubmitting={isLoadingUpdateProject}
                        />
                     </MediumModal>
                  )}
               </ModalProvider>
               {(isLoadingDeleteProject || isLoadingUpdateProject) && (
                  <ModalProvider>
                     <LightSpinner />
                  </ModalProvider>
               )}
            </>
         )}
      </>
   );
};
