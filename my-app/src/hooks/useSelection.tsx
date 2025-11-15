import { useState, useCallback } from 'react';

export function useSelection() {
  const [slideSelection, setSlideSelection] = useState({
    slideIds: [],
    startIndex: -1
  });

  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);

  const handleSelectSlide = useCallback((index: number, isMultiSelect: boolean = false, slideId: string) => {
    if (isMultiSelect) {
      setSlideSelection(prev => {
        const isSelected = prev.slideIds.includes(slideId);
        if (isSelected) {
          return {
            ...prev,
            slideIds: prev.slideIds.filter(id => id !== slideId)
          };
        } else {
          return {
            ...prev,
            slideIds: [...prev.slideIds, slideId],
            startIndex: prev.startIndex === -1 ? index : prev.startIndex
          };
        }
      });
    } else {
      setSlideSelection({
        slideIds: [slideId],
        startIndex: index
      });
    }
  }, []);

  const handleElementSelect = useCallback((elementId: string, isMultiSelect: boolean = false) => {
    setSelectedElementIds(prev => {
      console.log('handleElementSelect called:', { elementId, isMultiSelect, prev }); // Добавьте для отладки

      if (isMultiSelect) {
        // Мультивыделение - добавляем или убираем элемент
        const newSelection = prev.includes(elementId)
          ? prev.filter(id => id !== elementId) // Убираем если уже выделен
          : [...prev, elementId]; // Добавляем если не выделен

        console.log('Multi-select result:', newSelection); // Для отладки
        return newSelection;
      } else {
        // Одиночное выделение - выделяем только этот элемент
        console.log('Single-select result:', [elementId]); // Для отладки
        return [elementId];
      }
    });
  }, []);

  const clearAllSelections = useCallback(() => {
    setSlideSelection({ slideIds: [], startIndex: -1 });
    setSelectedElementIds([]);
  }, []);

  return {
    slideSelection,
    selectedElementIds,
    handleSelectSlide,
    handleElementSelect,
    clearAllSelections
  };
}