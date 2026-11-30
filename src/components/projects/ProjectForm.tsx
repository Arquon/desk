import { useForm } from "@/hooks/useForm";
import { type IProjectFormState } from "@/types/IProject";
import { type TValidator } from "@/utils/validator/validator";
import React, { useState, type ChangeEvent, type FC } from "react";
import { TextField } from "../ui/form/TextField";
import { Button } from "../ui/Button";
import { useNetworkErrors } from "@/hooks/useNetworkErrors";

interface ProjectFormProps {
   initialData?: IProjectFormState;
   buttonText: string;
   onSubmit: (data: IProjectFormState) => Promise<void>;
}

const defaultData: IProjectFormState = {
   name: "",
};

const validatorConfig: TValidator<IProjectFormState> = {
   name: {
      isRequired: {
         message: "Укажите название проекта",
      },
   },
};

export const ProjectForm: FC<ProjectFormProps> = ({ initialData, buttonText, onSubmit }) => {
   const { data, changeHandler, errors } = useForm({ initialData: initialData ?? defaultData, validatorConfig });
   const { networkErrors, networkErrorHandler } = useNetworkErrors(data);
   const [isSubmitting, setIsSubmitting] = useState(false);

   const onSubmitHandler = async (event: ChangeEvent<HTMLFormElement>): Promise<void> => {
      event.preventDefault();
      setIsSubmitting(true);
      try {
         await onSubmit(data);
      } catch (error) {
         networkErrorHandler(error);
      } finally {
         setIsSubmitting(false);
      }
   };

   const isError = Object.keys(errors).length !== 0 || Object.keys(networkErrors).length !== 0;

   return (
      <form onSubmit={onSubmitHandler}>
         <TextField
            label="Название проекта"
            value={data.name}
            error={errors.name ?? networkErrors.name}
            onChange={(name) => changeHandler({ name })}
         />
         <div className="row">
            <div className="col-6 offset-md-3">
               <Button type="submit" disabled={isError || isSubmitting}>
                  {buttonText}
               </Button>
            </div>
         </div>
      </form>
   );
};
