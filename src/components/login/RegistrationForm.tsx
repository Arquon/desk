import { useForm } from "@/hooks/useForm";
import React, { type FormEvent, type FC } from "react";
import { TextField } from "../ui/form/TextField";
import { useNetworkErrors } from "@/hooks/useNetworkErrors";
import { useLocationBackground } from "@/providers/LocationBackgroundProvider";
import { useNavigate } from "react-router-dom";
import { type IAuthData } from "@/types/auth/IAuthData";
import { useSignUpMutation } from "@/store/auth/api";
import { useCreateUserMutation } from "@/store/user/api";
import { authNetworkErrorsHandler } from "@/utils/networkErrorHandlers";
import { z } from "zod";
import { latinaAndNumericRegex, isCapitalSymbolRegex, isDigitSymbolRegex } from "@/utils/regex";

interface RegistrationFormState extends IAuthData {
   passwordRepeat: string;
}

const initialData: RegistrationFormState = {
   email: "",
   password: "",
   passwordRepeat: "",
};

const registrationSchema = z
   .object({
      email: z.email(),
      password: z
         .string()
         .min(7)
         .max(20)
         .regex(latinaAndNumericRegex, { error: "Пароль должен состоять из букв латинского алфавита и цифр" })
         .regex(isCapitalSymbolRegex, { error: "Пароль должен содержать хотя бы одну заглавную букву" })
         .regex(isDigitSymbolRegex, { error: "Пароль должен содержать хотя бы одну цифру" }),
      passwordRepeat: z.string(),
   })
   .refine((data) => data.password === data.passwordRepeat, {
      message: "Пароли должны совпадать",
      path: ["passwordRepeat"],
   });

interface RegistrationFormProps {}

export const RegistrationForm: FC<RegistrationFormProps> = ({}) => {
   const {
      data: registrationData,
      changeHandler,
      errors,
      validate,
   } = useForm({ initialData, schema: registrationSchema });
   const { networkErrors, networkErrorHandler } = useNetworkErrors(registrationData);
   const locationBackground = useLocationBackground();
   const navigate = useNavigate();

   const [register] = useSignUpMutation();
   const [createUserMutation, {}] = useCreateUserMutation();

   const onSubmitHandler = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
      event.preventDefault();

      const validatedErrors = validate(registrationData);
      if (validatedErrors) {
         return;
      }

      try {
         const { localId: id } = await register(registrationData).unwrap();
         await createUserMutation({ email: registrationData.email, id }).unwrap();
         navigate(locationBackground ?? "/");
      } catch (error) {
         const authError = authNetworkErrorsHandler(error);
         networkErrorHandler(authError);
      }
   };

   const isError = !!errors || Object.keys(networkErrors).length !== 0;

   return (
      <form onSubmit={onSubmitHandler}>
         <TextField
            label="Электронная почта"
            value={registrationData.email}
            onChange={(email) => changeHandler({ email })}
            error={errors?.fieldErrors.email?.join(", ") ?? networkErrors.email}
         />
         <TextField
            label="Пароль"
            value={registrationData.password}
            onChange={(password) => changeHandler({ password })}
            error={errors?.fieldErrors.password?.join(", ") ?? networkErrors.password}
            type="password"
         />
         <TextField
            label="Повторите пароль"
            value={registrationData.passwordRepeat}
            onChange={(passwordRepeat) => changeHandler({ passwordRepeat })}
            error={errors?.fieldErrors.passwordRepeat?.join(", ")}
            type="password"
         />
         <button className="btn btn-primary w-100 mx-auto" type="submit" disabled={isError}>
            Зарегистрироваться
         </button>
      </form>
   );
};
