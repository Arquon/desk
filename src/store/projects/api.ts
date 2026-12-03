import { nanoid } from "@reduxjs/toolkit";
import { api } from "../api";
import { type IProject, type IProjectFormState } from "@/types/IProject";

const projectsEndPoint = "projects/";

export const projectsApi = api.injectEndpoints({
   endpoints: (build) => ({
      fetchProjects: build.query<IProject[], string>({
         query: (userId) => `${projectsEndPoint}${userId}/`,
         providesTags: (result = []) => [
            ...result.map((project) => ({ type: "Projects", id: project.id } as const)),
            { type: "Projects", id: "LIST" },
         ],
         extraOptions: {
            isList: true,
         },
      }),
      fetchDetailedProject: build.query<IProject, { projectId: string; userId: string }>({
         query: ({ userId, projectId }) => `${projectsEndPoint}${userId}/${projectId}/`,
         providesTags: (_project, _err, params) => [{ type: "Projects", id: params.projectId }],
      }),
      createProject: build.mutation<IProject, { project: IProjectFormState; userId: string }>({
         query: ({ project, userId }) => {
            const id = nanoid();

            return {
               url: `${projectsEndPoint}${userId}/${id}/`,
               method: "PUT",
               body: {
                  ...project,
                  id,
               },
            };
         },
         invalidatesTags: [{ type: "Projects", id: "LIST" }],
      }),
      updateProject: build.mutation<IProject, { project: IProject; userId: string }>({
         query: ({ project, userId }) => ({
            url: `${projectsEndPoint}${userId}/${project.id}/`,
            method: "PUT",
            body: project,
         }),
         invalidatesTags: (_res, _err, { project }) => [
            { type: "Projects", id: project.id },
            { type: "Projects", id: "LIST" },
         ],
      }),
      deleteProject: build.mutation<void, { id: string; userId: string }>({
         query: ({ id, userId }) => ({
            url: `${projectsEndPoint}${userId}/${id}/`,
            method: "DELETE",
         }),
         invalidatesTags: (_res, _err, { id }) => [
            { type: "Projects", id },
            { type: "Projects", id: "LIST" },
         ],
      }),
   }),
});

export const {
   useFetchProjectsQuery,
   useFetchDetailedProjectQuery,
   useCreateProjectMutation,
   useUpdateProjectMutation,
   useDeleteProjectMutation,
} = projectsApi;
