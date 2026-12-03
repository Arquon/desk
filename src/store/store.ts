import { combineReducers, configureStore, type Middleware } from "@reduxjs/toolkit";
import { type TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import { api } from "./api";
import { signOutAction } from "./sharedActions";
import { localStorageService } from "@/services/localStorage.service";

const appReducer = combineReducers({
   [api.reducerPath]: api.reducer,
});

const rootReducer: typeof appReducer = (state, action) => {
   if (action.type === signOutAction.type) {
      localStorageService.removeCredentials();
      return appReducer(undefined, action);
   }
   return appReducer(state, action);
};

const store = configureStore({
   reducer: rootReducer,
   devTools: process.env.NODE_ENV !== "production",
   middleware: (getDefaultMiddleware) => {
      const extraMiddlewares: Middleware[] = [];

      if (process.env.NODE_ENV !== "production") {
         // extraMiddlewares.push(logger);
      }

      extraMiddlewares.push(api.middleware);

      return getDefaultMiddleware().concat(...extraMiddlewares);
   },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppGetState = typeof store.getState;
export type AppActionType<T = void> = (dispatch: AppDispatch, getState: AppGetState) => T;

// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;
