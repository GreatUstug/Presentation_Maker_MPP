// services/appwriteService.ts
import { ID, storage, databases, account } from '../appwrite/config';
import type { Presentation } from '../types/presentation';

const DATABASE_ID = '692817b60037d4f46133';
const COLLECTION_ID = 'presentations';
const BUCKET_ID = 'images';

export const appwriteService = {
  async ensureAnonymousSession(): Promise<void> {
    try {
      await account.get();
      console.log('✓ Сессия активна');
    } catch (error) {
      console.log('Создание анонимной сессии...');
      await account.createAnonymousSession();
      console.log('✓ Анонимная сессия создана');
    }
  },

  async uploadImage(file: File): Promise<string> {
    try {
      await this.ensureAnonymousSession();

      console.log('Начало загрузки изображения...');
      const fileId = ID.unique();
      const response = await storage.createFile(BUCKET_ID, fileId, file);

      console.log('Изображение загружено, получение URL...');
      return storage.getFilePreview(BUCKET_ID, response.$id);
    } catch (error: any) {
      console.error('Error uploading image:', error);
      throw new Error('Не удалось загрузить изображение: ' + error.message);
    }
  },

  async savePresentation(presentation: Presentation): Promise<{ documentId: string }> {
    try {
      await this.ensureAnonymousSession();

      console.log('Подготовка данных для сохранения...');

      // Используем только необходимые поля
      const presentationData = {
        title: presentation.title || 'Новая презентация',
        slides: JSON.stringify(presentation.slides || []),
        history: JSON.stringify(presentation.history || { past: [], future: [] }),
        currentIndex: presentation.currentIndex || 0,
        selectedContent: JSON.stringify(presentation.selectedContent || { slideIds: [], elementIds: [] }),
      };

      console.log('Данные подготовлены, сохранение в базу...');

      let documentId: string;

      // ВСЕГДА создаем новый документ вместо обновления
      // Это убирает ошибку 404 и упрощает логику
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
      await this.ensureAnonymousSession();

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
      await this.ensureAnonymousSession();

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
      await this.ensureAnonymousSession();

      // Пробуем создать тестовый документ только с необходимыми полями
      const testData = {
        title: "Test Presentation",
        slides: "[]",
        history: "{}",
        currentIndex: 0,
        selectedContent: "{}",
      };

      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTION_ID,
        ID.unique(),
        testData
      );

      // Удаляем тестовый документ
      await databases.deleteDocument(DATABASE_ID, COLLECTION_ID, response.$id);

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
  }
};