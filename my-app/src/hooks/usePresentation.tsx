// hooks/usePresentation.tsx
import { useCallback, useRef, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
  updateTitle,
  setCurrentSlide,
  addSlide,
  deleteSlide,
  addTextElement,
  addImageElement,
  updateElementPosition,
  updateElementSize,
  deleteElement,
  updateSlideBackground,
  updateSlidesOrder,
  setSelectedElements,
  clearSelection,
  setPresentationId,
  resetPresentation,
  undo,
  redo
} from '../store/slices/presentationSlice'
import type { ToolAction } from '../components/ToolBar/ToolBar'
import { appwriteService } from '../services/appwriteService'

export function usePresentation() {
  const dispatch = useAppDispatch()
  const presentation = useAppSelector((state) => state.presentation)
  const saveTimeoutRef = useRef<NodeJS.Timeout>()
  const lastSavedRef = useRef<string>('')

  // ДОБАВЛЕНО: Функция сброса презентации
  const resetPresentationState = useCallback(() => {
    dispatch(resetPresentation())
  }, [dispatch])

  const handleTitleChange = useCallback((newTitle: string) => {
    dispatch(updateTitle(newTitle))
  }, [dispatch])

  const handleUndo = useCallback(() => {
    if (presentation.history.past.length > 0) {
      console.log('Undo action triggered');
      dispatch(undo())
    }
  }, [dispatch, presentation.history.past.length])

  const handleRedo = useCallback(() => {
    if (presentation.history.future.length > 0) {
      console.log('Redo action triggered');
      dispatch(redo())
    }
  }, [dispatch, presentation.history.future.length])

  // ДОБАВЛЕНО: Глобальные горячие клавиши
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key === 'z') {
        e.preventDefault()
        handleUndo()
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault()
        handleRedo()
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'Z') {
        e.preventDefault()
        handleRedo()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleUndo, handleRedo])

  const handleAddImage = useCallback(async () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.style.display = 'none'

    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        try {
          console.log('Загрузка изображения в Storage...')
          const url = await appwriteService.uploadImage(file)
          console.log('Изображение загружено, URL:', url)

          dispatch(addImageElement({
            url,
            x: 200,
            y: 200,
            source: 'storage'
          }))
        } catch (error) {
          console.error('Failed to upload image:', error)
          alert('Ошибка загрузки изображения: ' + (error as Error).message)
        }
      }

      input.value = ''
    }

    document.body.appendChild(input)
    input.click()
    document.body.removeChild(input)
  }, [dispatch])

  const savePresentation = useCallback(async () => {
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

      // Проверяем аутентификацию перед сохранением
      const authCheck = await appwriteService.checkAuthentication();
      if (!authCheck.isAuthenticated) {
        console.log('Пользователь не аутентифицирован, пропускаем сохранение');
        return;
      }

      // Всегда создаем новый документ вместо обновления
      const { documentId } = await appwriteService.savePresentation(presentation);

      // Обновляем ID презентации в Redux store
      if (documentId && documentId !== presentation.id) {
        dispatch(setPresentationId(documentId));
      }

      lastSavedRef.current = JSON.stringify({
        ...presentation,
        id: documentId
      });

      console.log('Презентация успешно сохранена');
    } catch (error) {
      console.error('Ошибка сохранения презентации:', error);
      // Не показываем alert для автоматического сохранения, только для ручного
      if (lastSavedRef.current === '') {
        alert('Ошибка сохранения: ' + (error as Error).message);
      }
    }
  }, [presentation, dispatch]);

  const handleAction = useCallback((action: ToolAction) => {
    console.log('Toolbar action:', action);
    switch (action) {
      case 'add':
        dispatch(addSlide())
        break
      case 'delete':
        if (presentation.slides[presentation.currentIndex]) {
          dispatch(deleteSlide(presentation.slides[presentation.currentIndex].id))
        }
        break
      case 'addText':
        dispatch(addTextElement({ x: 100, y: 100 }))
        break
      case 'addImage':
        handleAddImage()
        break
      case 'deleteElement':
        presentation.selectedContent.elementIds.forEach(elementId => {
          dispatch(deleteElement(elementId))
        })
        break
      case 'safe':
        savePresentation()
        break
      case 'undo':
        handleUndo()
        break
      case 'redo':
        handleRedo()
        break
      default:
        console.warn('Неизвестное действие:', action)
    }
  }, [dispatch, presentation, handleUndo, handleRedo, savePresentation, handleAddImage])

  const handleSlideOrderChange = useCallback((newSlides: any[]) => {
    dispatch(updateSlidesOrder(newSlides))
  }, [dispatch])

  const handleElementMove = useCallback((elementId: string, newX: number, newY: number) => {
    dispatch(updateElementPosition({ elementId, x: newX, y: newY }))
  }, [dispatch])

  const handleElementResize = useCallback((elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => {
    dispatch(updateElementSize({ elementId, x: newX, y: newY, width: newWidth, height: newHeight }))
  }, [dispatch])

  const handleApplyBackground = useCallback((background: any) => {
    dispatch(updateSlideBackground(background))
  }, [dispatch])

  const handleElementSelect = useCallback((elementId: string, isMultiSelect: boolean = false) => {
    let newSelection: string[]

    if (isMultiSelect) {
      newSelection = presentation.selectedContent.elementIds.includes(elementId)
        ? presentation.selectedContent.elementIds.filter(id => id !== elementId)
        : [...presentation.selectedContent.elementIds, elementId]
    } else {
      newSelection = [elementId]
    }

    dispatch(setSelectedElements(newSelection))
  }, [dispatch, presentation.selectedContent.elementIds])

  const handleSelectSlide = useCallback((index: number, isMultiSelect: boolean = false) => {
    const slideId = presentation.slides[index]?.id
    if (!slideId) return

    let newSelection: string[]

    if (isMultiSelect) {
      newSelection = presentation.selectedContent.slideIds.includes(slideId)
        ? presentation.selectedContent.slideIds.filter(id => id !== slideId)
        : [...presentation.selectedContent.slideIds, slideId]
    } else {
      newSelection = [slideId]
      dispatch(setCurrentSlide(index))
    }

    dispatch(setSelectedElements([]))
  }, [dispatch, presentation.slides, presentation.selectedContent.slideIds])

  const clearAllSelections = useCallback(() => {
    dispatch(clearSelection())
  }, [dispatch])

  // Автоматическое сохранение
  const scheduleSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current)
    }

    saveTimeoutRef.current = setTimeout(() => {
      savePresentation()
    }, 3000) // Увеличил до 3 секунд для уменьшения количества запросов
  }, [savePresentation])

  return {
    presentation,
    setPresentation: () => {},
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
  }
}