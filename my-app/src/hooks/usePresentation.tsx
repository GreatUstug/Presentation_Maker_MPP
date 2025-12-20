import { useCallback, useRef, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { ToolAction } from '../components/ToolBar/ToolBar';
import { appwriteService } from '../services/appwriteService';
import type { Presentation } from '../types/presentation';
import type { Slide } from '../types/slides';

// Импорт действий из слайсов
import {
  updatePresentationId,
  updateTitle as updatePresentationTitle,
  setCurrentSlideId,
  resetPresentation as resetPresentationState,
  updatePresentationDate,
} from '../store/slices/presentationSlice';

import {
  addSlide as addSlideAction,
  deleteSlide as deleteSlideAction,
  updateSlideBackground as updateSlideBackgroundAction,
  reorderSlides,
  updateAllSlides,
  resetSlides,
  initializeSlideOrder,
} from '../store/slices/slidesSlice';

import {
  addTextElement as addTextElementAction,
  addImageElement as addImageElementAction,
  updateElementPosition as updateElementPositionAction,
  updateElementSize as updateElementSizeAction,
  deleteElement as deleteElementAction,
  initializeSlideElements,
  updateSlideElements,
  resetElements,
} from '../store/slices/elementsSlice';

import {
  addToHistory,
  undo as undoAction,
  redo as redoAction,
  clearHistory,
  setRecording,
} from '../store/slices/historySlice';

import {
  selectSlides,
  selectElements,
  clearSelection,
  setActiveSlide,
  clearElementSelection,
  clearSlideSelection,
  resetSelection,
} from '../store/slices/selectionSlice';

export function usePresentation() {
  const dispatch = useAppDispatch();

  // Селекторы для всех частей состояния
  const presentationState = useAppSelector((state) => state.presentation);
  const slidesState = useAppSelector((state) => state.slides);
  const elementsState = useAppSelector((state) => state.elements);
  const historyState = useAppSelector((state) => state.history);
  const selectionState = useAppSelector((state) => state.selection);

  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  const lastSavedRef = useRef<string>('');

  // Функция для добавления команды в историю
  const addCommandToHistory = useCallback((command: any) => {
    if (!command) return;

    // Добавляем текущий контекст выделения
    const enhancedCommand = {
      ...command,
      context: {
        selectedSlideIds: selectionState.selectedSlideIds,
        selectedElementIds: selectionState.selectedElementIds,
        activeSlideId: selectionState.activeSlideId,
      }
    };

    dispatch(addToHistory(enhancedCommand));
  }, [dispatch, selectionState]);

  // Функция для обновления заголовка с записью в историю
  const handleTitleChange = useCallback((newTitle: string) => {
    const oldTitle = presentationState.title;

    // Создаем команду для истории
    const command = {
      type: 'UPDATE_TITLE',
      payload: {
        oldTitle,
        newTitle,
      },
      timestamp: Date.now(),
    };

    // Добавляем в историю
    addCommandToHistory(command);

    // Применяем изменение
    dispatch(updatePresentationTitle(newTitle));
    dispatch(updatePresentationDate());
  }, [dispatch, presentationState.title, addCommandToHistory]);

  // Функция для добавления слайда с записью в историю
  const handleAddSlide = useCallback(() => {
    const currentIndex = slidesState.slideOrder.indexOf(presentationState.currentSlideId || '');
    const insertIndex = currentIndex !== -1 ? currentIndex + 1 : slidesState.slides.length;

    // Генерируем ID для нового слайда
    const newSlideId = `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Создаем команду для истории
    const command = {
      type: 'ADD_SLIDE',
      payload: {
        slideId: newSlideId,
        index: insertIndex,
      },
      timestamp: Date.now(),
    };

    // Добавляем в историю
    addCommandToHistory(command);

    // Применяем действие
    dispatch(addSlideAction({
      index: insertIndex,
      slide: {
        id: newSlideId,
        background: null,
        elements: [],
        date_created: Date.now(),
        date_updated: Date.now(),
      }
    }));

    // Устанавливаем новый слайд как текущий
    dispatch(setCurrentSlideId(newSlideId));
    dispatch(setActiveSlide(newSlideId));
    dispatch(clearElementSelection());

  }, [dispatch, slidesState, presentationState.currentSlideId, addCommandToHistory]);

  // Функция для удаления слайда с записью в историю
  const handleDeleteSlide = useCallback(() => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide || slidesState.slides.length <= 1) {
      alert('Нельзя удалить последний слайд');
      return;
    }

    const slideIndex = slidesState.slides.findIndex(s => s.id === currentSlide.id);

    // Создаем команду для истории
    const command = {
      type: 'DELETE_SLIDE',
      payload: {
        slide: { ...currentSlide },
        index: slideIndex,
      },
      timestamp: Date.now(),
    };

    // Добавляем в историю
    addCommandToHistory(command);

    // Удаляем слайд
    dispatch(deleteSlideAction(currentSlide.id));

    // Выбираем следующий или предыдущий слайд
    const currentOrderIndex = slidesState.slideOrder.indexOf(currentSlide.id);
    let nextSlideId: string | null = null;

    if (currentOrderIndex < slidesState.slideOrder.length - 1) {
      nextSlideId = slidesState.slideOrder[currentOrderIndex + 1];
    } else if (currentOrderIndex > 0) {
      nextSlideId = slidesState.slideOrder[currentOrderIndex - 1];
    }

    if (nextSlideId) {
      dispatch(setCurrentSlideId(nextSlideId));
      dispatch(setActiveSlide(nextSlideId));
    }
  }, [dispatch, slidesState, presentationState.currentSlideId, addCommandToHistory]);

  // Функция для добавления текстового элемента с записью в историю
  const handleAddTextElement = useCallback(() => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    const newElementId = `element_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Создаем команду для истории
    const command = {
      type: 'ADD_TEXT_ELEMENT',
      payload: {
        elementId: newElementId,
        slideId: currentSlide.id,
        x: 100,
        y: 100,
      },
      timestamp: Date.now(),
    };

    // Добавляем в историю
    addCommandToHistory(command);

    // Добавляем элемент
    dispatch(addTextElementAction({
      slideId: currentSlide.id,
      x: 100,
      y: 100,
      content: 'Новый текст'
    }));

  }, [dispatch, slidesState, presentationState.currentSlideId, addCommandToHistory]);

  // Функция для добавления изображения с записью в историю
  const handleAddImage = useCallback(async (file?: File) => {
    let selectedFile = file;

    if (!selectedFile) {
      selectedFile = await new Promise<File | null>((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.style.display = 'none';

        input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0] || null;
          resolve(file);
        };

        document.body.appendChild(input);
        input.click();

        setTimeout(() => {
          document.body.removeChild(input);
        }, 1000);
      });
    }

    if (!selectedFile) {
      console.log('Файл не выбран');
      return;
    }

    try {
      console.log('🖼️ Загрузка изображения...');

      // Используем appwriteService для загрузки
      const url = await appwriteService.uploadImage(selectedFile);
      console.log('✅ URL получен:', url.substring(0, 100) + '...');

      // Получаем текущий слайд
      const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
      if (!currentSlide) {
        console.error('Нет текущего слайда для добавления изображения');
        return;
      }

      const newElementId = `element_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Создаем команду для истории
      const command = {
        type: 'ADD_IMAGE_ELEMENT',
        payload: {
          elementId: newElementId,
          slideId: currentSlide.id,
          url,
          x: 200,
          y: 200,
          source: 'storage'
        },
        timestamp: Date.now(),
      };

      // Добавляем в историю
      addCommandToHistory(command);

      // Добавляем элемент изображения
      dispatch(addImageElementAction({
        slideId: currentSlide.id,
        url,
        x: 200,
        y: 200,
        source: 'storage' as any
      }));

      console.log('🎉 Элемент изображения добавлен в презентацию');
    } catch (error) {
      console.error('❌ Failed to upload image:', error);
      alert('Ошибка загрузки изображения: ' + (error as Error).message);
    }
  }, [dispatch, slidesState, presentationState.currentSlideId, addCommandToHistory]);

  // Функция для удаления элемента с записью в историю
  const handleDeleteElement = useCallback(() => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide || selectionState.selectedElementIds.length === 0) return;

    const elementsToDelete = elementsState.elementsBySlide[currentSlide.id]?.filter(el =>
      selectionState.selectedElementIds.includes(el.id)
    ) || [];

    if (elementsToDelete.length === 0) return;

    // Создаем команды для истории
    elementsToDelete.forEach(element => {
      const command = {
        type: 'DELETE_ELEMENT',
        payload: {
          element: { ...element },
          slideId: currentSlide.id,
          elementId: element.id,
        },
        timestamp: Date.now(),
      };

      addCommandToHistory(command);
    });

    // Удаляем элементы
    selectionState.selectedElementIds.forEach(elementId => {
      dispatch(deleteElementAction({
        slideId: currentSlide.id,
        elementId
      }));
    });

    // Очищаем выделение
    dispatch(clearElementSelection());

  }, [dispatch, slidesState, presentationState.currentSlideId, selectionState.selectedElementIds, elementsState.elementsBySlide, addCommandToHistory]);

  // Функция для обновления позиции элемента с записью в историю
  const handleElementMove = useCallback((elementId: string, newX: number, newY: number) => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    const element = elementsState.elementsBySlide[currentSlide.id]?.find(el => el.id === elementId);
    if (!element) return;

    // Создаем команду для истории
    const command = {
      type: 'UPDATE_ELEMENT_POSITION',
      payload: {
        slideId: currentSlide.id,
        elementId,
        previousX: element.x,
        previousY: element.y,
        newX,
        newY,
      },
      timestamp: Date.now(),
    };

    // Добавляем в историю
    addCommandToHistory(command);

    // Обновляем позицию
    dispatch(updateElementPositionAction({
      slideId: currentSlide.id,
      elementId,
      x: newX,
      y: newY
    }));

  }, [dispatch, slidesState, presentationState.currentSlideId, elementsState.elementsBySlide, addCommandToHistory]);

  // Функция для обновления размера элемента с записью в историю
  const handleElementResize = useCallback((elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    const element = elementsState.elementsBySlide[currentSlide.id]?.find(el => el.id === elementId);
    if (!element) return;

    // Создаем команду для истории
    const command = {
      type: 'UPDATE_ELEMENT_SIZE',
      payload: {
        slideId: currentSlide.id,
        elementId,
        previousX: element.x,
        previousY: element.y,
        previousWidth: element.width,
        previousHeight: element.height,
        newX,
        newY,
        newWidth,
        newHeight,
      },
      timestamp: Date.now(),
    };

    // Добавляем в историю
    addCommandToHistory(command);

    // Обновляем размер
    dispatch(updateElementSizeAction({
      slideId: currentSlide.id,
      elementId,
      x: newX,
      y: newY,
      width: newWidth,
      height: newHeight
    }));

  }, [dispatch, slidesState, presentationState.currentSlideId, elementsState.elementsBySlide, addCommandToHistory]);

  // Функция для изменения фона с записью в историю
  const handleApplyBackground = useCallback(async (background: any) => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    let finalBackground = background;

    // Если фон - изображение, и это новый файл, загружаем его
    if (background?.type === 'image' && background.url?.startsWith('blob:')) {
      try {
        // Конвертируем blob URL в File
        const response = await fetch(background.url);
        const blob = await response.blob();
        const file = new File([blob], 'background.jpg', { type: 'image/jpeg' });

        // Загружаем в Appwrite
        const uploadedUrl = await appwriteService.uploadImage(file);

        finalBackground = {
          ...background,
          url: uploadedUrl,
          source: 'storage'
        };
      } catch (error) {
        console.error('Ошибка загрузки фонового изображения:', error);
        return;
      }
    }

    // Создаем команду для истории
    const command = {
      type: 'UPDATE_SLIDE_BACKGROUND',
      payload: {
        slideId: currentSlide.id,
        oldBackground: currentSlide.background,
        newBackground: finalBackground,
      },
      timestamp: Date.now(),
    };

    // Добавляем в историю
    addCommandToHistory(command);

    // Применяем фон
    dispatch(updateSlideBackgroundAction({
      slideId: currentSlide.id,
      background: finalBackground
    }));

  }, [dispatch, slidesState, presentationState.currentSlideId, addCommandToHistory]);

  // Обработка перемещения слайдов с записью в историю
  const handleSlideOrderChange = useCallback((newSlides: Slide[]) => {
    const oldOrder = [...slidesState.slideOrder];
    const newOrder = newSlides.map(slide => slide.id);

    // Создаем команду для истории
    const command = {
      type: 'REORDER_SLIDES',
      payload: {
        previousOrder: oldOrder,
        newOrder: newOrder,
      },
      timestamp: Date.now(),
    };

    // Добавляем в историю
    addCommandToHistory(command);

    // Применяем изменения
    dispatch(updateAllSlides(newSlides));
    dispatch(reorderSlides(newOrder));

  }, [dispatch, slidesState.slideOrder, addCommandToHistory]);

  // Сохранение презентации
  const savePresentation = useCallback(async () => {
    const presentation: Presentation = {
      id: presentationState.id,
      title: presentationState.title,
      slides: slidesState.slides.map(slide => ({
        ...slide,
        elements: elementsState.elementsBySlide[slide.id] || []
      })),
      history: historyState,
      currentIndex: slidesState.slideOrder.indexOf(presentationState.currentSlideId || ''),
      selectedContent: {
        slideIds: selectionState.selectedSlideIds,
        elementIds: selectionState.selectedElementIds,
        activeSlideId: selectionState.activeSlideId
      },
      date_created: presentationState.date_created,
      date_updated: Date.now(),
    };

    const currentState = JSON.stringify(presentation);
    if (currentState === lastSavedRef.current) {
      console.log('Презентация не изменилась, пропускаем сохранение');
      return;
    }

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    try {
      console.log('Сохранение презентации...');

      const authCheck = await appwriteService.checkAuthentication();
      if (!authCheck.isAuthenticated) {
        console.log('Пользователь не аутентифицирован, пропускаем сохранение');
        return;
      }

      const { documentId } = await appwriteService.savePresentation(presentation);

      if (documentId && documentId !== presentationState.id) {
        dispatch(updatePresentationId(documentId));
      }

      lastSavedRef.current = JSON.stringify({
        ...presentation,
        id: documentId
      });

      console.log('Презентация успешно сохранена');
    } catch (error) {
      console.error('Ошибка сохранения презентации:', error);
      if (lastSavedRef.current === '') {
        alert('Ошибка сохранения: ' + (error as Error).message);
      }
    }
  }, [presentationState, slidesState, elementsState, historyState, selectionState, dispatch]);

  // Автоматическое сохранение
  const scheduleSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      savePresentation();
    }, 3000);
  }, [savePresentation]);

  // Получение текущего слайда
  const getCurrentSlide = useCallback((): Slide | null => {
    if (!presentationState.currentSlideId) {
      const firstSlideId = slidesState.slideOrder[0];
      if (firstSlideId) {
        return slidesState.slides.find(s => s.id === firstSlideId) || null;
      }
      return null;
    }
    return slidesState.slides.find(s => s.id === presentationState.currentSlideId) || null;
  }, [presentationState.currentSlideId, slidesState.slides, slidesState.slideOrder]);

  // Получение полного состояния презентации
  const getFullPresentationState = useCallback((): Presentation => {
    const currentSlide = getCurrentSlide();
    const currentIndex = slidesState.slideOrder.indexOf(presentationState.currentSlideId || '');

    const slidesWithElements: Slide[] = slidesState.slides.map(slide => ({
      ...slide,
      elements: elementsState.elementsBySlide[slide.id] || []
    }));

    return {
      id: presentationState.id,
      title: presentationState.title,
      slides: slidesWithElements,
      history: historyState,
      currentIndex: currentIndex,
      selectedContent: {
        slideIds: selectionState.selectedSlideIds,
        elementIds: selectionState.selectedElementIds,
        activeSlideId: selectionState.activeSlideId
      },
      date_created: presentationState.date_created,
      date_updated: presentationState.date_updated,
    };
  }, [
    presentationState,
    slidesState.slides,
    elementsState.elementsBySlide,
    historyState,
    selectionState,
    getCurrentSlide,
  ]);

  // Функции undo/redo
  const handleUndo = useCallback(() => {
    if (historyState.past.length === 0) return;

    // Отключаем запись истории на время отката
    dispatch(setRecording(false));

    // Получаем последнюю команду
    const lastCommand = historyState.past[historyState.past.length - 1];

    try {
      // Применяем откат в зависимости от типа команды
      switch (lastCommand.type) {
        case 'UPDATE_TITLE':
          dispatch(updatePresentationTitle(lastCommand.payload.oldTitle));
          break;

        case 'ADD_SLIDE':
          dispatch(deleteSlideAction(lastCommand.payload.slideId));
          break;

        case 'DELETE_SLIDE': {
          const { slide, index } = lastCommand.payload;
          const currentSlides = [...slidesState.slides];
          currentSlides.splice(index, 0, slide);
          dispatch(updateAllSlides(currentSlides));

          const newOrder = [...slidesState.slideOrder];
          newOrder.splice(index, 0, slide.id);
          dispatch(reorderSlides(newOrder));
          break;
        }

        case 'ADD_TEXT_ELEMENT':
        case 'ADD_IMAGE_ELEMENT':
          if (lastCommand.context?.activeSlideId) {
            dispatch(deleteElementAction({
              slideId: lastCommand.context.activeSlideId,
              elementId: lastCommand.payload.elementId
            }));
          }
          break;

        case 'DELETE_ELEMENT': {
          if (lastCommand.context?.activeSlideId && lastCommand.payload.element) {
            const currentElements = [...(elementsState.elementsBySlide[lastCommand.context.activeSlideId] || [])];
            currentElements.push(lastCommand.payload.element);
            dispatch(updateSlideElements({
              slideId: lastCommand.context.activeSlideId,
              elements: currentElements
            }));
          }
          break;
        }

        case 'UPDATE_ELEMENT_POSITION': {
          const { slideId, elementId, previousX, previousY } = lastCommand.payload;
          dispatch(updateElementPositionAction({
            slideId,
            elementId,
            x: previousX,
            y: previousY
          }));
          break;
        }

        case 'UPDATE_ELEMENT_SIZE': {
          const { slideId, elementId, previousX, previousY, previousWidth, previousHeight } = lastCommand.payload;
          dispatch(updateElementSizeAction({
            slideId,
            elementId,
            x: previousX,
            y: previousY,
            width: previousWidth,
            height: previousHeight
          }));
          break;
        }

        case 'UPDATE_SLIDE_BACKGROUND': {
          const { slideId, oldBackground } = lastCommand.payload;
          dispatch(updateSlideBackgroundAction({
            slideId,
            background: oldBackground
          }));
          break;
        }

        case 'REORDER_SLIDES': {
          dispatch(reorderSlides(lastCommand.payload.previousOrder));
          break;
        }

        default:
          console.warn('Unknown command type for undo:', lastCommand.type);
      }

      // Восстанавливаем контекст выделения
      if (lastCommand.context) {
        dispatch(selectSlides({
          slideIds: lastCommand.context.selectedSlideIds || [],
          clearOthers: true
        }));

        dispatch(selectElements({
          elementIds: lastCommand.context.selectedElementIds || [],
          clearOthers: true
        }));

        if (lastCommand.context.activeSlideId) {
          dispatch(setActiveSlide(lastCommand.context.activeSlideId));
          dispatch(setCurrentSlideId(lastCommand.context.activeSlideId));
        }
      }

      // Выполняем undo action
      dispatch(undoAction({
        getCurrentState: () => ({}),
        applyPreviousState: () => {}
      }));

    } finally {
      // Включаем запись истории обратно
      dispatch(setRecording(true));
    }
  }, [dispatch, historyState.past, slidesState.slides, slidesState.slideOrder, elementsState.elementsBySlide]);

  const handleRedo = useCallback(() => {
    if (historyState.future.length === 0) return;

    dispatch(setRecording(false));

    const nextCommand = historyState.future[historyState.future.length - 1];

    try {
      // Применяем команду повторно
      switch (nextCommand.type) {
        case 'UPDATE_TITLE':
          dispatch(updatePresentationTitle(nextCommand.payload.newTitle));
          break;

        case 'ADD_SLIDE': {
          const { slideId, index } = nextCommand.payload;
          const newSlide: Slide = {
            id: slideId,
            background: null,
            elements: [],
            date_created: Date.now(),
            date_updated: Date.now(),
          };

          const currentSlides = [...slidesState.slides];
          currentSlides.splice(index, 0, newSlide);
          dispatch(updateAllSlides(currentSlides));

          const newOrder = [...slidesState.slideOrder];
          newOrder.splice(index, 0, slideId);
          dispatch(reorderSlides(newOrder));
          break;
        }

        case 'DELETE_SLIDE': {
          const slideIndex = slidesState.slides.findIndex(s => s.id === nextCommand.payload.slideId);
          if (slideIndex !== -1) {
            dispatch(deleteSlideAction(nextCommand.payload.slideId));
          }
          break;
        }

        case 'ADD_TEXT_ELEMENT':
        case 'ADD_IMAGE_ELEMENT':
          if (nextCommand.context?.activeSlideId && nextCommand.payload.element) {
            const currentElements = [...(elementsState.elementsBySlide[nextCommand.context.activeSlideId] || [])];
            currentElements.push(nextCommand.payload.element);
            dispatch(updateSlideElements({
              slideId: nextCommand.context.activeSlideId,
              elements: currentElements
            }));
          }
          break;

        case 'DELETE_ELEMENT':
          if (nextCommand.context?.activeSlideId) {
            dispatch(deleteElementAction({
              slideId: nextCommand.context.activeSlideId,
              elementId: nextCommand.payload.elementId
            }));
          }
          break;

        case 'UPDATE_ELEMENT_POSITION': {
          const { slideId, elementId, newX, newY } = nextCommand.payload;
          dispatch(updateElementPositionAction({
            slideId,
            elementId,
            x: newX,
            y: newY
          }));
          break;
        }

        case 'UPDATE_ELEMENT_SIZE': {
          const { slideId, elementId, newX, newY, newWidth, newHeight } = nextCommand.payload;
          dispatch(updateElementSizeAction({
            slideId,
            elementId,
            x: newX,
            y: newY,
            width: newWidth,
            height: newHeight
          }));
          break;
        }

        case 'UPDATE_SLIDE_BACKGROUND': {
          const { slideId, newBackground } = nextCommand.payload;
          dispatch(updateSlideBackgroundAction({
            slideId,
            background: newBackground
          }));
          break;
        }

        case 'REORDER_SLIDES': {
          dispatch(reorderSlides(nextCommand.payload.newOrder));
          break;
        }

        default:
          console.warn('Unknown command type for redo:', nextCommand.type);
      }

      // Восстанавливаем контекст выделения
      if (nextCommand.context) {
        dispatch(selectSlides({
          slideIds: nextCommand.context.selectedSlideIds || [],
          clearOthers: true
        }));

        dispatch(selectElements({
          elementIds: nextCommand.context.selectedElementIds || [],
          clearOthers: true
        }));

        if (nextCommand.context.activeSlideId) {
          dispatch(setActiveSlide(nextCommand.context.activeSlideId));
          dispatch(setCurrentSlideId(nextCommand.context.activeSlideId));
        }
      }

      // Выполняем redo action
      dispatch(redoAction({
        getPreviousState: () => ({}),
        applyNextState: () => {}
      }));

    } finally {
      dispatch(setRecording(true));
    }
  }, [dispatch, historyState.future, slidesState.slides, slidesState.slideOrder, elementsState.elementsBySlide]);

  // Обработчик клавиатурных событий для undo/redo
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Проверяем, что пользователь не вводит текст в поле ввода
    const isInputFocused =
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      (event.target instanceof HTMLElement && event.target.isContentEditable);

    if (isInputFocused) {
      return;
    }

    // Ctrl+Z для undo
    if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
      event.preventDefault();
      if (historyState.past.length > 0) {
        console.log('Undo via Ctrl+Z');
        handleUndo();
      }
    }

    // Ctrl+Y или Ctrl+Shift+Z для redo
    if (
      (event.ctrlKey || event.metaKey) &&
      (event.key === 'y' || (event.key === 'z' && event.shiftKey))
    ) {
      event.preventDefault();
      if (historyState.future.length > 0) {
        console.log('Redo via Ctrl+Y/Ctrl+Shift+Z');
        handleRedo();
      }
    }
  }, [handleUndo, handleRedo, historyState.past.length, historyState.future.length]);

  // Инициализация при первом рендере
  useEffect(() => {
    if (slidesState.slideOrder.length === 0 && slidesState.slides.length > 0) {
      dispatch(initializeSlideOrder());
    }

    if (!presentationState.currentSlideId && slidesState.slideOrder.length > 0) {
      dispatch(setCurrentSlideId(slidesState.slideOrder[0]));
      dispatch(setActiveSlide(slidesState.slideOrder[0]));
    }

    slidesState.slides.forEach(slide => {
      dispatch(initializeSlideElements(slide.id));
    });

    // Добавляем обработчик клавиатурных событий
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      // Удаляем обработчик при размонтировании
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dispatch, slidesState.slides, slidesState.slideOrder, presentationState.currentSlideId, handleKeyDown]);

  // Обработка действий из ToolBar
  const handleAction = useCallback((action: ToolAction) => {
    console.log('Toolbar action:', action);

    const currentSlide = getCurrentSlide();
    if (!currentSlide) return;

    switch (action) {
      case 'add':
        handleAddSlide();
        break;

      case 'delete':
        handleDeleteSlide();
        break;

      case 'addText':
        handleAddTextElement();
        break;

      case 'addImage':
        handleAddImage();
        break;

      case 'deleteElement':
        handleDeleteElement();
        break;

      case 'safe':
        savePresentation();
        break;

      case 'undo':
        handleUndo();
        break;

      case 'redo':
        handleRedo();
        break;

      case 'editBackground':
        // Этот action обрабатывается в App.tsx через backgroundModal
        break;

      default:
        console.warn('Неизвестное действие:', action);
    }
  }, [
    handleAddSlide,
    handleDeleteSlide,
    handleAddTextElement,
    handleAddImage,
    handleDeleteElement,
    savePresentation,
    handleUndo,
    handleRedo,
    getCurrentSlide
  ]);

  // Обработка выбора элемента
  const handleElementSelect = useCallback((elementId: string, isMultiSelect: boolean = false) => {
    if (!elementId) {
      dispatch(clearElementSelection());
      return;
    }

    const currentElementIds = selectionState.selectedElementIds;

    if (isMultiSelect) {
      if (currentElementIds.includes(elementId)) {
        dispatch(selectElements({
          elementIds: currentElementIds.filter(id => id !== elementId),
          clearOthers: false
        }));
      } else {
        dispatch(selectElements({
          elementIds: [...currentElementIds, elementId],
          clearOthers: false
        }));
      }
    } else {
      dispatch(selectElements({
        elementIds: [elementId],
        clearOthers: true
      }));
    }
  }, [dispatch, selectionState.selectedElementIds]);

  // Обработка выбора слайда
  const handleSelectSlide = useCallback((index: number, isMultiSelect: boolean = false) => {
    const slideId = slidesState.slideOrder[index];
    if (!slideId) return;

    if (isMultiSelect) {
      const isSelected = selectionState.selectedSlideIds.includes(slideId);
      if (isSelected) {
        dispatch(selectSlides({
          slideIds: selectionState.selectedSlideIds.filter(id => id !== slideId),
          clearOthers: false
        }));
      } else {
        dispatch(selectSlides({
          slideIds: [...selectionState.selectedSlideIds, slideId],
          clearOthers: false
        }));
      }
    } else {
      dispatch(selectSlides({
        slideIds: [slideId],
        clearOthers: true
      }));
      dispatch(setCurrentSlideId(slideId));
      dispatch(setActiveSlide(slideId));
      dispatch(clearElementSelection());
    }
  }, [dispatch, slidesState.slideOrder, selectionState.selectedSlideIds]);

  // Очистка всех выделений
  const clearAllSelections = useCallback(() => {
    dispatch(clearSelection());
  }, [dispatch]);

  // Сброс состояния презентации
  const resetPresentationState = useCallback(() => {
    dispatch(resetPresentationState());
    dispatch(resetSlides());
    dispatch(resetElements());
    dispatch(clearHistory());
    dispatch(resetSelection());

    // Инициализируем новую презентацию
    dispatch(initializeSlideOrder());
    const firstSlideId = slidesState.slideOrder[0];
    if (firstSlideId) {
      dispatch(setCurrentSlideId(firstSlideId));
      dispatch(setActiveSlide(firstSlideId));
    }
  }, [dispatch]);

  // Очистка таймеров при размонтировании
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    // Полное состояние для совместимости со старым кодом
    presentation: getFullPresentationState(),

    // Функции для управления презентацией
    handleTitleChange,
    handleAction,
    handleSlideOrderChange,
    handleElementMove,
    handleElementResize,
    handleApplyBackground,
    handleElementSelect,
    handleSelectSlide,
    clearAllSelections,
    scheduleSave,
    savePresentation,
    resetPresentationState,
    handleUndo,
    handleRedo,
    handleAddImage,

    // Дополнительные геттеры
    getCurrentSlide,
    getFullPresentationState,
  };
}