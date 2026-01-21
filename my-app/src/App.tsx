import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Header from "./components/Header/Header";
import ToolBar from "./components/ToolBar/ToolBar";
import BodyPresentationMaker from "./components/BodyPresentationMaker/BodyPresentationMaker";
import BackgroundEditorModal from "./components/BackgroundEditorModal/BackgroundEditorModal";
import { useModal, usePresentation } from "./hooks/";
import { useTranslation } from "./hooks/theme/useTranslation.tsx";
import { usePDFExport } from "./hooks/editor/usePdfExport.tsx";
import { logoutUser } from "./store/slices/authSlice";
import { appwriteService } from "./services/appwriteService";
import {
  setCurrentSlideId,
  updatePresentationDate,
  updatePresentationId,
  updateTitle
} from "./store/slices/presentationSlice";
import { addSlide, reorderSlides, resetSlides, updateAllSlides } from "./store/slices/slidesSlice";
import { resetElements, updateSlideElements } from "./store/slices/elementsSlice";
import { resetHistory, updateHistory } from "./store/slices/historySlice";
import { resetSelection, setActiveSlide } from "./store/slices/selectionSlice";
import type { RootState } from "./store/";
import "./components/styles/global.css";

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { presentationId } = useParams<{ presentationId?: string }>();
  const { t } = useTranslation();

  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  const presentationState = useSelector((state: RootState) => state.presentation);
  const slidesState = useSelector((state: RootState) => state.slides);
  const elementsState = useSelector((state: RootState) => state.elements);
  const historyState = useSelector((state: RootState) => state.history);

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoadedPresentation, setHasLoadedPresentation] = useState(false);
  const [presentationNotFound, setPresentationNotFound] = useState(false);

  const {
    presentation,
    handleTitleChange,
    handleToolbarAction,
    clearAllSelections,
    savePresentation,
    resetPresentationState,
    handleUndo,
    handleRedo,
    handleApplyBackground,
    handleAddImage,
    handleAddTextElement,
    getCurrentSlide
  } = usePresentation();

  // Добавляем хук для экспорта PDF
  const { exportPresentation, isExporting, exportProgress } = usePDFExport();

  const backgroundModal = useModal();
  const currentSlide = getCurrentSlide();

  // Проверка авторизации
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/auth");
    }
  }, [isAuthenticated, navigate]);

  // Загрузка или создание презентации
  useEffect(() => {
    if (isAuthenticated && user && presentationId) {
      if (presentationState.id !== presentationId || !hasLoadedPresentation) {
        loadOrCreatePresentation(presentationId);
      }
    }
  }, [presentationId, isAuthenticated, user, presentationState.id]);

  const loadOrCreatePresentation = async (id: string) => {
    try {
      setIsLoading(true);
      setPresentationNotFound(false);

      console.log("Попытка загрузить презентацию:", id);

      // Пытаемся загрузить презентацию из БД
      const loadedPresentation = await appwriteService.getPresentation(id);

      // Проверяем доступ
      if (loadedPresentation.user_id !== user?.id) {
        alert("У вас нет доступа к этой презентации");
        navigate("/presentations");
        return;
      }

      // Восстанавливаем состояние из загруженной презентации
      restorePresentationState(loadedPresentation);

      setHasLoadedPresentation(true);
      console.log("Презентация загружена успешно");

    } catch (error: any) {
      console.error("Ошибка загрузки:", error);

      // Проверяем, это ошибка "не найдено" или другая
      if (error.message && error.message.includes("could not be found")) {
        console.log("Презентация не найдена в БД, создаем новую");
        setPresentationNotFound(true);

        // Создаем новую презентацию с этим ID
        await createNewPresentation(id);
      } else {
        alert("Не удалось загрузить презентацию");
        navigate("/presentations");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const createNewPresentation = async (id: string) => {
    try {
      // Сбрасываем текущее состояние
      dispatch(resetSlides());
      dispatch(resetElements());
      dispatch(resetHistory());
      dispatch(resetSelection());

      // Устанавливаем ID и заголовок
      dispatch(updatePresentationId(id));
      dispatch(updateTitle("Новая презентация"));
      dispatch(updatePresentationDate());

      // Добавляем первый слайд
      dispatch(addSlide({}));

      // Создаем структуру презентации для сохранения
      const newPresentation = {
        id,
        title: "Новая презентация",
        slides: [
          {
            id: `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            background: null,
            elements: [],
            date_created: Date.now(),
            date_updated: Date.now()
          }
        ],
        history: {
          past: [],
          future: [],
          isRecording: true
        },
        currentIndex: 0,
        selectedContent: {
          slideIds: [],
          elementIds: [],
          activeSlideId: null
        },
        user_id: user?.id,
        date_created: Date.now(),
        date_updated: Date.now()
      };

      // Сохраняем в БД
      console.log("Создание новой презентации в БД с ID:", id);
      await appwriteService.savePresentation(newPresentation);

      setHasLoadedPresentation(true);
      console.log("Новая презентация создана и сохранена");

    } catch (error) {
      console.error("Ошибка создания новой презентации:", error);
      alert("Не удалось создать презентацию. Попробуйте еще раз.");
      navigate("/presentations");
    }
  };

  const restorePresentationState = (loadedPresentation: any) => {
    // Восстанавливаем базовую информацию
    dispatch(updatePresentationId(loadedPresentation.id));
    dispatch(updateTitle(loadedPresentation.title));

    // Восстанавливаем слайды
    if (loadedPresentation.slides && loadedPresentation.slides.length > 0) {
      dispatch(updateAllSlides(loadedPresentation.slides));

      // Восстанавливаем порядок слайдов
      const slideOrder = loadedPresentation.slides.map((slide: any) => slide.id);
      dispatch(reorderSlides(slideOrder));

      // Устанавливаем текущий слайд
      const currentSlideId = loadedPresentation.currentIndex !== undefined
        ? loadedPresentation.slides[loadedPresentation.currentIndex]?.id
        : loadedPresentation.slides[0]?.id;

      if (currentSlideId) {
        dispatch(setCurrentSlideId(currentSlideId));
        dispatch(setActiveSlide(currentSlideId));
      }
    } else {
      // Если нет слайдов, создаем пустой
      dispatch(addSlide({}));
    }

    // Восстанавливаем элементы
    if (loadedPresentation.slides) {
      loadedPresentation.slides.forEach((slide: any) => {
        if (slide.elements && slide.elements.length > 0) {
          dispatch(updateSlideElements({
            slideId: slide.id,
            elements: slide.elements
          }));
        }
      });
    }

    // Восстанавливаем историю если она есть
    if (loadedPresentation.history) {
      dispatch(updateHistory(loadedPresentation.history));
    }

    // Обновляем дату
    dispatch(updatePresentationDate());
  };

  const handleLogout = async () => {
    try {
      setIsSaving(true);
      await dispatch(logoutUser() as any);
      // При выходе сбрасываем состояние
      resetPresentationState();
      navigate("/auth");
    } catch (error) {
      console.error("Ошибка выхода:", error);
    } finally {
      setIsSaving(false);
    }
  };

  // Функция для экспорта в PDF
  const handleExportPDF = async () => {
    try {
      console.log("Начинаем экспорт в PDF...");

      // Получаем все данные для экспорта
      const presentationForExport = {
        id: presentationState.id,
        title: presentationState.title,
        slides: slidesState.slides.map(slide => ({
          ...slide,
          elements: elementsState.elementsBySlide[slide.id] || []
        })),
        date_created: Date.now(),
        date_updated: Date.now(),
        user_id: user?.id
      };

      // Настраиваем имя файла с названием презентации
      const fileName = `${presentationState.title.replace(/[^a-z0-9а-яё]/gi, "_")}_${Date.now()}.pdf`;

      // Вызываем экспорт
      await exportPresentation(presentationForExport, {
        fileName,
        orientation: "landscape",
        format: "a4",
        onProgress: (progress) => {
          console.log(`Прогресс экспорта: ${progress}%`);
        }
      });

      console.log("Экспорт в PDF завершен успешно!");

    } catch (error) {
      console.error("Ошибка экспорта в PDF:", error);
      alert("Не удалось экспортировать презентацию в PDF. Попробуйте еще раз.");
    }
  };

  const handleToolbar = (action: string) => {
    switch (action) {
      case "editBackground":
        backgroundModal.open();
        break;
      case "safe":
        setIsSaving(true);
        savePresentation().finally(() => setIsSaving(false));
        break;
      case "undo":
        handleUndo();
        break;
      case "redo":
        handleRedo();
        break;
      case "addImage":
        handleAddImage();
        break;
      case "addText":
        handleAddTextElement();
        break;
      case "playPresentation":
        if (presentation.slides.length === 0) {
          alert(t("tips.addSlides"));
          return;
        }
        navigate(`/player/${presentation.id}`);
        break;
      case "exportPDF":
        handleExportPDF();
        break;
      default:
        handleToolbarAction(action);
    }
  };

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>{presentationNotFound ? t('presentations.creatingNew') : t('app.loading')}</p>
      </div>
    );
  }

  return (
    <div className="app-container" onClick={clearAllSelections}>
      <Header
        title={presentation.title}
        onTitleChange={handleTitleChange}
        user={user}
        onLogout={handleLogout}
        loading={false}
        isSaving={isSaving}
        isPresentationSelector={false}
      />

      <div className="main-content">
        <ToolBar
          onAction={handleToolbar}
          canUndo={presentation.history.past.length > 0}
          canRedo={presentation.history.future.length > 0}
          isExportingPDF={isExporting}
          exportProgress={exportProgress}
        />

        <BodyPresentationMaker />
      </div>

      {backgroundModal.isOpen && currentSlide && (
        <BackgroundEditorModal
          initialBackground={currentSlide.background}
          onApply={handleApplyBackground}
          onClose={backgroundModal.close}
        />
      )}

      {/* Модальное окно прогресса экспорта (опционально) */}
      {isExporting && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Экспорт в PDF</h3>
            <p>Пожалуйста, подождите...</p>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${exportProgress}%` }}
              ></div>
            </div>
            <p>{exportProgress}%</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;