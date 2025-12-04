// hooks/usePresentation.tsx
import { useCallback, useRef, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { ToolAction } from '../components/ToolBar/ToolBar';
import { appwriteService } from '../services/appwriteService';
import type { Presentation } from '../types/presentation';
import type { Slide } from '../types/slides';

// Импорт действий из новых слайсов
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
  toggleSlideSelection,
  toggleElementSelection,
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

  // Инициализация при первом рендере
  useEffect(() => {
    // Инициализируем порядок слайдов если он пустой
    if (slidesState.slideOrder.length === 0 && slidesState.slides.length > 0) {
      dispatch(initializeSlideOrder());
    }

    // Устанавливаем текущий слайд если не установлен
    if (!presentationState.currentSlideId && slidesState.slideOrder.length > 0) {
      dispatch(setCurrentSlideId(slidesState.slideOrder[0]));
      dispatch(setActiveSlide(slidesState.slideOrder[0]));
    }

    // Инициализируем элементы для каждого слайда
    slidesState.slides.forEach(slide => {
      dispatch(initializeSlideElements(slide.id));
    });
  }, [dispatch, slidesState.slides, slidesState.slideOrder, presentationState.currentSlideId]);

  // Получение текущего слайда
  const getCurrentSlide = useCallback((): Slide | null => {
    if (!presentationState.currentSlideId) {
      // Если нет текущего слайда, берем первый из порядка
      const firstSlideId = slidesState.slideOrder[0];
      if (firstSlideId) {
        return slidesState.slides.find(s => s.id === firstSlideId) || null;
      }
      return null;
    }
    return slidesState.slides.find(s => s.id === presentationState.currentSlideId) || null;
  }, [presentationState.currentSlideId, slidesState.slides, slidesState.slideOrder]);

  // Получение индекса текущего слайда
  const getCurrentSlideIndex = useCallback((): number => {
    if (!presentationState.currentSlideId) {
      return slidesState.slideOrder.length > 0 ? 0 : -1;
    }
    return slidesState.slideOrder.indexOf(presentationState.currentSlideId);
  }, [presentationState.currentSlideId, slidesState.slideOrder]);

  // Получение элементов текущего слайда
  const getCurrentSlideElements = useCallback(() => {
    const currentSlide = getCurrentSlide();
    if (!currentSlide) return [];
    return elementsState.elementsBySlide[currentSlide.id] || [];
  }, [getCurrentSlide, elementsState.elementsBySlide]);

  // Получение полного состояния презентации (для совместимости со старым кодом)
  const getFullPresentationState = useCallback((): Presentation => {
    const currentSlide = getCurrentSlide();
    const currentIndex = getCurrentSlideIndex();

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
    getCurrentSlideIndex
  ]);

  // Функции управления презентацией
  const handleTitleChange = useCallback((newTitle: string) => {
    dispatch(updatePresentationTitle(newTitle));
    dispatch(updatePresentationDate());
  }, [dispatch]);

  const handleUndo = useCallback(() => {
    if (historyState.past.length === 0) return;

    // Получаем последнюю команду из истории
    const lastCommand = historyState.past[historyState.past.length - 1];

    // Отключаем запись истории на время отката
    dispatch(setRecording(false));

    try {
      // Применяем откат в зависимости от типа команды
      switch (lastCommand.type) {
        case 'UPDATE_TITLE':
          dispatch(updatePresentationTitle(lastCommand.payload.previousTitle));
          break;

        case 'ADD_SLIDE':
          dispatch(deleteSlideAction(lastCommand.payload.slideId));
          break;

        case 'DELETE_SLIDE': {
          const { slide, index } = lastCommand.payload;
          // Создаем новый массив слайдов
          const currentSlides = [...slidesState.slides];
          currentSlides.splice(index, 0, slide);
          dispatch(updateAllSlides(currentSlides));

          // Обновляем порядок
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
          return;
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

      // Перемещаем команду из прошлого в будущее
      dispatch(undoAction({
        getCurrentState: () => getFullPresentationState(),
        applyPreviousState: () => {} // Уже применили выше
      }));

    } finally {
      // Включаем запись истории обратно
      dispatch(setRecording(true));
    }
  }, [dispatch, historyState.past, slidesState.slides, slidesState.slideOrder, elementsState.elementsBySlide, getFullPresentationState]);

  const handleRedo = useCallback(() => {
    if (historyState.future.length === 0) return;

    const nextCommand = historyState.future[historyState.future.length - 1];
    dispatch(setRecording(false));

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

          // Добавляем слайд
          const currentSlides = [...slidesState.slides];
          currentSlides.splice(index, 0, newSlide);
          dispatch(updateAllSlides(currentSlides));

          // Обновляем порядок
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
          return;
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

      // Перемещаем команду из будущего в прошлое
      dispatch(redoAction({
        getPreviousState: () => getFullPresentationState(),
        applyNextState: () => {} // Уже применили выше
      }));

    } finally {
      dispatch(setRecording(true));
    }
  }, [dispatch, historyState.future, slidesState.slides, slidesState.slideOrder, elementsState.elementsBySlide, getFullPresentationState]);

  // Обработка добавления изображения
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
      console.log('Загрузка изображения в Storage...', {
        name: selectedFile.name,
        type: selectedFile.type,
        size: selectedFile.size
      });

      const url = await appwriteService.uploadImage(selectedFile);
      console.log('Изображение загружено, URL:', url);

      // Тестируем URL
      await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          console.log('Изображение успешно загружено в DOM');
          resolve(undefined);
        };
        img.onerror = () => {
          console.error('Ошибка загрузки изображения в DOM');
          reject(new Error('Изображение недоступно по указанному URL'));
        };
        img.src = url;
      });

      // Добавляем элемент изображения
      const currentSlide = getCurrentSlide();
      if (!currentSlide) {
        console.error('Нет текущего слайда для добавления изображения');
        return;
      }

      dispatch(addImageElementAction({
        slideId: currentSlide.id,
        url,
        x: 200,
        y: 200,
        source: 'storage'
      }));

      console.log('Элемент изображения добавлен в презентацию');
    } catch (error) {
      console.error('Failed to upload image:', error);
      alert('Ошибка загрузки изображения: ' + (error as Error).message);
    }
  }, [dispatch, getCurrentSlide]);

  // Сохранение презентации
  const savePresentation = useCallback(async () => {
    const currentState = JSON.stringify(getFullPresentationState());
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

      const { documentId } = await appwriteService.savePresentation(getFullPresentationState());

      if (documentId && documentId !== presentationState.id) {
        dispatch(updatePresentationId(documentId));
      }

      lastSavedRef.current = JSON.stringify({
        ...getFullPresentationState(),
        id: documentId
      });

      console.log('Презентация успешно сохранена');
    } catch (error) {
      console.error('Ошибка сохранения презентации:', error);
      if (lastSavedRef.current === '') {
        alert('Ошибка сохранения: ' + (error as Error).message);
      }
    }
  }, [getFullPresentationState, presentationState.id, dispatch]);

  // Обработка действий из ToolBar
  const handleAction = useCallback((action: ToolAction) => {
    console.log('Toolbar action:', action);

    const currentSlide = getCurrentSlide();
    if (!currentSlide) return;

    switch (action) {
      case 'add':
        const insertIndex = getCurrentSlideIndex() + 1;
        dispatch(addSlideAction({ index: insertIndex }));

        // Устанавливаем новый слайд как текущий
        const newSlideId = slidesState.slides[slidesState.slides.length - 1]?.id;
        if (newSlideId) {
          dispatch(setCurrentSlideId(newSlideId));
          dispatch(setActiveSlide(newSlideId));
        }
        break;

      case 'delete':
        if (slidesState.slides.length <= 1) {
          alert('Нельзя удалить последний слайд');
          return;
        }

        dispatch(deleteSlideAction(currentSlide.id));

        // Выбираем следующий или предыдущий слайд
        const currentIndex = getCurrentSlideIndex();
        let nextSlideId: string | null = null;

        if (currentIndex < slidesState.slideOrder.length - 1) {
          nextSlideId = slidesState.slideOrder[currentIndex + 1];
        } else if (currentIndex > 0) {
          nextSlideId = slidesState.slideOrder[currentIndex - 1];
        }

        if (nextSlideId) {
          dispatch(setCurrentSlideId(nextSlideId));
          dispatch(setActiveSlide(nextSlideId));
        }
        break;

      case 'addText':
        dispatch(addTextElementAction({
          slideId: currentSlide.id,
          x: 100,
          y: 100
        }));
        break;

      case 'addImage':
        handleAddImage();
        break;

      case 'deleteElement':
        selectionState.selectedElementIds.forEach(elementId => {
          dispatch(deleteElementAction({
            slideId: currentSlide.id,
            elementId
          }));
        });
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

      default:
        console.warn('Неизвестное действие:', action);
    }
  }, [
    dispatch,
    getCurrentSlide,
    getCurrentSlideIndex,
    slidesState.slides,
    slidesState.slideOrder,
    selectionState.selectedElementIds,
    handleAddImage,
    savePresentation,
    handleUndo,
    handleRedo
  ]);

  // Обработка изменения порядка слайдов
  const handleSlideOrderChange = useCallback((newSlides: Slide[]) => {
    dispatch(updateAllSlides(newSlides));

    // Обновляем порядок
    const newOrder = newSlides.map(slide => slide.id);
    dispatch(reorderSlides(newOrder));
  }, [dispatch]);

  // Обработка перемещения элемента
  const handleElementMove = useCallback((elementId: string, newX: number, newY: number) => {
    const currentSlide = getCurrentSlide();
    if (!currentSlide) return;

    dispatch(updateElementPositionAction({
      slideId: currentSlide.id,
      elementId,
      x: newX,
      y: newY
    }));
  }, [dispatch, getCurrentSlide]);

  // Обработка изменения размера элемента
  const handleElementResize = useCallback((elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => {
    const currentSlide = getCurrentSlide();
    if (!currentSlide) return;

    dispatch(updateElementSizeAction({
      slideId: currentSlide.id,
      elementId,
      x: newX,
      y: newY,
      width: newWidth,
      height: newHeight
    }));
  }, [dispatch, getCurrentSlide]);

  // Обработка изменения фона слайда
  const handleApplyBackground = useCallback((background: any) => {
    const currentSlide = getCurrentSlide();
    if (!currentSlide) return;

    dispatch(updateSlideBackgroundAction({
      slideId: currentSlide.id,
      background
    }));
  }, [dispatch, getCurrentSlide]);

  // Обработка выбора элемента
  // Внутри usePresentation.tsx исправляем handleElementSelect:

  const handleElementSelect = useCallback((elementId: string, isMultiSelect: boolean = false) => {
    console.log('handleElementSelect called:', { elementId, isMultiSelect });

    if (!elementId) {
      // Клик на пустое место - очищаем выделение
      dispatch(clearElementSelection());
      return;
    }

    const currentElementIds = selectionState.selectedElementIds;

    if (isMultiSelect) {
      // Мультивыделение: добавляем или убираем элемент из выделения
      if (currentElementIds.includes(elementId)) {
        // Если элемент уже выделен - убираем его
        dispatch(selectElements({
          elementIds: currentElementIds.filter(id => id !== elementId),
          clearOthers: false
        }));
      } else {
        // Если элемент не выделен - добавляем его
        dispatch(selectElements({
          elementIds: [...currentElementIds, elementId],
          clearOthers: false
        }));
      }
    } else {
      // Одиночное выделение: выделяем только этот элемент
      if (currentElementIds.length === 1 && currentElementIds[0] === elementId) {
        // Элемент уже один выделен и это тот же элемент - ничего не делаем
        return;
      }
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
      dispatch(toggleSlideSelection(slideId));
    } else {
      dispatch(selectSlides({
        slideIds: [slideId],
        clearOthers: true
      }));
      dispatch(setCurrentSlideId(slideId));
      dispatch(setActiveSlide(slideId));
      dispatch(clearElementSelection());
    }
  }, [dispatch, slidesState.slideOrder]);

  // Очистка всех выделений
  const clearAllSelections = useCallback(() => {
    dispatch(clearSelection());
  }, [dispatch]);

  // Автоматическое сохранение
  const scheduleSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      savePresentation();
    }, 3000);
  }, [savePresentation]);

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
  }, [dispatch, slidesState.slideOrder]);

  // Добавляем обработчики клавиш для undo/redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Z') {
        e.preventDefault();
        handleRedo();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleUndo, handleRedo]);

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
    setPresentation: () => {}, // Заглушка для совместимости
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

    // Дополнительные геттеры
    getCurrentSlide,
    getCurrentSlideIndex,
    getCurrentSlideElements,
  };
}