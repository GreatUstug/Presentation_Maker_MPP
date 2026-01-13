// hooks/usePDFExport.ts
import { useState, useCallback } from 'react';
import { pdfExportService, type PDFExportOptions } from '../services/pdfExportService';
import type { Presentation } from '../types/presentation';

export const usePDFExport = () => {
  const [isExporting, setIsExporting] = useState(false);

  const exportPresentation = useCallback(async (
    presentation: Presentation,
    options: PDFExportOptions = {}
  ): Promise<void> => {
    setIsExporting(true);

    try {
      await pdfExportService.exportPresentationToPDF(presentation, {
        fullPage: true,
        margin: 0,
        includeSlideNumbers: false,
        ...options
      });
    } catch (error) {
      console.error('PDF Export Error:', error);
      throw error;
    } finally {
      setIsExporting(false);
    }
  }, []);

  return {
    exportPresentation,
    isExporting,
    // Убрали exportProgress из возвращаемого объекта
  };
};