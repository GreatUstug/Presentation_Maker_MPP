// services/appwriteService.ts
import { ID, storage, databases, account } from '../appwrite/config';
import type { Presentation } from '../types/presentation';

const DATABASE_ID = '692817b60037d4f46133';
const COLLECTION_ID = 'presentations';
const BUCKET_ID = 'images';

// Флаги для отслеживания состояния сессии
let isSessionInitialized = false;
let isLoggingOut = false;

// Функция валидации презентации
function validatePresentation(presentation: Presentation): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!presentation.id || typeof presentation.id !== 'string') {
    errors.push('Invalid presentation ID');
  }

  if (!presentation.title || typeof presentation.title !== 'string') {
    errors.push('Invalid presentation title');
  }

  if (!Array.isArray(presentation.slides)) {
    errors.push('Slides must be an array');
  } else {
    presentation.slides.forEach((slide, index) => {
      if (!slide.id) {
        errors.push(`Slide ${index + 1} has no ID`);
      }
      if (!Array.isArray(slide.elements)) {
        errors.push(`Slide ${index + 1} has invalid elements`);
      }

      // Валидация элементов слайда
      slide.elements.forEach((element, elementIndex) => {
        if (!element.id) {
          errors.push(`Element ${elementIndex + 1} in slide ${index + 1} has no ID`);
        }
        if (typeof element.x !== 'number' || typeof element.y !== 'number') {
          errors.push(`Element ${elementIndex + 1} in slide ${index + 1} has invalid coordinates`);
        }
      });
    });
  }

  if (typeof presentation.currentIndex !== 'number' || presentation.currentIndex < 0) {
    errors.push('Invalid current index');
  }

  if (presentation.currentIndex >= presentation.slides.length) {
    errors.push('Current index out of bounds');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

// Функция санитаризации данных
function sanitizePresentation(presentation: Presentation): Presentation {
  return {
    ...presentation,
    slides: presentation.slides.map(slide => ({
      ...slide,
      elements: slide.elements.map(element => ({
        ...element,
        // Очистка потенциально опасных данных
        id: element.id?.toString().replace(/[^a-zA-Z0-9_-]/g, '') || generateId(),
        // Для текстовых элементов - базовый XSS protection
        ...(element.type === 'text' && {
          content: element.content?.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') || ''
        }),
        // Гарантируем числовые значения
        x: Number(element.x) || 0,
        y: Number(element.y) || 0,
        width: Number(element.width) || 100,
        height: Number(element.height) || 100,
        date_created: typeof element.date_created === 'number' ? element.date_created : Date.now(),
        date_updated: typeof element.date_updated === 'number' ? element.date_updated : Date.now()
      }))
    }))
  };
}

// Вспомогательная функция для генерации ID
function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

// Метод для загрузки как Data URL
async function uploadImageAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        resolve(e.target.result as string);
      } else {
        reject(new Error('Не удалось прочитать файл'));
      }
    };
    reader.onerror = () => reject(new Error('Ошибка чтения файла'));
    reader.readAsDataURL(file);
  });
}

