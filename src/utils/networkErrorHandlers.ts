import { type IAuthData } from "@/types/auth/IAuthData";
import { type DeepPartial } from "@/types/default";
import { type ValidationErrors } from "@/types/validator/errorTypes";
import { isString } from "./typeChecking";
import { type FetchBaseQueryError } from "@reduxjs/toolkit/query";

interface NetworkErrors {
   _401: {
      unauthorized: string;
      default: string;
   };
   _404: {
      not_found: string;
      default: string;
   };
   unhandled: string;
}

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
   return typeof error === "object" && error != null && "status" in error;
}

interface FireBaseAuthErrorResponse {
   error: {
      code: number;
      message: string;
      errors?: unknown[];
   };
}

function isFireBaseAuthError(data: unknown): data is FireBaseAuthErrorResponse {
   if (typeof data !== "object" || data === null || !("error" in data)) {
      return false;
   }

   const { error } = data;
   return (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      "message" in error &&
      typeof error.message === "string"
   );
}

function networkErrorsHandler(
   error: unknown,
   defaultErrorMessages: NetworkErrors,
   customErrorMessages?: DeepPartial<NetworkErrors>
): string {
   if (isFetchBaseQueryError(error)) {
      const { status, data } = error;

      if (typeof data === "object" && data !== null && "error" in data && typeof data.error === "string") {
         if (status === 401) {
            switch (data.error) {
               case "Unauthorized":
                  return customErrorMessages?._401?.unauthorized ?? defaultErrorMessages._401.unauthorized;
               default:
                  return customErrorMessages?._401?.default ?? defaultErrorMessages._401.default;
            }
         }

         if (status === 404) {
            switch (data.error) {
               case "Not Found":
                  return customErrorMessages?._404?.not_found ?? defaultErrorMessages._404.not_found;
               default:
                  return customErrorMessages?._404?.default ?? defaultErrorMessages._404.default;
            }
         }
      }

      return customErrorMessages?.unhandled ?? defaultErrorMessages.unhandled;
   }

   if (isString(error)) {
      return error;
   }

   return "Неизвестная ошибка";
}

const defaultNetworkErrorsMessages: NetworkErrors = {
   _401: {
      unauthorized: "Недостаточно прав",
      default: "Непредвиденная ошибка 401",
   },
   _404: {
      not_found: "Не найдено",
      default: "Непредвиденная ошибка 404",
   },
   unhandled: "Непредвиденная ошибка сети",
};

function netWorkErrorsHandlerGenerator(defaultNetworkErrors: NetworkErrors = defaultNetworkErrorsMessages) {
   return function (error: unknown, customErrorMessages?: DeepPartial<NetworkErrors>) {
      return networkErrorsHandler(error, defaultNetworkErrors, customErrorMessages);
   };
}

export const tasksNetworkErrorsHandler = netWorkErrorsHandlerGenerator();
export const userNetworkErrorsHandler = netWorkErrorsHandlerGenerator();
export const projectNetworkErrorsHandler = netWorkErrorsHandlerGenerator();
export const statusesNetworkErrorsHandler = netWorkErrorsHandlerGenerator();

export function authNetworkErrorsHandler(error: unknown): ValidationErrors<IAuthData> | string {
   if (isFetchBaseQueryError(error)) {
      const { status, data } = error;

      const errorObject: ValidationErrors<IAuthData> = {};

      if (isFireBaseAuthError(data)) {
         const { message } = data.error;

         if (status === 400) {
            switch (message) {
               case "INVALID_EMAIL":
                  errorObject.email = "Введен некорректный email";
                  return errorObject;
               case "EMAIL_NOT_FOUND":
                  errorObject.email = "Пользователь с указанным email не зарегистрирован";
                  return errorObject;
               case "INVALID_PASSWORD":
                  errorObject.password = "Введен неверный пароль";
                  return errorObject;
               case "INVALID_LOGIN_CREDENTIALS":
                  return "Введены неверные данные";
            }

            if (message.startsWith("TOO_MANY_ATTEMPTS")) return "Слишком много попыток входа";
         }
      }
   }

   if (isString(error)) {
      return error;
   }

   return "Неизвестная ошибка";
}
