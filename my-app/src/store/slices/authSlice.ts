// store/slices/authSlice.ts
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { account, ID } from '../../appwrite/config.ts';

interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
  isInitialized: false,
};

// Проверка текущего пользователя
export const getCurrentUser = createAsyncThunk(
  'auth/currentUser',
  async (_, { rejectWithValue }) => {
    try {
      console.log('Проверка текущей сессии...');
      const user = await account.get();

      // Проверяем, что это реальный пользователь с email, а не анонимная сессия
      if (!user.email || !user.name) {
        console.log('Обнаружена анонимная сессия, требуется вход');
        return rejectWithValue('Требуется аутентификация');
      }

      console.log('Пользователь аутентифицирован:', user.email);
      return {
        id: user.$id,
        email: user.email,
        name: user.name,
      };
    } catch (error: any) {
      console.log('Пользователь не авторизован:', error.message);
      return rejectWithValue('Пользователь не авторизован');
    }
  }
);

// Регистрация пользователя - ИСПРАВЛЕННАЯ ВЕРСИЯ
export const registerUser = createAsyncThunk(
  'auth/register',
  async ({ email, password, name }: { email: string; password: string; name: string }, { rejectWithValue }) => {
    try {
      console.log('Начало регистрации пользователя...');

      // ОЧИЩАЕМ ВСЕ СЕССИИ ПЕРЕД РЕГИСТРАЦИЕЙ
      try {
        await account.deleteSessions();
        console.log('✓ Существующие сессии очищены');
      } catch (sessionError) {
        console.log('Не было активных сессий для очистки');
      }

      console.log('Создание аккаунта...');
      const user = await account.create(
        ID.unique(),
        email,
        password,
        name
      );

      console.log('Аккаунт создан, создание сессии...');
      // Сразу создаем сессию после регистрации
      await account.createEmailPasswordSession(email, password);

      console.log('✓ Регистрация завершена успешно');
      return {
        id: user.$id,
        email: user.email,
        name: user.name,
      };
    } catch (error: any) {
      console.error('❌ Ошибка регистрации:', error);
      return rejectWithValue(error.message || 'Ошибка регистрации');
    }
  }
);

// Вход пользователя - ИСПРАВЛЕННАЯ ВЕРСИЯ
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }, { rejectWithValue }) => {
    try {
      console.log('Начало входа пользователя...');

      // ОЧИЩАЕМ ВСЕ СЕССИИ ПЕРЕД ВХОДОМ
      try {
        await account.deleteSessions();
        console.log('✓ Существующие сессии очищены');
      } catch (sessionError) {
        console.log('Не было активных сессий для очистки');
      }

      console.log('Создание сессии...');
      // Создаем сессию
      await account.createEmailPasswordSession(email, password);

      console.log('Получение данных пользователя...');
      // Получаем данные пользователя
      const user = await account.get();

      console.log('✓ Вход выполнен успешно');
      return {
        id: user.$id,
        email: user.email,
        name: user.name,
      };
    } catch (error: any) {
      console.error('❌ Ошибка входа:', error);
      return rejectWithValue(error.message || 'Ошибка входа');
    }
  }
);

// Выход пользователя
export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      // Очищаем ВСЕ сессии Appwrite
      await account.deleteSessions();
      console.log('✓ Все сессии очищены');
      return null;
    } catch (error: any) {
      console.error('Logout error:', error);
      // Даже если ошибка, все равно очищаем локальное состояние
      return null;
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setInitialized: (state) => {
      state.isInitialized = true;
    },
    // Принудительный сброс аутентификации
    forceLogout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Current User
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.isInitialized = true;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Logout
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const { clearError, setInitialized, forceLogout } = authSlice.actions;
export default authSlice.reducer;