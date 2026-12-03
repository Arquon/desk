import { type ITaskFormState, type ITask } from "@/types/ITask";
import { api } from "../api";
import { nanoid } from "@reduxjs/toolkit";

const tasksEndPoint = "tasks/";

const tasksApi = api.injectEndpoints({
   endpoints: (build) => ({
      fetchProjectTasks: build.query<ITask[], { projectId: string; userId: string }>({
         query: ({ projectId, userId }) => `${tasksEndPoint}${userId}/${projectId}/`,
         providesTags: (result = [], _err, { projectId }) => [
            ...result.map((task) => ({ type: "Tasks", id: task.id } as const)),
            { type: "Tasks", id: `PROJECT_LIST_${projectId}` },
         ],
         extraOptions: {
            isList: true,
         },
      }),
      createTask: build.mutation<ITask, { taskFormState: ITaskFormState; projectId: string; userId: string }>({
         query: ({ projectId, taskFormState, userId }) => {
            const id = nanoid();
            const now = new Date().getTime();

            return {
               url: `${tasksEndPoint}${userId}/${projectId}/${id}/`,
               method: "PUT",
               body: { ...taskFormState, id, projectId, createdAt: now, updatedAt: now, statusUpdatedAt: now },
            };
         },
         invalidatesTags: (_res, _err, { projectId }) => [{ type: "Tasks", id: `PROJECT_LIST_${projectId}` }],
      }),
      updateTask: build.mutation<ITask, { userId: string; task: ITask }>({
         query: ({ task, userId }) => ({
            url: `${tasksEndPoint}${userId}/${task.projectId}/${task.id}/`,
            method: "PUT",
            body: task,
         }),
         invalidatesTags: (_res, _err, { task }) => [
            { type: "Tasks", id: task.id },
            { type: "Tasks", id: `PROJECT_LIST_${task.projectId}` },
         ],
      }),
      deleteTask: build.mutation<void, { userId: string; projectId: string; id: string }>({
         query: ({ userId, id, projectId }) => ({
            url: `${tasksEndPoint}${userId}/${projectId}/${id}/`,
            method: "DELETE",
         }),
         invalidatesTags: (_res, _err, { id, projectId }) => [
            { type: "Tasks", id },
            { type: "Tasks", id: `PROJECT_LIST_${projectId}` },
         ],
      }),
      deleteProjectTasks: build.mutation<void, { userId: string; projectId: string }>({
         query: ({ userId, projectId }) => ({
            url: `${tasksEndPoint}${userId}/${projectId}/`,
            method: "DELETE",
         }),
         invalidatesTags: (_res, _err, { projectId }) => [{ type: "Tasks", id: `PROJECT_LIST_${projectId}` }],
      }),
   }),
});

export const {
   useFetchProjectTasksQuery,
   useCreateTaskMutation,
   useUpdateTaskMutation,
   useDeleteTaskMutation,
   useDeleteProjectTasksMutation,
} = tasksApi;
