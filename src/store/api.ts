import {
   type BaseQueryFn,
   type FetchArgs,
   type FetchBaseQueryError,
   createApi,
   fetchBaseQuery,
   type BaseQueryApi,
} from "@reduxjs/toolkit/query/react";
import configFile from "@@/config/config.json";
import { localStorageService } from "@/services/localStorage.service";
import { signOutAction } from "./sharedActions";
import { type IUserCredentials } from "@/types/auth/IUserCredentials";
import { type IRefreshResponse } from "@/types/auth/IRefreshResponse";

interface ExtraOptions {
   isAuth?: boolean;
   isList?: boolean;
}

const rawBaseQuery = fetchBaseQuery({
   baseUrl: configFile.baseURL,
});

const rawAuthBaseQuery = fetchBaseQuery({
   baseUrl: configFile.authBaseURL,
});

const authBaseQuery: BaseQueryFn<FetchArgs | string, unknown, FetchBaseQueryError, ExtraOptions> = async (
   args,
   api,
   extraOptions
) => {
   const adjacentArgs = typeof args === "string" ? { url: args } : { ...args };
   adjacentArgs.params = {
      ...adjacentArgs.params,
      key: process.env.FIREBASE_KEY,
   };

   return await rawAuthBaseQuery(adjacentArgs, api, extraOptions);
};

let refreshPromise: Promise<string | null> | null = null;

const getValidToken = async (api: BaseQueryApi) => {
   const localCredentials = localStorageService.getCredentials();
   const { expiresIn, refreshToken, idToken } = localCredentials;

   if (!(refreshToken && Number(expiresIn) < Date.now())) {
      return {
         token: idToken,
      };
   }

   if (!refreshPromise) {
      refreshPromise = performTokenRefresh(refreshToken, api);
   }

   const result = await refreshPromise;
   refreshPromise = null;

   if (!result) return { isRefreshTokenError: true };

   return { token: result };
};

const performTokenRefresh = async (refreshToken: string, api: BaseQueryApi) => {
   const response = await authBaseQuery(
      {
         url: "token",
         method: "POST",
         body: {
            grant_type: "refresh_token",
            refresh_token: refreshToken,
         },
      },
      api,
      {}
   );

   if (response.error) {
      localStorageService.removeCredentials();
      api.dispatch(signOutAction());
      return null;
   }

   const rawData = response.data as IRefreshResponse;

   const credentials: IUserCredentials = {
      idToken: rawData.id_token,
      refreshToken: rawData.refresh_token,
      expiresIn: Number(rawData.expires_in),
      localId: rawData.user_id,
   };

   localStorageService.setCredentials(credentials);
   return credentials.idToken;
};

const baseQuery: BaseQueryFn<FetchArgs | string, unknown, FetchBaseQueryError, ExtraOptions> = async (
   args,
   api,
   extraOptions
) => {
   const adjacentParams = typeof args === "string" ? { url: args } : { ...args };

   if (configFile.isFireBase) {
      const containSlash = /\/$/gi.test(adjacentParams.url);

      if (containSlash) {
         adjacentParams.url = adjacentParams.url.slice(0, -1) + ".json";
      }

      const result = await getValidToken(api);

      if (result.isRefreshTokenError) {
         return {
            error: {
               status: 401,
               data: { error: "Unauthorized" },
            },
         };
      }

      const { token } = result;

      if (token) {
         adjacentParams.params = { ...adjacentParams.params, auth: token };
      }
   }

   const result = await rawBaseQuery(adjacentParams, api, extraOptions);

   if (configFile.isFireBase && result.data === null && adjacentParams.method?.toLocaleLowerCase() !== "delete") {
      if (extraOptions?.isList) {
         return { data: [] };
      }

      return {
         error: {
            status: 404,
            data: { error: "Not Found" },
         },
      };
   }

   if (result.data && typeof result.data === "object" && !Object.hasOwn(result.data, "id")) {
      result.data = Object.values(result.data).map((value) => value);
   }

   return result;
};

const appBaseQuery: BaseQueryFn<
   FetchArgs | string,
   unknown,
   FetchBaseQueryError,
   { isAuth?: boolean; isList?: boolean }
> = async (args, api, extraOptions) => {
   if (extraOptions?.isAuth) {
      return await authBaseQuery(args, api, extraOptions);
   }

   return await baseQuery(args, api, extraOptions);
};

export const api = createApi({
   reducerPath: "appApi",
   baseQuery: appBaseQuery,
   tagTypes: ["Projects", "Statuses", "Tasks", "User"],
   endpoints: () => ({}),
});
