import { type ITask } from "@/types/ITask";
import React, { type FC, useState } from "react";
import { TaskCard } from "./TaskCard";
import { getClassNameFromArray } from "@/utils/functions";

interface ColumnTasksAlwaysProps {
   tasks: ITask[];
}

interface ColumnTaskPropsNonDraggable extends ColumnTasksAlwaysProps {
   onDragStart?: never;
   onDrop?: never;
   currentTaskStatusId?: never;
   columnStatusId?: never;
   draggable?: never;
}
interface ColumnTaskPropsDraggable extends ColumnTasksAlwaysProps {
   onDragStart: (task: ITask) => void;
   onDrop: () => Promise<void>;
   currentTaskStatusId: string | undefined;
   columnStatusId: string;
   draggable: true;
}

type ColumnTaskProps = ColumnTaskPropsNonDraggable | ColumnTaskPropsDraggable;

export const ColumnTask: FC<ColumnTaskProps> = ({ tasks, onDragStart, onDrop, currentTaskStatusId, columnStatusId, draggable }) => {
   const [isDragOver, setIsDragOver] = useState(false);
   const [isFantomDiv, setIsFantomDiv] = useState(false);

   const onDragOverHandler = (event: React.DragEvent<HTMLDivElement>): void => {
      if (!draggable) return;
      event.preventDefault();
      setIsDragOver(true);
      if (currentTaskStatusId !== columnStatusId) setIsFantomDiv(true);
   };

   const onDragEndHandler = (event: React.DragEvent<HTMLDivElement>): void => {
      if (!draggable) return;
      event.preventDefault();
      setIsDragOver(false);
      setIsFantomDiv(false);
   };

   const onDragLeaveHandler = onDragEndHandler;

   const onDropHandler = async (event: React.DragEvent<HTMLDivElement>): Promise<void> => {
      if (!draggable) return;
      event.preventDefault();
      setIsDragOver(false);
      if (currentTaskStatusId !== columnStatusId) await onDrop();
      setIsFantomDiv(false);
   };

   const onDragStartHandler = (task: ITask): void => {
      if (!draggable) return;
      onDragStart(task);
   };

   const columnClasses = ["project__column"];
   if (isDragOver) columnClasses.push("project__column_over");

   return (
      <div
         className={getClassNameFromArray(columnClasses)}
         onDragEnd={onDragEndHandler}
         onDragLeave={onDragLeaveHandler}
         onDragOver={onDragOverHandler}
         onDrop={onDropHandler}
      >
         {tasks.map((task) => (
            <TaskCard key={task.id} {...task} onDragStart={() => onDragStartHandler(task)} draggable={draggable} />
         ))}
         {isFantomDiv && <div className="project__item project__item_fantom"></div>}
      </div>
   );
};
