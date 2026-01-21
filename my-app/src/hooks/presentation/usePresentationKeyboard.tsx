// src/hooks/usePresentationKeyboard.tsx
import { useCallback, useEffect } from "react";
import { useAppSelector } from "../../store/hooks.ts";

interface KeyboardHandlers {
  onUndo?: () => void;
  onRedo?: () => void;
  onDelete?: () => void;
  onSave?: () => void;
  onAddSlide?: () => void;
  onAddText?: () => void;
  onAddImage?: () => void;
  onSelectAll?: () => void;
  onDeselectAll?: () => void;
  onEscape?: () => void;
}

export function usePresentationKeyboard(handlers: KeyboardHandlers) {
  const historyState = useAppSelector((state) => state.history);
  const selectionState = useAppSelector((state) => state.selection);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Проверяем, что пользователь не вводит текст в поле ввода
    const isInputFocused =
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      (event.target instanceof HTMLElement && event.target.isContentEditable);

    if (isInputFocused) {
      return;
    }

    const { key, ctrlKey, metaKey, shiftKey, altKey } = event;

    // Ctrl/Meta комбинации
    if (ctrlKey || metaKey) {
      switch (key.toLowerCase()) {
        case "z":
          if (shiftKey && handlers.onRedo && historyState.future.length > 0) {
            event.preventDefault();
            handlers.onRedo();
          } else if (handlers.onUndo && historyState.past.length > 0) {
            event.preventDefault();
            handlers.onUndo();
          }
          break;

        case "y":
          if (handlers.onRedo && historyState.future.length > 0) {
            event.preventDefault();
            handlers.onRedo();
          }
          break;

        case "s":
          if (handlers.onSave) {
            event.preventDefault();
            handlers.onSave();
          }
          break;

        case "a":
          if (handlers.onSelectAll) {
            event.preventDefault();
            handlers.onSelectAll();
          }
          break;

        case "d":
          if (handlers.onDeselectAll) {
            event.preventDefault();
            handlers.onDeselectAll();
          }
          break;

        case "n":
          if (handlers.onAddSlide) {
            event.preventDefault();
            handlers.onAddSlide();
          }
          break;

        case "t":
          if (handlers.onAddText) {
            event.preventDefault();
            handlers.onAddText();
          }
          break;

        case "i":
          if (handlers.onAddImage) {
            event.preventDefault();
            handlers.onAddImage();
          }
          break;
      }
    }

    // Клавиши без модификаторов
    switch (key) {
      case "Delete":
      case "Backspace":
        if (handlers.onDelete && (selectionState.selectedElementIds.length > 0 || selectionState.selectedSlideIds.length > 0)) {
          event.preventDefault();
          handlers.onDelete();
        }
        break;

      case "Escape":
        if (handlers.onEscape) {
          event.preventDefault();
          handlers.onEscape();
        }
        break;

      case "ArrowLeft":
        // Навигация по слайдам (можно добавить)
        break;

      case "ArrowRight":
        // Навигация по слайдам (можно добавить)
        break;
    }
  }, [handlers, historyState, selectionState]);

  // Регистрация обработчика клавиатуры
  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleKeyDown]);

  // Геттер для проверки возможности действий
  const canUndo = historyState.past.length > 0;
  const canRedo = historyState.future.length > 0;
  const canDelete = selectionState.selectedElementIds.length > 0 || selectionState.selectedSlideIds.length > 0;

  return {
    canUndo,
    canRedo,
    canDelete,
    // Возвращаем функцию handleKeyDown для ручной обработки, если нужно
    handleKeyDown
  };
}