export const appwriteService = {
  // Метод для установки флага логаута
  setLoggingOut: (loggingOut: boolean) => {
    isLoggingOut = loggingOut;
    if (loggingOut) {
      isSessionInitialized = false;
    }
  },

  // ОБНОВЛЕНО: Упрощенная проверка сессии - только для аутентифицированных пользователей
  async ensureAuthenticatedSession(): Promise<void> {
    // Проверка на процесс логаута
    if (isLoggingOut) {
      console.log('Логаут в процессе, пропускаем создание сессии');
      return;
    }

    // Проверка на уже инициализированную сессию
    if (isSessionInitialized) {
      console.log('✓ Сессия уже инициализирована');
      return;
    }

    try {
      // Пробуем получить текущую сессию
      const user = await account.get();

      // Проверяем, что это реальный пользователь, а не анонимная сессия
      if (user.email && user.name) {
        console.log('✓ Аутентифицированная сессия активна');
        isSessionInitialized = true;
      } else {
        console.log('Обнаружена анонимная сессия, требуется аутентификация');
        throw new Error('Требуется аутентификация');
      }
    } catch (error) {
      console.log('Нет активной аутентифицированной сессии');
      throw new Error('Требуется аутентификация для выполнения операции');
    }
  },

  // ОБНОВЛЕНО: Метод загрузки изображения без использования трансформаций
  async uploadImage(file: File): Promise<string> {
    try {
      console.log('🚀 Начало загрузки изображения...', {
        name: file.name,
        type: file.type,
        size: `${(file.size / 1024).toFixed(2)} KB`
      });

      // Проверяем аутентификацию
      try {
        await this.ensureAuthenticatedSession();
      } catch (authError) {
        console.error('❌ Ошибка аутентификации:', authError);
        throw new Error('Для загрузки изображений требуется войти в систему');
      }

      // Валидация файла
      const MAX_SIZE = 10 * 1024 * 1024; // 10MB максимум
      if (file.size > MAX_SIZE) {
        throw new Error(`Файл слишком большой. Максимальный размер: ${(MAX_SIZE / 1024 / 1024).toFixed(1)} MB`);
      }

      // Разрешенные типы файлов
      const ALLOWED_TYPES = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/gif',
        'image/webp',
        'image/svg+xml'
      ];

      if (!ALLOWED_TYPES.includes(file.type)) {
        throw new Error('Поддерживаются только файлы изображений (JPEG, PNG, GIF, WebP, SVG)');
      }

      // Загружаем файл в Storage
      const fileId = ID.unique();
      console.log('📤 Загрузка файла в Storage...');

      const response = await storage.createFile(
        BUCKET_ID,
        fileId,
        file
      );

      console.log('✅ Файл загружен в Storage, ID:', response.$id);

      // ВАЖНО: Используем getFileView вместо getFilePreview для избежания трансформаций
      // На бесплатном тарифе Appwrite трансформации недоступны
      const fileUrl = storage.getFileView(BUCKET_ID, response.$id);

      console.log('🔗 Получен URL файла:', fileUrl);

      // Проверяем, что URL валиден (но не загружаем изображение полностью)
      if (!fileUrl || typeof fileUrl !== 'string') {
        throw new Error('Не удалось получить URL файла');
      }

      // Простая проверка URL без загрузки изображения
      if (!fileUrl.startsWith('http') && !fileUrl.startsWith('data:')) {
        console.warn('URL имеет неожиданный формат:', fileUrl.substring(0, 100));
      }

      console.log('🎉 Изображение успешно загружено');
      return fileUrl;

    } catch (error: any) {
      console.error('❌ Критическая ошибка загрузки изображения:', {
        message: error.message,
        code: error.code,
        type: error.type
      });

      // Обработка специфических ошибок Appwrite
      if (error.code === 403 && error.type === 'storage_image_transformations_blocked') {
        console.warn('ℹ️ Трансформации изображений недоступны на бесплатном тарифе');
        console.log('🔄 Пробуем загрузить изображение как Data URL...');

        try {
          // Используем Data URL как fallback
          const dataUrl = await uploadImageAsDataURL(file);
          console.log('✅ Изображение загружено как Data URL');
          return dataUrl;
        } catch (dataUrlError: any) {
          console.error('❌ Ошибка загрузки как Data URL:', dataUrlError);
          throw new Error('Не удалось загрузить изображение. Попробуйте другой файл');
        }
      }

      // Обработка других ошибок
      if (error.code === 401) {
        throw new Error('Требуется аутентификация. Войдите в систему');
      } else if (error.code === 400) {
        throw new Error('Неверный формат файла');
      } else if (error.code === 429) {
        throw new Error('Слишком много запросов. Попробуйте позже');
      } else if (error.message.includes('network')) {
        throw new Error('Проблема с сетью. Проверьте подключение к интернету');
      }

      throw new Error(`Ошибка загрузки изображения: ${error.message || 'Неизвестная ошибка'}`);
    }
  },

  async savePresentation(presentation: Presentation): Promise<{ documentId: string }> {
    try {
      // Валидация данных
      const validation = validatePresentation(presentation);
      if (!validation.isValid) {
        console.error('Validation errors:', validation.errors);
        throw new Error(`Invalid presentation data: ${validation.errors.join(', ')}`);
      }

      await this.ensureAuthenticatedSession();

      console.log('Подготовка данных для сохранения...');

      // Санитаризация данных
      const safePresentation = sanitizePresentation(presentation);

      const presentationData = {
        title: safePresentation.title || 'Новая презентация',
        slides: JSON.stringify(safePresentation.slides || []),
        history: JSON.stringify(safePresentation.history || { past: [], future: [] }),
        currentIndex: safePresentation.currentIndex || 0,
        selectedContent: JSON.stringify(safePresentation.selectedContent || { slideIds: [], elementIds: [] }),
      };

      // Валидация JSON данных
      try {
        JSON.parse(presentationData.slides);
        JSON.parse(presentationData.history);
        JSON.parse(presentationData.selectedContent);
      } catch (jsonError) {
        throw new Error('Invalid JSON data in presentation');
      }

      console.log('Данные прошли валидацию, сохранение в базу...');

      let documentId: string;

      // ВСЕГДА создаем новый документ вместо обновления
      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_ID,
        ID.unique(),
        presentationData
      );

      documentId = response.$id;
      console.log('✓ Презентация сохранена с ID:', documentId);

      return { documentId };

    } catch (error: any) {
      console.error('❌ Ошибка сохранения презентации:', error);

      if (error.code === 400 && error.message.includes('Unknown attribute')) {
        const missingAttribute = error.message.match(/Unknown attribute: "([^"]+)"/);
        if (missingAttribute) {
          throw new Error(`Атрибут "${missingAttribute[1]}" не найден в коллекции. Создайте его в Appwrite Console.`);
        } else {
          throw new Error('В коллекции отсутствуют необходимые атрибуты. Создайте их в Appwrite Console.');
        }
      } else if (error.code === 401) {
        throw new Error('Ошибка аутентификации. Проверьте настройки анонимного доступа.');
      } else if (error.code === 404) {
        throw new Error('Ресурс не найден. Проверьте ID базы данных и коллекции.');
      } else {
        throw new Error('Не удалось сохранить презентацию: ' + error.message);
      }
    }
  },

  async getPresentation(presentationId: string): Promise<Presentation> {
    try {
      await this.ensureAuthenticatedSession();

      const document = await databases.getDocument(DATABASE_ID, COLLECTION_ID, presentationId);

      return {
        id: document.$id,
        title: document.title,
        slides: document.slides ? JSON.parse(document.slides) : [],
        history: document.history ? JSON.parse(document.history) : { past: [], future: [] },
        currentIndex: document.currentIndex || 0,
        selectedContent: document.selectedContent ? JSON.parse(document.selectedContent) : { slideIds: [], elementIds: [] },
        date_created: new Date(document.$createdAt).getTime(),
        date_updated: new Date(document.$updatedAt).getTime(),
      };
    } catch (error: any) {
      console.error('Error getting presentation:', error);
      throw new Error('Не удалось загрузить презентацию');
    }
  },

  async listPresentations(): Promise<Presentation[]> {
    try {
      await this.ensureAuthenticatedSession();

      const response = await databases.listDocuments(DATABASE_ID, COLLECTION_ID);
      return response.documents.map(doc => ({
        id: doc.$id,
        title: doc.title,
        slides: doc.slides ? JSON.parse(doc.slides) : [],
        history: doc.history ? JSON.parse(doc.history) : { past: [], future: [] },
        currentIndex: doc.currentIndex || 0,
        selectedContent: doc.selectedContent ? JSON.parse(doc.selectedContent) : { slideIds: [], elementIds: [] },
        date_created: new Date(doc.$createdAt).getTime(),
        date_updated: new Date(doc.$updatedAt).getTime(),
      }));
    } catch (error: any) {
      console.error('Error listing presentations:', error);
      throw new Error('Не удалось загрузить список презентаций');
    }
  },

  async checkConnection(): Promise<{ success: boolean; error?: string; missingAttributes?: string[] }> {
    try {
      // Для проверки подключения не требуем аутентификации
      // Просто проверяем, можем ли мы получить доступ к базе данных
      const response = await databases.listDocuments(DATABASE_ID, COLLECTION_ID, [], 1);

      console.log('✓ Подключение к Appwrite успешно');
      return { success: true };
    } catch (error: any) {
      console.error('❌ Ошибка подключения к Appwrite:', error);

      if (error.code === 400 && error.message.includes('Unknown attribute')) {
        const missingAttr = error.message.match(/Unknown attribute: "([^"]+)"/);
        return {
          success: false,
          error: `Отсутствует атрибут: ${missingAttr ? missingAttr[1] : 'неизвестный'}`,
          missingAttributes: missingAttr ? [missingAttr[1]] : []
        };
      }

      return {
        success: false,
        error: error.message || 'Неизвестная ошибка подключения'
      };
    }
  },

  // ДОБАВЛЕНО: Проверка аутентификации
  async checkAuthentication(): Promise<{ isAuthenticated: boolean; user?: any }> {
    try {
      const user = await account.get();

      // Проверяем, что это реальный пользователь с email, а не анонимная сессия
      if (user.email && user.name) {
        return {
          isAuthenticated: true,
          user: {
            id: user.$id,
            email: user.email,
            name: user.name,
          }
        };
      } else {
        // Анонимная сессия - считаем неаутентифицированным
        return {
          isAuthenticated: false
        };
      }
    } catch (error) {
      // Нет активной сессии
      return {
        isAuthenticated: false
      };
    }
  },

  // ДОБАВЛЕНО: Отладочная функция для проверки Storage
  async debugStorage(): Promise<void> {
    try {
      console.log('=== Debug Storage Info ===');
      console.log('Bucket ID:', BUCKET_ID);

      // Попробуйте получить список файлов
      const files = await storage.listFiles(BUCKET_ID);
      console.log('Files in bucket:', files.files.length);

      // Проверьте права
      try {
        const user = await account.get();
        console.log('Current user:', user.$id, user.email);
      } catch (authError) {
        console.log('No authenticated user');
      }

      console.log('=== End Debug ===');
    } catch (error) {
      console.error('Debug error:', error);
    }
  }
};