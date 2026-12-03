import { configureStore } from '@reduxjs/toolkit';
import { caseActivityReducer } from '@/entities/case';

/**
 * Redux Toolkit store for MedTriage-TN mobile (Feature-Sliced `app` layer).
 * Slices live in their owning `entities` / `features` / `shared` layers;
 * the store only composes reducers. No server state, no secrets, no PII.
 */
export const makeStore = () =>
  configureStore({
    reducer: {
      caseActivity: caseActivityReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
