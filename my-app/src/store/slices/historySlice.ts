import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Command, CommandHistory } from '../../types/commandHistory.ts';

interface HistoryState {
  past: Command[];
  future: Command[];
  isRecording: boolean; // Флаг для временного отключения записи истории
}

const initialState: HistoryState = {
  past: [],
  future: [],
  isRecording: true,
};

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    // Добавление команды в историю
    addToHistory: (state, action: PayloadAction<Command>) => {
      if (!state.isRecording) return;

      state.past.push(action.payload);
      state.future = []; // Очищаем будущее при новом действии
    },

    // Undo
    undo: (state, action: PayloadAction<{
      getCurrentState: () => any;
      applyPreviousState: (state: any) => void;
    }>) => {
      if (state.past.length === 0) return;

      // Временно отключаем запись истории
      state.isRecording = false;

      try {
        const lastCommand = state.past[state.past.length - 1];
        state.future.push(lastCommand);
        state.past.pop();
      } finally {
        // Включаем запись истории обратно
        state.isRecording = true;
      }
    },

    // Redo
    redo: (state, action: PayloadAction<{
      getPreviousState: () => any;
      applyNextState: (state: any) => void;
    }>) => {
      if (state.future.length === 0) return;

      state.isRecording = false;

      try {
        const nextCommand = state.future[state.future.length - 1];
        state.past.push(nextCommand);
        state.future.pop();
      } finally {
        state.isRecording = true;
      }
    },

    // Очистка истории
    clearHistory: (state) => {
      state.past = [];
      state.future = [];
    },

    // Включение/выключение записи истории
    setRecording: (state, action: PayloadAction<boolean>) => {
      state.isRecording = action.payload;
    },

    // Массовое обновление истории
    updateHistory: (state, action: PayloadAction<CommandHistory>) => {
      state.past = action.payload.past;
      state.future = action.payload.future;
    },

    resetHistory: () => initialState,
  },
});

export const {
  addToHistory,
  undo,
  redo,
  clearHistory,
  setRecording,
  updateHistory,
  resetHistory,
} = historySlice.actions;

export default historySlice.reducer;