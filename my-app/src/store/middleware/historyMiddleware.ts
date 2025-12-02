import type { Middleware } from '@reduxjs/toolkit';
import type { RootState } from '../index';

// Типы для группировки операций
interface PendingOperation {
  type: 'element-drag' | 'element-resize' | 'slide-drag';
  targetId: string;
  startState: any;
  startTime: number;
}

const HISTORY_DEBOUNCE_MS = 300;

export const historyMiddleware: Middleware<{}, RootState> = (store) => {
  let pendingOperations = new Map<string, PendingOperation>();
  let timers = new Map<string, NodeJS.Timeout>();

  const completeOperation = (key: string) => {
    const pendingOp = pendingOperations.get(key);
    if (!pendingOp) return;

    const state = store.getState();

    switch (pendingOp.type) {
      case 'element-drag': {
        const { targetId } = pendingOp;
        const activeSlideId = state.selection.activeSlideId;
        if (!activeSlideId) return;

        const elements = state.elements.elementsBySlide[activeSlideId];
        const currentElement = elements?.find(el => el.id === targetId);

        if (!currentElement) return;

        const hasChanged = currentElement.x !== pendingOp.startState.x ||
          currentElement.y !== pendingOp.startState.y;

        if (hasChanged) {
          store.dispatch({
            type: 'history/addToHistory',
            payload: {
              type: 'UPDATE_ELEMENT_POSITION',
              payload: {
                slideId: activeSlideId,
                elementId: targetId,
                previousX: pendingOp.startState.x,
                previousY: pendingOp.startState.y,
                newX: currentElement.x,
                newY: currentElement.y,
              },
              timestamp: Date.now(),
              context: {
                selectedSlideIds: state.selection.selectedSlideIds,
                selectedElementIds: state.selection.selectedElementIds,
                activeSlideId: state.selection.activeSlideId,
              }
            }
          });
        }
        break;
      }

      case 'element-resize': {
        const { targetId } = pendingOp;
        const activeSlideId = state.selection.activeSlideId;
        if (!activeSlideId) return;

        const elements = state.elements.elementsBySlide[activeSlideId];
        const currentElement = elements?.find(el => el.id === targetId);

        if (!currentElement) return;

        const hasChanged = currentElement.x !== pendingOp.startState.x ||
          currentElement.y !== pendingOp.startState.y ||
          currentElement.width !== pendingOp.startState.width ||
          currentElement.height !== pendingOp.startState.height;

        if (hasChanged) {
          store.dispatch({
            type: 'history/addToHistory',
            payload: {
              type: 'UPDATE_ELEMENT_SIZE',
              payload: {
                slideId: activeSlideId,
                elementId: targetId,
                previousX: pendingOp.startState.x,
                previousY: pendingOp.startState.y,
                previousWidth: pendingOp.startState.width,
                previousHeight: pendingOp.startState.height,
                newX: currentElement.x,
                newY: currentElement.y,
                newWidth: currentElement.width,
                newHeight: currentElement.height,
              },
              timestamp: Date.now(),
              context: {
                selectedSlideIds: state.selection.selectedSlideIds,
                selectedElementIds: state.selection.selectedElementIds,
                activeSlideId: state.selection.activeSlideId,
              }
            }
          });
        }
        break;
      }

      case 'slide-drag': {
        const slidesChanged = JSON.stringify(state.slides.slideOrder) !==
          JSON.stringify(pendingOp.startState.slideOrder);

        if (slidesChanged) {
          store.dispatch({
            type: 'history/addToHistory',
            payload: {
              type: 'REORDER_SLIDES',
              payload: {
                previousOrder: pendingOp.startState.slideOrder,
                newOrder: state.slides.slideOrder,
              },
              timestamp: Date.now(),
              context: {
                selectedSlideIds: state.selection.selectedSlideIds,
                selectedElementIds: state.selection.selectedElementIds,
                activeSlideId: state.selection.activeSlideId,
              }
            }
          });
        }
        break;
      }
    }

    pendingOperations.delete(key);
    timers.delete(key);
  };

  return (next) => (action) => {
    const state = store.getState();
    const result = next(action);

    switch (action.type) {
      case 'elements/updateElementPosition': {
        const { slideId, elementId } = action.payload;
        const key = `element-drag-${slideId}-${elementId}`;

        if (!pendingOperations.has(key)) {
          const elements = state.elements.elementsBySlide[slideId];
          const element = elements?.find(el => el.id === elementId);

          if (element) {
            pendingOperations.set(key, {
              type: 'element-drag',
              targetId: elementId,
              startState: {
                x: element.x,
                y: element.y
              },
              startTime: Date.now(),
            });
          }
        }

        if (timers.has(key)) {
          clearTimeout(timers.get(key)!);
        }

        timers.set(key, setTimeout(() => completeOperation(key), HISTORY_DEBOUNCE_MS));
        break;
      }

      case 'elements/updateElementSize': {
        const { slideId, elementId } = action.payload;
        const key = `element-resize-${slideId}-${elementId}`;

        if (!pendingOperations.has(key)) {
          const elements = state.elements.elementsBySlide[slideId];
          const element = elements?.find(el => el.id === elementId);

          if (element) {
            pendingOperations.set(key, {
              type: 'element-resize',
              targetId: elementId,
              startState: {
                x: element.x,
                y: element.y,
                width: element.width,
                height: element.height
              },
              startTime: Date.now(),
            });
          }
        }

        if (timers.has(key)) {
          clearTimeout(timers.get(key)!);
        }

        timers.set(key, setTimeout(() => completeOperation(key), HISTORY_DEBOUNCE_MS));
        break;
      }

      case 'slides/reorderSlides': {
        const key = 'slide-drag';

        if (!pendingOperations.has(key)) {
          pendingOperations.set(key, {
            type: 'slide-drag',
            targetId: 'slides',
            startState: {
              slideOrder: [...state.slides.slideOrder]
            },
            startTime: Date.now(),
          });
        }

        if (timers.has(key)) {
          clearTimeout(timers.get(key)!);
        }

        timers.set(key, setTimeout(() => completeOperation(key), HISTORY_DEBOUNCE_MS));
        break;
      }

      // Принудительно завершаем операции при других действиях
      case 'presentation/updateTitle':
      case 'slides/addSlide':
      case 'slides/deleteSlide':
      case 'elements/addTextElement':
      case 'elements/addImageElement':
      case 'elements/deleteElement':
      case 'slides/updateSlideBackground':
      case 'history/undo':
      case 'history/redo': {
        pendingOperations.forEach((_, key) => {
          const timer = timers.get(key);
          if (timer) {
            clearTimeout(timer);
            completeOperation(key);
          }
        });
        break;
      }
    }

    return result;
  };
};