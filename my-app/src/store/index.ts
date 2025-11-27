import { configureStore } from '@reduxjs/toolkit'
import presentationReducer from './slices/presentationSlice'
import selectionReducer from './slices/selectionSlice'
import authReducer from "./slices/authSlice.ts";

export const store = configureStore({
  reducer: {
    presentation: presentationReducer,
    selection: selectionReducer,
    auth: authReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch