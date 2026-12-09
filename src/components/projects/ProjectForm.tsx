import { useForm } from "@/hooks/useForm";
import { type IProject, type IProjectFormState } from "@/types/IProject";
import React, { type ChangeEvent, type FC } from "react";
import { TextField } from "../ui/form/TextField";
import { Button } from "../ui/Button";
import { useNetworkErrors } from "@/hooks/useNetworkErrors";
import { z } from "zod";

interface ProjectFormProps {
   serverData?: IProject;
   buttonText: string;
   onSubmit: (data: IProjectFormState) => Promise<void>;
   isSubmitting: boolean;
}

const initialData: IProjectFormState = {
   name: "",
};

const projectSchema = z.object({
   name: z.string().nonempty("Укажите название проекта"),
});

export const ProjectForm: FC<ProjectFormProps> = ({ serverData, buttonText, onSubmit, isSubmitting }) => {
   const {
      data: projectData,
      changeHandler,
      errors,
      validate,
   } = useForm({ initialData, serverData, schema: projectSchema });
   const { networkErrors, networkErrorHandler } = useNetworkErrors(projectData);

   const onSubmitHandler = async (event: ChangeEvent<HTMLFormElement>): Promise<void> => {
      event.preventDefault();

      const validatedErrors = validate(projectData);
      if (validatedErrors) {
         return;
      }

      try {
         await onSubmit(projectData);
      } catch (error) {
         networkErrorHandler(error);
      }
   };

   const isError = !!errors || Object.keys(networkErrors).length !== 0;

   return (
      <form onSubmit={onSubmitHandler}>
         <TextField
            label="Название проекта"
            value={projectData.name}
            error={errors?.fieldErrors.name?.join(", ") ?? networkErrors.name}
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
