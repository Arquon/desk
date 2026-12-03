import { ProjectButtons } from "@/components/projects/ProjectButtons";
import { ProjectTabs } from "@/components/projects/ProjectTabs";
import { Heading } from "@/components/ui/Heading";
import { Spinner } from "@/components/ui/Spinner";
import { useSafetyProjectId } from "@/hooks/safety/useSafetyProjectId";
import { useProjectView } from "@/hooks/useProjectView";
import { type IRouteParams, EProjectsBasicRoutePaths } from "@/router/router";
import React, { type FC } from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";

interface ProjectViewPageProps {}

export const ProjectViewPage: FC<ProjectViewPageProps> = () => {
   const projectId = useSafetyProjectId();
   const {
      deleteProject,
      updateProject,
      isLoadingFetch,
      isErrorFetch,
      isSuccessFetch,
      isLoadingUpdate,
      isLoadingDelete,
   } = useProjectView();

   return (
      <>
         <section className="project-view">
            <div className="container-xl">
               <ProjectTabs projectId={projectId} />
               {isLoadingFetch && (
                  <div className="d-flex justify-content-center">
                     <Spinner />
                  </div>
               )}
               {!isLoadingFetch && isErrorFetch && <Heading>Не удалось загрузить данные проекта</Heading>}
               {isSuccessFetch && (
                  <ProjectButtons
                     deleteProject={deleteProject}
                     updateProject={updateProject}
                     isLoadingDeleteProject={isLoadingDelete}
                     isLoadingUpdateProject={isLoadingUpdate}
                  />
               )}
               <Outlet />
            </div>
         </section>
      </>
   );
};

export const ProjectViewLayout = () => {
   const { projectId } = useParams<IRouteParams["projectView"]>();

   if (!projectId) return <Navigate to={EProjectsBasicRoutePaths.allProjects} />;

   return <ProjectViewPage />;
};
