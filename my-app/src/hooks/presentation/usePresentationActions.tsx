// hooks/usePresentationActions.tsx
import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks.ts";
import { appwriteService } from "../../services/appwriteService.ts";
import { PresentationService } from "../../services/presentationService.ts";
import type { Background } from "../../types/slideContent.ts";
import type { ToolAction } from "../../components/ToolBar/ToolBar.tsx";
import { createRichTextContent, serializeRichText } from "../../utils/htmlContentUtils.ts";

import { setCurrentSlideId, updateTitle as updatePresentationTitle } from "../../store/slices/presentationSlice.ts";

import {
  addSlide as addSlideAction,
  deleteSlide as deleteSlideAction,
  updateSlideBackground as updateSlideBackgroundAction
} from "../../store/slices/slidesSlice.ts";

import {
  addImageElement as addImageElementAction,
  addTextElement as addTextElementAction,
  deleteElement as deleteElementAction,
  updateElementPosition as updateElementPositionAction,
  updateElementSize as updateElementSizeAction,
  updateTextElement as updateTextElementAction
} from "../../store/slices/elementsSlice.ts";

import { clearElementSelection, selectElements, setActiveSlide } from "../../store/slices/selectionSlice.ts";

import { addToHistory } from "../../store/slices/historySlice.ts";

