// hooks/usePDFExport.ts
import { useCallback, useState } from "react";
import { type PDFExportOptions, pdfExportService } from "../../services/pdfExportService.ts";
import type { Presentation } from "../../types/presentation.ts";

export const usePDFExport = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const exportPresentation = useCallback(async (
    presentation: Presentation,
    options: PDFExportOptions = {}
  ): Promise<void> => {
    setIsExporting(true);
    setExportProgress(0);

    try {
      await pdfExportService.exportPresentationToPDF(presentation, {
        fileName: `${presentation.title.replace(/[^a-z0-9]/gi, "_")}_${Date.now()}.pdf`,
        orientation: "landscape",
        format: "a4",
        margin: 10,
        quality: "high",
        includeSlideNumbers: true,
        includeMetadata: true,
        fullPage: true,
        useHtml2Canvas: true,
        scale: 1.5,
        dpi: 150,
        backgroundColor: "#ffffff",
        onProgress: (progress) => {
          setExportProgress(progress);
        },
        ...options
      });
    } catch (error) {
      console.error("PDF Export Error:", error);
      throw error;
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  }, []);

  return {
    exportPresentation,
    isExporting,
    exportProgress
  };
};