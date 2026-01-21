// store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import presentationReducer from './slices/presentationSlice';
import slidesReducer from './slices/slidesSlice';
import elementsReducer from './slices/elementsSlice';
import historyReducer from './slices/historySlice';
import selectionReducer from './slices/selectionSlice';
import authReducer from './slices/authSlice';
import themeReducer from './slices/themeSlice';
import i18nReducer from './slices/i18nSlice';
import { historyMiddleware } from './middleware/historyMiddleware';
import { themeMiddleware } from './middleware/themeMiddleware';
import { i18nMiddleware } from './middleware/i18nMiddleware';
import { persistenceMiddleware } from './middleware/persistenceMiddleware';

export const store = configureStore({
  reducer: {
    presentation: presentationReducer,
    slides: slidesReducer,
    elements: elementsReducer,
    history: historyReducer,
    selection: selectionReducer,
    auth: authReducer,
    theme: themeReducer,
    i18n: i18nReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      historyMiddleware,
      themeMiddleware,
      i18nMiddleware,
      persistenceMiddleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;