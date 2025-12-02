import { configureStore } from '@reduxjs/toolkit';
import presentationReducer from './slices/presentationSlice';
import slidesReducer from './slices/slidesSlice';
import elementsReducer from './slices/elementsSlice';
import historyReducer from './slices/historySlice';
import selectionReducer from './slices/selectionSlice';
import authReducer from './slices/authSlice';
import { historyMiddleware } from './middleware/historyMiddleware';

export const store = configureStore({
  reducer: {
    presentation: presentationReducer,
    slides: slidesReducer,
    elements: elementsReducer,
    history: historyReducer,
    selection: selectionReducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(historyMiddleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;