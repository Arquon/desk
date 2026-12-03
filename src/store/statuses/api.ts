import { type ITaskStatus, type ITaskStatusWithoutId } from "@/types/ITaskStatus";
import { api } from "../api";
import { nanoid } from "@reduxjs/toolkit";

const statusesEndPoint = "statuses/";

type TDefaultStatusesObject = Record<string, ITaskStatus>;

const getDefaultProjectStatuses = (): TDefaultStatusesObject => ({
   "default-1": {
      title: "К выполнению",
      id: "default-1",
      order: 1,
      projectId: "",
   },
   "default-2": {
      title: "В работе",
      id: "default-2",
      order: 2,
      projectId: "",
   },
   "default-3": {
      title: "Завершено",
      id: "default-3",
      order: 3,
      projectId: "",
   },
   "default-4": {
      title: "Бэклог",
      id: "default-4",
      order: 0,
      projectId: "",
   },
});

const statusesApi = api.injectEndpoints({
   endpoints: (build) => ({
      fetchProjectStatuses: build.query<ITaskStatus[], { projectId: string; userId: string }>({
         query: ({ userId, projectId }) => `${statusesEndPoint}${userId}/${projectId}/`,
         providesTags: (result = [], _err, { projectId }) => [
            ...result.map((status) => ({ type: "Statuses", id: status.id } as const)),
            { type: "Statuses", id: `PROJECT_LIST_${projectId}` },
         ],
         extraOptions: {
            isList: true,
         },
      }),
      createStatus: build.mutation<ITaskStatus, { status: ITaskStatusWithoutId; userId: string }>({
         query: ({ status, userId }) => {
            const id = nanoid();

            return {
               url: `${statusesEndPoint}${userId}/${status.projectId}/${id}/`,
               method: "PUT",
               body: {
                  ...status,
                  id,
               },
            };
         },
         invalidatesTags: (_res, _err, { status }) => [{ type: "Statuses", id: `PROJECT_LIST_${status.projectId}` }],
      }),
      createDefaultProjectStatuses: build.mutation<ITaskStatus[], { userId: string; projectId: string }>({
         query: ({ userId, projectId }) => {
            const statusesObject = getDefaultProjectStatuses();
            for (const status in statusesObject) {
               statusesObject[status].projectId = projectId;
            }

            return {
               url: `${statusesEndPoint}${userId}/${projectId}/`,
               method: "PUT",
               body: statusesObject,
            };
         },
      }),
      updateStatus: build.mutation<ITaskStatus, { status: ITaskStatus; userId: string }>({
         query: ({ status, userId }) => ({
            url: `${statusesEndPoint}${userId}/${status.projectId}/${status.id}/`,
            method: "PUT",
            body: status,
         }),
         invalidatesTags: (_res, _err, { status }) => [
            { type: "Statuses", id: status.id },
            { type: "Statuses", id: `PROJECT_LIST_${status.projectId}` },
         ],
      }),
      updateProjectStatuses: build.mutation<
         ITaskStatus[],
         { userId: string; projectId: string; statuses: ITaskStatus[] }
      >({
         query: ({ userId, projectId, statuses }) => {
            const statusesObject: Partial<TDefaultStatusesObject> = {};

            for (const status of statuses) {
               statusesObject[status.id] = status;
            }

            return {
               url: `${statusesEndPoint}${userId}/${projectId}/`,
               method: "PUT",
               body: statusesObject,
            };
         },
         invalidatesTags: (result = [], _err, { projectId }) => [
            ...result.map((status) => ({ type: "Statuses", id: status.id } as const)),
            { type: "Statuses", id: `PROJECT_LIST_${projectId}` },
         ],
      }),
      deleteStatus: build.mutation<void, { userId: string; projectId: string; id: string }>({
         query: ({ userId, projectId, id }) => ({
            url: `${statusesEndPoint}${userId}/${projectId}/${id}/`,
            method: "DELETE",
         }),
         invalidatesTags: (_res, _err, { projectId, id }) => [
            { type: "Statuses", id },
            { type: "Statuses", id: `PROJECT_LIST_${projectId}` },
         ],
      }),
      deleteProjectStatuses: build.mutation<void, { userId: string; projectId: string }>({
         query: ({ userId, projectId }) => ({
            url: `${statusesEndPoint}${userId}/${projectId}/`,
            method: "DELETE",
         }),
         invalidatesTags: (_res, _err, { projectId }) => [{ type: "Statuses", id: `PROJECT_LIST_${projectId}` }],
      }),
   }),
});

export const {
   useFetchProjectStatusesQuery,
   useCreateDefaultProjectStatusesMutation,
   useCreateStatusMutation,
   useUpdateStatusMutation,
   useUpdateProjectStatusesMutation,
   useDeleteStatusMutation,
   useDeleteProjectStatusesMutation,
} = statusesApi;
