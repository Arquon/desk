import { type IUserData } from "@/types/auth/IUserData";
import { api } from "../api";
import { localStorageService } from "@/services/localStorage.service";

const usersEndPoint = "users/";

const userApi = api.injectEndpoints({
   endpoints: (build) => ({
      fetchUserData: build.query<IUserData | null, void>({
         queryFn: async (_arg, _api, _extra, baseQuery) => {
            const { localId } = localStorageService.getCredentials();
            if (!localId) {
               return {
                  error: {
                     status: 401,
                     data: { error: "Unauthorized" },
                  },
               };
            }

            const result = await baseQuery(`${usersEndPoint}${localId}/`);

            if (result.error) {
               return { error: result.error };
            }

            return { data: result.data as IUserData };
         },
         providesTags: ["User"],
      }),
      createUser: build.mutation<IUserData, IUserData>({
         query: (userData) => ({
            url: `${usersEndPoint}${userData.id}/`,
            method: "PUT",
            body: {
               ...userData,
            },
         }),
         invalidatesTags: ["User"],
      }),
   }),
});

export const { useFetchUserDataQuery, useCreateUserMutation } = userApi;
export const useFetchUserDataQueryState = userApi.endpoints.fetchUserData.useQueryState;
