// presentationSlice.ts
import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from "@reduxjs/toolkit";
import { ID } from '../../appwrite/config.ts';

interface PresentationState {
  id: string;
  title: string;
  currentSlideId: string | null;
  date_created: number;
  date_updated: number;
}

const initialState: PresentationState = {
  id: ID.unique(),
  title: 'Новая презентация',
  currentSlideId: null,
  date_created: Date.now(),
  date_updated: Date.now(),
};

const presentationSlice = createSlice({
  name: 'presentation',
  initialState,
  reducers: {
    updatePresentationId: (state, action: PayloadAction<string>) => {
      state.id = action.payload;
    },

    updateTitle: (state, action: PayloadAction<string>) => {
      state.title = action.payload;
      state.date_updated = Date.now();
    },

    setCurrentSlideId: (state, action: PayloadAction<string | null>) => {
      state.currentSlideId = action.payload;
    },

    setActiveSlide: (state, action: PayloadAction<string | null>) => {
      state.currentSlideId = action.payload;
    },

    // Новый action для обновления даты
    updatePresentationDate: (state) => {
      state.date_updated = Date.now();
    },

    resetPresentationState: () => initialState,
  },
});

export const {
  updatePresentationId,
  updateTitle,
  setCurrentSlideId,
  setActiveSlide,
  updatePresentationDate,
  resetPresentationState,
} = presentationSlice.actions;

export default presentationSlice.reducer;