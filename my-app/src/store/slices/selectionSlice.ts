import { createSlice } from '@reduxjs/toolkit'
import type {PayloadAction} from "@reduxjs/toolkit";

interface SelectionState {
  selectedSlideIds: string[]
  selectedElementIds: string[]
}

const initialState: SelectionState = {
  selectedSlideIds: [],
  selectedElementIds: [],
}

const selectionSlice = createSlice({
  name: 'selection',
  initialState,
  reducers: {
    selectSlides: (state, action: PayloadAction<string[]>) => {
      state.selectedSlideIds = action.payload
    },

    selectElements: (state, action: PayloadAction<string[]>) => {
      state.selectedElementIds = action.payload
    },

    clearSelection: (state) => {
      state.selectedSlideIds = []
      state.selectedElementIds = []
    },
  },
})

export const { selectSlides, selectElements, clearSelection } = selectionSlice.actions
export default selectionSlice.reducer