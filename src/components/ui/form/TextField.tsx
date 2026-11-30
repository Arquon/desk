import { type ICommonTextInputProps } from "@/types/ICommonInputProps";
import { getClassNameFromArray } from "@/utils/functions";
import React, { type FC, type ChangeEvent, type ComponentProps, useId } from "react";

interface TextFieldOwnProps extends ICommonTextInputProps {
   type?: "text" | "password";
}

type TextFieldProps = TextFieldOwnProps & Omit<ComponentProps<"input">, keyof TextFieldOwnProps>;

export const TextField: FC<TextFieldProps> = ({ value, type = "text", label, error, onChange, ...otherProps }) => {
   const id = useId();

   const onChangeHandler = (event: ChangeEvent<HTMLInputElement>): void => {
      onChange(event.target.value);
   };

   const inputClassName = ["form-control"];

   if (error) {
      inputClassName.push("is-invalid");
   }

   return (
      <div className="mb-3">
         <label className="form-label" htmlFor={id}>
            {label}
         </label>

         <div className="input-group">
            <input type={type} className={getClassNameFromArray(inputClassName)} onChange={onChangeHandler} value={value} id={id} {...otherProps} />

            {error && <div className="invalid-feedback">{error}</div>}
         </div>
      </div>
   );
};
