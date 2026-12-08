import { combineReducers, configureStore, type Reducer } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { useDispatch, useSelector } from "react-redux";
import { configureApi, landlordApi, type ApiConfig } from "./api.js";
import { uiSlice } from "./uiSlice.js";

export const rootReducer = combineReducers({
  ui: uiSlice.reducer,
  [landlordApi.reducerPath]: landlordApi.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

/**
 * Builds the store. Mobile passes `wrapReducer` to add redux-persist; web doesn't need it.
 */
export const createLandlordStore = (
  api: ApiConfig,
  options: { wrapReducer?: (r: typeof rootReducer) => Reducer; serializableIgnoredActions?: string[] } = {},
) => {
  configureApi(api);
  const reducer = options.wrapReducer ? options.wrapReducer(rootReducer) : rootReducer;
  const store = configureStore({
    reducer,
    middleware: (getDefault) =>
      getDefault({ serializableCheck: { ignoredActions: options.serializableIgnoredActions ?? [] } }).concat(
        landlordApi.middleware,
      ),
  });
  setupListeners(store.dispatch);
  return store;
};

export type LandlordStore = ReturnType<typeof createLandlordStore>;
export type AppDispatch = LandlordStore["dispatch"];
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
