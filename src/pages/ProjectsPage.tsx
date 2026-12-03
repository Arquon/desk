import React from "react";

import { CustomButtonLink } from "@/components/ui/CustomButtonLink";
import { Heading } from "@/components/ui/Heading";
import { Spinner } from "@/components/ui/Spinner";
import { EProjectsBasicRoutePaths } from "@/router/router";
import { useFetchProjectsQuery } from "@/store/projects/api";
import { Link, Outlet } from "react-router-dom";
import { useSafetyUserId } from "@/hooks/safety/useSafetyUserId";

interface ProjectsPageProps {}

export const ProjectsPage = ({}: ProjectsPageProps) => {
   const userId = useSafetyUserId();
   const { data, isError, isLoading } = useFetchProjectsQuery(userId);

   return (
      <>
         <section className="projects">
            <div className="container">
               {isLoading && (
                  <div className="d-flex justify-content-center">
                     <Spinner />
                  </div>
               )}

               {isError && <Heading>Не удалось загрузить проекты</Heading>}

               {!isError && data && (
                  <>
                     <div className="row mb-4">
                        {data.map((project) => (
                           <div key={project.id} className="col-4 mb-2">
                              <Link
                                 to={`${project.id}/tasks`}
                                 className="fs-2 text-wrap w-100 px-4 py-2 rounded d-block text-center projects__item"
                              >
                                 {project.name}
                              </Link>
                           </div>
                        ))}
                     </div>
                     <div>
                        <CustomButtonLink className="fs-4" to={EProjectsBasicRoutePaths.projectCreate}>
                           Создать проект
                        </CustomButtonLink>
                     </div>
                  </>
               )}
            </div>
         </section>
         <Outlet />
      </>
   );
};
