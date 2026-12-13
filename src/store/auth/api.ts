import { type IRegistrationData } from "@/types/auth/IRegistrationData";
import { type IUserCredentials } from "@/types/auth/IUserCredentials";
import { api } from "../api";
import { type IAuthData } from "@/types/auth/IAuthData";
import { type IAuthResponse } from "@/types/auth/IAuthResponse";
import { localStorageService } from "@/services/localStorage.service";

const authApi = api.injectEndpoints({
   endpoints: (builder) => ({
      signUp: builder.mutation<IUserCredentials, IRegistrationData>({
         query: (registrationData) => ({
            url: `accounts:signUp`,
            method: "POST",
            body: {
               ...registrationData,
               returnSecureToken: true,
            },
         }),
         extraOptions: {
            isAuth: true,
         },
         onQueryStarted: async (_arg, { queryFulfilled }) => {
            try {
               const { data } = await queryFulfilled;
               localStorageService.setCredentials(data);
            } catch {}
         },
      }),
      signIn: builder.mutation<IAuthResponse, IAuthData>({
         query: (loginData) => ({
            url: "accounts:signInWithPassword",
            method: "POST",
            body: {
               ...loginData,
               returnSecureToken: true,
            },
         }),
         extraOptions: {
            isAuth: true,
         },
         onQueryStarted: async (arg, { dispatch, queryFulfilled }) => {
            try {
               const { data } = await queryFulfilled;
               localStorageService.setCredentials(data);
               dispatch(api.util.invalidateTags(["User"]));
            } catch {}
         },
      }),
   }),
});

export const { useSignInMutation, useSignUpMutation } = authApi;
