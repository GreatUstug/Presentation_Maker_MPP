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
      if (isMultiSelect) {
        return prev.includes(elementId)
          ? prev.filter(id => id !== elementId)
          : [...prev, elementId];
      } else {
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