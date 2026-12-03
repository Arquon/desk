import React, { type FC, useRef, type ComponentProps, type ChangeEvent, useState, type MouseEvent } from "react";

import { type ICommonTextInputProps } from "@/types/ICommonInputProps";
import { getClassNameFromArray } from "@/utils/functions";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencil, faTrash } from "@fortawesome/free-solid-svg-icons";
import { flushSync } from "react-dom";

interface StatusTextFieldOwnProps extends ICommonTextInputProps {
   showDeleteButton?: boolean;
   deleteStatus: () => void;
   updateStatus: () => void;
   resetStatus: () => void;
}

type StatusTextFieldProps = StatusTextFieldOwnProps & Omit<ComponentProps<"input">, keyof StatusTextFieldOwnProps>;

export const StatusTextField: FC<StatusTextFieldProps> = ({
   value,
   type = "text",
   label,
   error,
   showDeleteButton,
   onChange,
   deleteStatus,
   updateStatus,
   resetStatus,
   ...otherProps
}) => {
   const inputRef = useRef<HTMLInputElement>(null);
   const [isEditing, setIsEditing] = useState(false);

   const onChangeHandler = (event: ChangeEvent<HTMLInputElement>) => {
      onChange(event.target.value);
   };

   const inputClassName = ["form-control"];

   if (error) {
      inputClassName.push("is-invalid");
   }

   const onEditHandler = () => {
      if (!inputRef.current) return;
      flushSync(() => {
         setIsEditing(true);
      });

      inputRef.current.focus();
   };

   const submitHandler = () => {
      if (value.trim() === "") {
         resetStatus();
         return;
      }
      updateStatus();
   };

   const onBlurHandler = () => {
      if (!isEditing) return;
      setIsEditing(false);
      submitHandler();
   };

   const onKeyDownHandler = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (!inputRef.current) return;
      if (event.key === "Enter") {
         event.preventDefault();
         setIsEditing(false);
         submitHandler();
      } else if (event.key === "Escape") {
         event.preventDefault();
         setIsEditing(false);
         resetStatus();
      }
   };

   const onDeleteHandler = () => {
      console.log("onDeleteHandler");
      setIsEditing(false);
      deleteStatus();
   };

   const preventBlurOnMouseDown = (event: MouseEvent<HTMLSpanElement>) => {
      if (isEditing) event.preventDefault();
   };

   return (
      <div className="input-group">
         <input
            type={type}
            className={getClassNameFromArray(inputClassName)}
            onChange={onChangeHandler}
            onBlur={onBlurHandler}
            value={value}
            ref={inputRef}
            disabled={!isEditing}
            onKeyDown={onKeyDownHandler}
            {...otherProps}
         />
         <span
            className="input-group-text"
            onClick={onEditHandler}
            onMouseDown={preventBlurOnMouseDown}
            style={{ cursor: "pointer" }}
         >
            <FontAwesomeIcon icon={faPencil} />
         </span>
         {showDeleteButton && (
            <span
               className="input-group-text"
               onClick={onDeleteHandler}
               onMouseDown={preventBlurOnMouseDown}
               style={{ cursor: "pointer" }}
            >
               <FontAwesomeIcon icon={faTrash} />
            </span>
         )}
         {error && <div className="invalid-feedback">{error}</div>}
      </div>
   );
};
