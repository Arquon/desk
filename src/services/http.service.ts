import axios, { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import configFile from "@@/config/config.json";
import { localStorageService } from "./localStorage.service";
import { authService } from "./auth.service";
import store from "@/store/store";
import { signOutAction } from "@/store/sharedActions";
import { type IUserCredentials } from "@/types/auth/IUserCredentials";

function fireBaseDataParse(response: AxiosResponse<any, any>): any {
   const { data } = response;
   if (data === null && response.config.method?.toLocaleLowerCase() !== "delete") {
      throw new AxiosError("CustomError", "NOT_FOUND", undefined, undefined, {
         status: 404,
         statusText: "Not Found",
         headers: undefined as unknown as any,
         config: undefined as unknown as any,
         data: {},
      });
   }
   if (data && !data.id) {
      return Object.values(response.data).map((value) => value);
   }
   return data;
}

const httpService = axios.create({
   baseURL: configFile.baseURL,
});

let refreshPromise: null | Promise<IUserCredentials> = null;

httpService.interceptors.request.use(async function (config): Promise<InternalAxiosRequestConfig<any>> {
   if (configFile.isFireBase) {
      if (config.url === undefined) return config;
      const containSlash = /\/$/gi.test(config.url);

      if (containSlash) {
         config.url = config.url.slice(0, -1) + ".json";
      }

      const { expiresIn, refreshToken } = localStorageService.getCredentials();

      if (refreshToken && Number(expiresIn) < Date.now()) {
         try {
            if (!refreshPromise) {
               refreshPromise = authService.refreshToken(refreshToken);
            }
            const data = await refreshPromise;
            localStorageService.setCredentials(data);
         } catch (error) {
            localStorageService.removeCredentials();
            store.dispatch(signOutAction());
            return await Promise.reject(error);
         } finally {
            refreshPromise = null;
         }
      }

      const { idToken } = localStorageService.getCredentials();
      if (idToken) {
         config.params = { ...config.params, auth: idToken };
      }
   }

   return config;
});

httpService.interceptors.response.use(function (response): AxiosResponse<any, any> {
   if (configFile.isFireBase) {
      return { ...response, data: fireBaseDataParse(response) };
   }

   return response;
});

export default httpService;
