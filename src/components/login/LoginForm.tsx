import React, { type FormEvent, type FC } from "react";
import { TextField } from "../ui/form/TextField";
import { useNetworkErrors } from "@/hooks/useNetworkErrors";
import { useLocationBackground } from "@/providers/LocationBackgroundProvider";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "../ui/Button";
import { useSignInMutation } from "@/store/auth/api";
import { authNetworkErrorsHandler } from "@/utils/networkErrorHandlers";
import { z } from "zod";
import { useForm } from "@/hooks/useForm";
import { ModalProvider } from "@/providers/ModalProvider";
import { LightSpinner } from "../ui/Spinner";

interface LoginFormProps {}

const loginSchema = z.object({
   email: z.email("Некорректный email"),
   password: z.string().nonempty("Введите пароль"),
});

type LoginFormType = z.infer<typeof loginSchema>;

const initialData: LoginFormType = {
   email: "",
   password: "",
};

export const LoginForm: FC<LoginFormProps> = ({}) => {
   const { data: loginData, changeHandler, errors, validate } = useForm({ initialData, schema: loginSchema });

   const { networkErrors, networkErrorHandler } = useNetworkErrors(loginData);

   const locationBackground = useLocationBackground();
   const navigate = useNavigate();
   const location = useLocation();

   const [login, { isLoading }] = useSignInMutation();

   const onSubmitHandler = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
      event.preventDefault();

      const validatedErrors = validate(loginData);
      if (validatedErrors) {
         return;
      }

      try {
         await login(loginData).unwrap();
         console.log("after login");
         const locationFrom: Location | undefined = location.state?.from;
         navigate(locationFrom ?? locationBackground ?? "/");
      } catch (error) {
         const authError = authNetworkErrorsHandler(error);
         networkErrorHandler(authError);
      }
   };

   const isError = !!errors || Object.keys(networkErrors).length !== 0;

   return (
      <>
         <form onSubmit={onSubmitHandler}>
            <TextField
               label="Электронная почта"
               value={loginData.email}
               onChange={(email) => changeHandler({ email })}
               error={errors?.fieldErrors.email?.join(", ") ?? networkErrors.email}
            />
            <TextField
               label="Пароль"
               type="password"
               value={loginData.password}
               onChange={(password) => changeHandler({ password })}
               error={errors?.fieldErrors.password?.join(", ") ?? networkErrors.password}
            />
            <Button disabled={isError || isLoading}>Войти</Button>
         </form>
         {isLoading && (
            <ModalProvider>
               <LightSpinner />
            </ModalProvider>
         )}
      </>
   );
};