export function usePresentationActions() {
  const dispatch = useAppDispatch();

  // Селекторы состояния
  const presentationState = useAppSelector((state) => state.presentation);
  const slidesState = useAppSelector((state) => state.slides);
  const elementsState = useAppSelector((state) => state.elements);
  const selectionState = useAppSelector((state) => state.selection);

  // Функция для добавления команды в историю
  const addCommandToHistory = useCallback((command: any) => {
    if (!command) return;

    const enhancedCommand = {
      ...command,
      context: {
        selectedSlideIds: selectionState.selectedSlideIds,
        selectedElementIds: selectionState.selectedElementIds,
        activeSlideId: selectionState.activeSlideId
      }
    };

    dispatch(addToHistory(enhancedCommand));
  }, [dispatch, selectionState]);

  // Изменение заголовка
  const handleTitleChange = useCallback((newTitle: string) => {
    const oldTitle = presentationState.title;

    // Если заголовок пустой, устанавливаем значение по умолчанию
    if (!newTitle.trim()) {
      newTitle = "Новая презентация";
    }

    const command = PresentationService.createHistoryCommand(
      "UPDATE_TITLE",
      { oldTitle, newTitle },
      selectionState
    );

    addCommandToHistory(command);
    dispatch(updatePresentationTitle(newTitle));
  }, [dispatch, presentationState.title, selectionState, addCommandToHistory]);

  // Добавление слайда
  const handleAddSlide = useCallback(() => {
    const currentIndex = slidesState.slideOrder.indexOf(presentationState.currentSlideId || "");
    const insertIndex = currentIndex !== -1 ? currentIndex + 1 : slidesState.slides.length;

    const newSlideId = PresentationService.generateSlideId();

    const command = PresentationService.createHistoryCommand(
      "ADD_SLIDE",
      { slideId: newSlideId, index: insertIndex },
      selectionState
    );

    addCommandToHistory(command);

    dispatch(addSlideAction({
      index: insertIndex,
      slide: {
        id: newSlideId,
        background: null,
        elements: [],
        date_created: Date.now(),
        date_updated: Date.now()
      }
    }));

    dispatch(setCurrentSlideId(newSlideId));
    dispatch(setActiveSlide(newSlideId));
    dispatch(clearElementSelection());

  }, [dispatch, slidesState, presentationState.currentSlideId, selectionState, addCommandToHistory]);

  // Удаление слайда
  const handleDeleteSlide = useCallback(() => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide || slidesState.slides.length <= 1) {
      alert("Нельзя удалить последний слайд");
      return;
    }

    const slideIndex = slidesState.slides.findIndex(s => s.id === currentSlide.id);

    const command = PresentationService.createHistoryCommand(
      "DELETE_SLIDE",
      { slide: { ...currentSlide }, index: slideIndex },
      selectionState
    );

    addCommandToHistory(command);
    dispatch(deleteSlideAction(currentSlide.id));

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
  }, [dispatch, slidesState, presentationState.currentSlideId, selectionState, addCommandToHistory]);

  // Добавление простого текстового элемента
  const handleAddTextElement = useCallback(() => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    const newElementId = PresentationService.generateElementId();

    const command = PresentationService.createHistoryCommand(
      "ADD_TEXT_ELEMENT",
      { elementId: newElementId, slideId: currentSlide.id, x: 100, y: 100, isRichText: false },
      selectionState
    );

    addCommandToHistory(command);

    dispatch(addTextElementAction({
      slideId: currentSlide.id,
      x: 100,
      y: 100,
      content: "Новый текст",
      isRichText: false
    }));

  }, [dispatch, slidesState, presentationState.currentSlideId, selectionState, addCommandToHistory]);

  // Добавление изображения
  const handleAddImage = useCallback(async (file?: File) => {
    let selectedFile = file;

    if (!selectedFile) {
      selectedFile = await new Promise<File | null>((resolve) => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.style.display = "none";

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
      console.log("Файл не выбран");
      return;
    }

    try {
      const url = await appwriteService.uploadImage(selectedFile);

      const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
      if (!currentSlide) {
        console.error("Нет текущего слайда для добавления изображения");
        return;
      }

      const newElementId = PresentationService.generateElementId();

      const command = PresentationService.createHistoryCommand(
        "ADD_IMAGE_ELEMENT",
        { elementId: newElementId, slideId: currentSlide.id, url, x: 200, y: 200, source: "storage" },
        selectionState
      );

      addCommandToHistory(command);

      dispatch(addImageElementAction({
        slideId: currentSlide.id,
        url,
        x: 200,
        y: 200,
        source: "storage"
      }));

    } catch (error) {
      console.error("❌ Failed to upload image:", error);
      alert("Ошибка загрузки изображения: " + (error as Error).message);
    }
  }, [dispatch, slidesState, presentationState.currentSlideId, selectionState, addCommandToHistory]);

  // Удаление элемента
  const handleDeleteElement = useCallback(() => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide || selectionState.selectedElementIds.length === 0) return;

    const elementsToDelete = elementsState.elementsBySlide[currentSlide.id]?.filter(el =>
      selectionState.selectedElementIds.includes(el.id)
    ) || [];

    if (elementsToDelete.length === 0) return;

    elementsToDelete.forEach(element => {
      const command = PresentationService.createHistoryCommand(
        "DELETE_ELEMENT",
        { element: { ...element }, slideId: currentSlide.id, elementId: element.id },
        selectionState
      );

      addCommandToHistory(command);
    });

    selectionState.selectedElementIds.forEach(elementId => {
      dispatch(deleteElementAction({
        slideId: currentSlide.id,
        elementId
      }));
    });

    dispatch(clearElementSelection());

  }, [dispatch, slidesState, presentationState.currentSlideId, selectionState.selectedElementIds, elementsState.elementsBySlide, addCommandToHistory]);

  // Перемещение элемента
  const handleElementMove = useCallback((elementId: string, newX: number, newY: number) => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    const element = elementsState.elementsBySlide[currentSlide.id]?.find(el => el.id === elementId);
    if (!element) return;

    const command = PresentationService.createHistoryCommand(
      "UPDATE_ELEMENT_POSITION",
      { slideId: currentSlide.id, elementId, previousX: element.x, previousY: element.y, newX, newY },
      selectionState
    );

    addCommandToHistory(command);
    dispatch(updateElementPositionAction({
      slideId: currentSlide.id,
      elementId,
      x: newX,
      y: newY
    }));

  }, [dispatch, slidesState, presentationState.currentSlideId, elementsState.elementsBySlide, selectionState, addCommandToHistory]);

  // Изменение размера элемента
  const handleElementResize = useCallback((elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    const element = elementsState.elementsBySlide[currentSlide.id]?.find(el => el.id === elementId);
    if (!element) return;

    const command = PresentationService.createHistoryCommand(
      "UPDATE_ELEMENT_SIZE",
      {
        slideId: currentSlide.id,
        elementId,
        previousX: element.x,
        previousY: element.y,
        previousWidth: element.width,
        previousHeight: element.height,
        newX,
        newY,
        newWidth,
        newHeight
      },
      selectionState
    );

    addCommandToHistory(command);

    dispatch(updateElementSizeAction({
      slideId: currentSlide.id,
      elementId,
      x: newX,
      y: newY,
      width: newWidth,
      height: newHeight
    }));

  }, [dispatch, slidesState, presentationState.currentSlideId, elementsState.elementsBySlide, selectionState, addCommandToHistory]);

  // Обновление текстового элемента (для RichTextEditor)
  const handleTextElementUpdate = useCallback((slideId: string, elementId: string, updates: any) => {
    const command = PresentationService.createHistoryCommand(
      "UPDATE_TEXT_ELEMENT",
      { slideId, elementId, oldValues: {}, newValues: updates },
      selectionState
    );

    addCommandToHistory(command);
    dispatch(updateTextElementAction({ slideId, elementId, updates }));
  }, [dispatch, selectionState, addCommandToHistory]);

  // Применение фона
  const handleApplyBackground = useCallback(async (background: Background | null) => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    let finalBackground = background;

    // Если это локальное изображение (blob), загружаем его
    if (background?.type === "image" && background.url?.startsWith("blob:")) {
      try {
        const response = await fetch(background.url);
        const blob = await response.blob();
        const file = new File([blob], "background.jpg", { type: "image/jpeg" });

        const uploadedUrl = await appwriteService.uploadImage(file);

        finalBackground = {
          ...background,
          url: uploadedUrl,
          source: "storage"
        };
      } catch (error) {
        console.error("Ошибка загрузки фонового изображения:", error);
        return;
      }
    }

    const command = PresentationService.createHistoryCommand(
      "UPDATE_SLIDE_BACKGROUND",
      { slideId: currentSlide.id, oldBackground: currentSlide.background, newBackground: finalBackground },
      selectionState
    );

    addCommandToHistory(command);

    dispatch(updateSlideBackgroundAction({
      slideId: currentSlide.id,
      background: finalBackground
    }));

  }, [dispatch, slidesState, presentationState.currentSlideId, selectionState, addCommandToHistory]);

  // Выбор элемента
  const handleElementSelect = useCallback((elementId: string, isMultiSelect: boolean = false) => {
    if (!elementId) {
      dispatch(clearElementSelection());
      return;
    }

    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    // Используем функцию из selection slice
    if (isMultiSelect) {
      // TODO: Implement toggle selection
      // dispatch(toggleElementSelection(elementId));
    } else {
      dispatch(selectElements({
        elementIds: [elementId],
        clearOthers: true
      }));
    }
  }, [dispatch, slidesState, presentationState.currentSlideId]);

  // Добавление rich text элемента
  const handleAddRichTextElement = useCallback(() => {
    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    const newElementId = PresentationService.generateElementId();

    const command = PresentationService.createHistoryCommand(
      "ADD_RICH_TEXT_ELEMENT",
      { elementId: newElementId, slideId: currentSlide.id, x: 100, y: 100, isRichText: true },
      selectionState
    );

    addCommandToHistory(command);

    // Создаем базовые стили для rich text
    const styles = {
      fontFamily: "Arial",
      fontSize: 24,
      color: "#000000",
      backgroundColor: "transparent"
    };

    const richContent = createRichTextContent("Новый текст", styles);
    const richTextContent = serializeRichText(richContent);

    const textElement = {
      id: newElementId,
      type: "text",
      content: "Новый текст",
      fontFamily: "Arial",
      fontSize: 24,
      color: "#000000",
      backgroundColor: "transparent",
      richTextContent,
      x: 100,
      y: 100,
      width: 200,
      height: 50,
      date_created: Date.now(),
      date_updated: Date.now()
    };

    // Используем существующий action с модификацией
    dispatch(addTextElementAction({
      slideId: currentSlide.id,
      x: 100,
      y: 100,
      content: "Новый текст",
      isRichText: true,
      element: textElement // Передаем готовый элемент
    }));

  }, [dispatch, slidesState, presentationState.currentSlideId, selectionState, addCommandToHistory]);

  const handleExportPDF = useCallback(() => {
    console.log("Экспорт в PDF");
    // Реализация будет в App.tsx через хуки
  }, []);

  // Обработка действий из ToolBar
  const handleAction = useCallback((action: ToolAction) => {
    console.log("Toolbar action:", action);

    const currentSlide = slidesState.slides.find(s => s.id === presentationState.currentSlideId);
    if (!currentSlide) return;

    switch (action) {
      case "add":
        handleAddSlide();
        break;
      case "delete":
        handleDeleteSlide();
        break;
      case "addText":
        handleAddTextElement();
        break;
      case "addRichText":
        handleAddRichTextElement();
        break;
      case "addImage":
        handleAddImage();
        break;
      case "deleteElement":
        handleDeleteElement();
        break;
      case "editBackground":
        // Обрабатывается в App.tsx через backgroundModal
        break;
      case "exportPDF":
        handleExportPDF();
        break;
      default:
        console.warn("Неизвестное действие:", action);
    }
  }, [
    handleAddSlide,
    handleDeleteSlide,
    handleAddTextElement,
    handleAddRichTextElement,
    handleAddImage,
    handleDeleteElement,
    handleExportPDF,
    slidesState.slides,
    presentationState.currentSlideId
  ]);

  return {
    // Базовые действия
    handleTitleChange,
    handleAddSlide,
    handleDeleteSlide,
    handleAddTextElement,
    handleAddImage,
    handleDeleteElement,
    handleElementMove,
    handleElementResize,
    handleTextElementUpdate,
    handleApplyBackground,
    handleElementSelect,
    handleAction,
    handleExportPDF,
    addCommandToHistory
  };
}