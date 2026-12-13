import { type AppDispatch } from "./store";
import { localStorageService } from "@/services/localStorage.service";
import { api } from "./api";

export const signOutAction = () => (dispatch: AppDispatch) => {
   localStorageService.removeCredentials();
   dispatch(api.util.resetApiState());
};
