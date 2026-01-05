// presentationSlice.ts - ВОССТАНАВЛИВАЕМ setActiveSlide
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

    // ВОССТАНАВЛИВАЕМ этот action
    setActiveSlide: (state, action: PayloadAction<string | null>) => {
      state.currentSlideId = action.payload;
    },

    resetPresentation: () => initialState,

    updatePresentationDate: (state) => {
      state.date_updated = Date.now();
    },
  },
});

export const {
  updatePresentationId,
  updateTitle,
  setCurrentSlideId,
  setActiveSlide, // ВОССТАНАВЛИВАЕМ экспорт
  resetPresentation,
  updatePresentationDate,
} = presentationSlice.actions;

export default presentationSlice.reducer;