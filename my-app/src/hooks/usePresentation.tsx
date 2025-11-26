import { useCallback } from 'react'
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
  deleteElement, // ДОБАВЬТЕ ЭТУ СТРОЧКУ
  updateSlideBackground,
  updateSlidesOrder,
  setSelectedElements,
  clearSelection,
} from '../store/slices/presentationSlice'
import type { ToolAction } from '../components/ToolBar/ToolBar'

export function usePresentation() {
  const dispatch = useAppDispatch()
  const presentation = useAppSelector((state) => state.presentation)

  const handleTitleChange = useCallback((newTitle: string) => {
    dispatch(updateTitle(newTitle))
  }, [dispatch])

  const handleAction = useCallback((action: ToolAction) => {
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
        const url = prompt('Введите URL изображения:')
        if (url) {
          dispatch(addImageElement({ url, x: 200, y: 200 }))
        }
        break
      case 'deleteElement':
        // Удаляем все выделенные элементы
        presentation.selectedContent.elementIds.forEach(elementId => {
          dispatch(deleteElement(elementId)) // Теперь deleteElement определен
        })
        break
      default:
        console.warn('Неизвестное действие:', action)
    }
  }, [dispatch, presentation])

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
      // При одиночном выборе слайда также меняем текущий слайд
      dispatch(setCurrentSlide(index))
    }

    dispatch(setSelectedElements([])) // Сбрасываем выделение элементов
  }, [dispatch, presentation.slides, presentation.selectedContent.slideIds])

  const clearAllSelections = useCallback(() => {
    dispatch(clearSelection())
  }, [dispatch])

  return {
    presentation,
    setPresentation: () => {}, // Заглушка для обратной совместимости
    handleTitleChange,
    handleAction,
    handleSlideOrderChange,
    handleElementMove,
    handleElementResize,
    handleApplyBackground,
    handleElementSelect,
    handleSelectSlide,
    clearAllSelections,
  }
}