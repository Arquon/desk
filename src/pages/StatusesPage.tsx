import React, { useState } from "react";
import { StatusItem } from "@/components/statuses/StatusItem";
import { type ITaskStatus } from "@/types/ITaskStatus";
import { type Nullable } from "@/types/default";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSquarePlus } from "@fortawesome/free-solid-svg-icons";
import { getEmptyStatus } from "@/utils/status";
import { toastError, toastSuccess } from "@/utils/functions";
import { ModalProvider } from "@/providers/ModalProvider";
import { LightSpinner } from "@/components/ui/Spinner";
import { useProjectView } from "@/hooks/useProjectView";
import { useSafetyProjectId } from "@/hooks/safety/useSafetyProjectId";
import { useSafetyUserId } from "@/hooks/safety/useSafetyUserId";
import {
   useCreateStatusMutation,
   useDeleteStatusMutation,
   useUpdateProjectStatusesMutation,
   useUpdateStatusMutation,
} from "@/store/statuses/api";
import { statusesNetworkErrorsHandler } from "@/utils/networkErrorHandlers";

export const MAX_STATUSES_COUNT = 7;
export const MIN_STATUSES_COUNT = 2;

interface StatusesPageProps {}

export const StatusesPage = ({}: StatusesPageProps) => {
   const userId = useSafetyUserId();

   const projectId = useSafetyProjectId();
   const { isSuccessFetch: isSuccess, statuses, tasks } = useProjectView();
   const [currentStatus, setCurrentStatus] = useState<Nullable<ITaskStatus>>(null);
   const [statusesToEdit, setStatusesToEdit] = useState(statuses);

   const [prevStatuses, setPrevStatuses] = useState<ITaskStatus[] | null>(null);

   const [updateProjectStatusesMutation, { isLoading: isLoadingProjectStatuses }] = useUpdateProjectStatusesMutation();
   const [updateStatusMutation, { isLoading: isLoadingUpdateStatus }] = useUpdateStatusMutation();
   const [createStatusMutation, { isLoading: isLoadingCreateStatus }] = useCreateStatusMutation();
   const [deleteStatusMutation, { isLoading: isLoadingDeleteStatus }] = useDeleteStatusMutation();

   const isLoadingStatus =
      isLoadingProjectStatuses || isLoadingDeleteStatus || isLoadingCreateStatus || isLoadingUpdateStatus;

   if (prevStatuses !== statuses) {
      setPrevStatuses(statuses);
      setStatusesToEdit(statuses);
   }

   const sortedStatuses = [...statusesToEdit].sort((a, b) => a.order - b.order);

   const onDragStartHandler = (status: ITaskStatus) => {
      setCurrentStatus(status);
   };

   const onDropHandler = async (status: ITaskStatus) => {
      if (!currentStatus) return;
      if (currentStatus.order === status.order) return;
      await updateProjectStatusesOrder(status, currentStatus);
   };

   const onChangeHandler = (status: ITaskStatus) => {
      setStatusesToEdit((prevStatuses) =>
         prevStatuses.map((prevStatus) => {
            if (prevStatus.id === status.id) {
               return { ...prevStatus, ...status };
            }
            return prevStatus;
         })
      );
   };

   const updateProjectStatusesOrder = async (status: ITaskStatus, currentStatus: ITaskStatus): Promise<void> => {
      const newStatuses = statuses.map((prevStatus) => {
         if (prevStatus.order === currentStatus.order) {
            return { ...currentStatus, order: status.order };
         }
         if (
            currentStatus.order < status.order &&
            prevStatus.order > currentStatus.order &&
            prevStatus.order <= status.order
         ) {
            return { ...prevStatus, order: prevStatus.order - 1 };
         }
         if (
            currentStatus.order > status.order &&
            prevStatus.order >= status.order &&
            prevStatus.order < currentStatus.order
         ) {
            return { ...prevStatus, order: prevStatus.order + 1 };
         }
         return prevStatus;
      });
      try {
         await updateProjectStatusesMutation({ statuses: newStatuses, projectId, userId }).unwrap();
         toastSuccess("Порядок обновлен");
      } catch (error) {
         const message = statusesNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const deleteStatus = async (statusId: string): Promise<void> => {
      try {
         const statusToDelete = statuses.find((status) => status.id === statusId);
         if (!statusToDelete) throw "Статус не найден";
         if (tasks.some((task) => task.statusId === statusToDelete.id)) throw "Нельзя удалить статус с задачами";

         await deleteStatusMutation({ id: statusId, projectId, userId }).unwrap();
         toastSuccess("Статус удален");
      } catch (error) {
         const message = statusesNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const createStatus = async (): Promise<void> => {
      const maxOrder = statusesToEdit.reduce((acc, status) => {
         if (status.order > acc) return status.order;
         return acc;
      }, 0);
      const newStatus = getEmptyStatus(maxOrder + 1);
      try {
         await createStatusMutation({ status: { ...newStatus, projectId }, userId }).unwrap();
         toastSuccess("Статус добавлен");
      } catch (error) {
         const message = statusesNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const updateStatus = async (status: ITaskStatus): Promise<void> => {
      try {
         await updateStatusMutation({ status, userId }).unwrap();
         toastSuccess("Статус обновлен");
      } catch (error) {
         const message = statusesNetworkErrorsHandler(error);
         toastError(message);
      }
   };

   const updateHandler = async (status: ITaskStatus) => {
      const initialStatus = statuses.find((item) => item.id === status.id);
      if (!initialStatus) return;

      if (!status.title) {
         onChangeHandler({ ...initialStatus });
         return;
      }

      if (initialStatus.title !== status.title.trim()) await updateStatus(status);
   };

   const resetStatus = (status: ITaskStatus) => {
      const initialStatus = statuses.find((item) => item.id === status.id);
      if (!initialStatus) return;

      onChangeHandler({ ...initialStatus });
   };

   if (!isSuccess) return null;

   return (
      <>
         <div className="project__wrap project__wrap_statuses  mb-5">
            <div className="project__table">
               <div style={{ minWidth: 1000 }}>
                  <div className="d-flex">
                     {sortedStatuses.map((status) => (
                        <StatusItem
                           status={status}
                           key={status.id}
                           onDragStart={() => onDragStartHandler(status)}
                           onDrop={async () => await onDropHandler(status)}
                           onDelete={async () => await deleteStatus(status.id)}
                           onChange={(partialStatus) => onChangeHandler({ ...status, ...partialStatus })}
                           statusCount={sortedStatuses.length}
                           updateStatus={async () => await updateHandler(status)}
                           resetStatus={() => resetStatus(status)}
                        />
                     ))}
                     {sortedStatuses.length < MAX_STATUSES_COUNT && (
                        <div className="status-card status-card_plus">
                           <FontAwesomeIcon icon={faSquarePlus} onClick={createStatus} />
                        </div>
                     )}
                  </div>
               </div>
            </div>
         </div>

         {isLoadingStatus && (
            <ModalProvider>
               <LightSpinner />
            </ModalProvider>
         )}
      </>
   );
};
