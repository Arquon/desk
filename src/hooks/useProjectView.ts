import { type IProject } from "@/types/IProject";
import { useDeleteProjectMutation, useFetchDetailedProjectQuery, useUpdateProjectMutation } from "@/store/projects/api";
import { useDeleteProjectStatusesMutation, useFetchProjectStatusesQuery } from "@/store/statuses/api";
import { useDeleteProjectTasksMutation, useFetchProjectTasksQuery } from "@/store/tasks/api";
import { type ITask } from "@/types/ITask";
import { type ITaskStatus } from "@/types/ITaskStatus";
import { useSafetyUserId } from "./safety/useSafetyUserId";
import { useSafetyProjectId } from "./safety/useSafetyProjectId";

const EMPTY_STATUSES: ITaskStatus[] = [];
const EMPTY_TASKS: ITask[] = [];

export function useProjectView() {
   const [updateProjectMutation, { isLoading: isLoadingUpdateProject }] = useUpdateProjectMutation();
   const [deleteProjectMutation, { isLoading: isLoadingDeleteProject }] = useDeleteProjectMutation();
   const [deleteProjectTasksMutation, { isLoading: isLoadingDeleteProjectTasks }] = useDeleteProjectTasksMutation();
   const [deleteProjectStatusesMutation, { isLoading: isLoadingDeleteProjectStatuses }] =
      useDeleteProjectStatusesMutation();

   const userId = useSafetyUserId();
   const projectId = useSafetyProjectId();

   async function deleteProject(id: string): Promise<void> {
      await Promise.all([
         deleteProjectMutation({ userId, id }).unwrap(),
         deleteProjectTasksMutation({ projectId: id, userId }).unwrap(),
         deleteProjectStatusesMutation({ projectId: id, userId }).unwrap(),
      ]);
   }

   async function updateProject(project: IProject): Promise<void> {
      await updateProjectMutation({ project, userId }).unwrap();
   }

   const {
      data: project,
      isError: isErrorDetailedProject,
      isLoading: isLoadingDetailedProject,
      isSuccess: isSuccessDetailedProject,
   } = useFetchDetailedProjectQuery({ projectId, userId });
   const {
      data: statuses = EMPTY_STATUSES,
      isError: isErrorProjectStatuses,
      isLoading: isLoadingProjectStatuses,
      isSuccess: isSuccessProjectStatuses,
   } = useFetchProjectStatusesQuery({ projectId, userId });
   const {
      data: tasks = EMPTY_TASKS,
      isError: isErrorProjectTasks,
      isLoading: isLoadingProjectTasks,
      isSuccess: isSuccessProjectTasks,
   } = useFetchProjectTasksQuery({ projectId, userId });

   const isLoadingFetch = isLoadingDetailedProject || isLoadingProjectStatuses || isLoadingProjectTasks;
   const isErrorFetch = isErrorDetailedProject || isErrorProjectStatuses || isErrorProjectTasks;
   const isSuccessFetch = isSuccessDetailedProject && isSuccessProjectStatuses && isSuccessProjectTasks;

   const isLoadingDelete = isLoadingDeleteProject || isLoadingDeleteProjectTasks || isLoadingDeleteProjectStatuses;
   const isLoadingUpdate = isLoadingUpdateProject;

   return {
      deleteProject,
      updateProject,
      isLoadingFetch,
      isErrorFetch,
      isSuccessFetch,
      isLoadingDelete,
      isLoadingUpdate,
      project,
      statuses,
      tasks,
   };
}
