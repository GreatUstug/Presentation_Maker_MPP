// PlayerScreen.tsx - ПОЛНЫЙ ФАЙЛ С РОУТИНГОМ
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { Presentation } from '../../types/presentation';
import type { SlideElement } from '../../types/slideContent';
import type { RootState } from '../../store/';
import './PlayerScreen.css';

interface PlayerScreenProps {
  presentation?: Presentation;
}

const PlayerScreen: React.FC<PlayerScreenProps> = ({ presentation: propPresentation }) => {
  const navigate = useNavigate();
  const { presentationId } = useParams<{ presentationId?: string }>();

  // Получаем презентацию из Redux store
  const reduxPresentation = useSelector((state: RootState) => {
    const presentationState = state.presentation;
    const slidesState = state.slides;
    const elementsState = state.elements;
    const historyState = state.history;
    const selectionState = state.selection;

    const currentIndex = slidesState.slideOrder.indexOf(presentationState.currentSlideId || '');

    const slidesWithElements = slidesState.slides.map(slide => ({
      ...slide,
      elements: elementsState.elementsBySlide[slide.id] || []
    }));

    return {
      id: presentationState.id,
      title: presentationState.title,
      slides: slidesWithElements,
      history: historyState,
      currentIndex,
      selectedContent: {
        slideIds: selectionState.selectedSlideIds,
        elementIds: selectionState.selectedElementIds,
        activeSlideId: selectionState.activeSlideId
      },
      date_created: presentationState.date_created,
      date_updated: presentationState.date_updated,
    };
  });

  // Используем презентацию из пропсов или из Redux store
  const presentation = propPresentation || reduxPresentation;

  const [currentSlideIndex, setCurrentSlideIndex] = useState(presentation.currentIndex);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  // Таймер для скрытия контролов
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    if (isFullscreen && showControls) {
      timeoutId = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isFullscreen, showControls]);

  // Синхронизация с пропсами, если презентация передана извне
  useEffect(() => {
    if (propPresentation) {
      setCurrentSlideIndex(propPresentation.currentIndex);
    }
  }, [propPresentation]);

  const currentSlide = presentation.slides[currentSlideIndex];

  const handleClose = useCallback(() => {
    navigate('/editor'); // Возвращаемся к редактору
  }, [navigate]);

  const handleNextSlide = useCallback(() => {
    if (currentSlideIndex < presentation.slides.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    }
  }, [currentSlideIndex, presentation.slides.length]);

  const handlePrevSlide = useCallback(() => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(prev => prev - 1);
    }
  }, [currentSlideIndex]);

  const handleStartPresentation = useCallback(() => {
    setIsPlaying(true);
    setCurrentSlideIndex(0);
  }, []);

  const handleStopPresentation = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!isFullscreen) {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        elem.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  }, [isFullscreen]);

  const handleMouseMove = useCallback(() => {
    if (isFullscreen) {
      setShowControls(true);
    }
  }, [isFullscreen]);

  // Обработка клавиатуры для навигации
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          if (isFullscreen) {
            handleToggleFullscreen();
          } else {
            handleClose();
          }
          break;
        case 'ArrowRight':
        case ' ':
          handleNextSlide();
          break;
        case 'ArrowLeft':
          handlePrevSlide();
          break;
        case 'F11':
        case 'f':
          e.preventDefault();
          handleToggleFullscreen();
          break;
        case 'p':
        case 'P':
          if (isPlaying) {
            handleStopPresentation();
          } else {
            handleStartPresentation();
          }
          break;
        case 'Home':
          setCurrentSlideIndex(0);
          break;
        case 'End':
          setCurrentSlideIndex(presentation.slides.length - 1);
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [
    handleClose,
    handleNextSlide,
    handlePrevSlide,
    handleToggleFullscreen,
    handleStartPresentation,
    handleStopPresentation,
    isFullscreen,
    isPlaying,
    presentation.slides.length
  ]);

  // Обработка выхода из полноэкранного режима
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Автоматическое переключение слайдов в режиме презентации
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && currentSlideIndex < presentation.slides.length - 1) {
      interval = setInterval(() => {
        setCurrentSlideIndex(prev => {
          if (prev >= presentation.slides.length - 1) {
            clearInterval(interval);
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 3000); // 3 секунды на слайд
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentSlideIndex, presentation.slides.length]);

  // Если нет слайдов, показываем сообщение
  if (!presentation.slides || presentation.slides.length === 0) {
    return (
      <div className="player-screen">
        <div className="player-header">
          <h2>Нет слайдов для показа</h2>
          <button onClick={handleClose} className="close-button">
            Вернуться к редактору
          </button>
        </div>
      </div>
    );
  }

  const renderElement = (element: SlideElement) => {
    if (element.type === 'text') {
      return (
        <div
          key={element.id}
          className="player-text-element"
          style={{
            position: 'absolute',
            left: `${element.x}px`,
            top: `${element.y}px`,
            width: `${element.width}px`,
            height: `${element.height}px`,
            fontFamily: element.fontFamily || 'Arial, sans-serif',
            fontSize: `${element.fontSize}px`,
            color: element.color || '#000000',
            overflow: 'hidden',
            wordWrap: 'break-word',
            whiteSpace: 'pre-wrap'
          }}
        >
          {element.content}
        </div>
      );
    } else if (element.type === 'image') {
      return (
        <img
          key={element.id}
          src={element.url}
          alt=""
          className="player-image-element"
          style={{
            position: 'absolute',
            left: `${element.x}px`,
            top: `${element.y}px`,
            width: `${element.width}px`,
            height: `${element.height}px`,
            objectFit: 'contain'
          }}
          onError={(e) => {
            console.error('Error loading image:', element.url);
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      );
    }
    return null;
  };

  return (
    <div className="player-screen" onMouseMove={handleMouseMove}>
      {/* Шапка плеера (скрывается в полноэкранном режиме) */}
      {(showControls || !isFullscreen) && (
        <div className="player-header">
          <div className="player-title">
            <h2>{presentation.title}</h2>
            <span className="slide-counter">
              Слайд {currentSlideIndex + 1} из {presentation.slides.length}
            </span>
          </div>

          <div className="player-controls">
            <button onClick={handleToggleFullscreen} className="control-button">
              {isFullscreen ? 'Выйти из полноэкранного' : 'Полноэкранный режим'}
            </button>
            <button onClick={handleClose} className="control-button close-button">
              Вернуться к редактору
            </button>
          </div>
        </div>
      )}

      {/* Основная область слайда */}
      <div className="slide-container">
        <div
          className="slide-content"
          style={{
            background: currentSlide.background?.type === 'color'
              ? currentSlide.background.value
              : currentSlide.background?.type === 'gradient'
                ? `linear-gradient(${currentSlide.background.direction === 'horizontal' ? 'to right' :
                  currentSlide.background.direction === 'vertical' ? 'to bottom' :
                    currentSlide.background.direction === 'radial' ? 'circle' : 'to right'}, 
                                   ${currentSlide.background.colors?.join(', ') || '#ffffff'})`
                : currentSlide.background?.type === 'image'
                  ? `url("${currentSlide.background.url}") center/cover no-repeat`
                  : '#ffffff'
          }}
        >
          {currentSlide.elements.map(renderElement)}
        </div>

        {/* Управление презентацией (скрывается в полноэкранном режиме) */}
        {(showControls || !isFullscreen) && (
          <div className="presentation-controls">
            <button
              onClick={handlePrevSlide}
              disabled={currentSlideIndex === 0}
              className="nav-button"
            >
              ← Предыдущий
            </button>

            <div className="playback-controls">
              {!isPlaying ? (
                <button onClick={handleStartPresentation} className="play-button">
                  ▶ Начать презентацию
                </button>
              ) : (
                <button onClick={handleStopPresentation} className="stop-button">
                  ⏸ Остановить
                </button>
              )}
            </div>

            <button
              onClick={handleNextSlide}
              disabled={currentSlideIndex === presentation.slides.length - 1}
              className="nav-button"
            >
              Следующий →
            </button>
          </div>
        )}

        {/* Навигационные подсказки в полноэкранном режиме */}
        {isFullscreen && !showControls && (
          <div className="fullscreen-hint">
            Наведите мышь для отображения элементов управления
          </div>
        )}
      </div>

      {/* Миниатюры слайдов (скрываются в полноэкранном режиме) */}
      {(showControls || !isFullscreen) && (
        <div className="slide-thumbnails">
          {presentation.slides.map((slide, index) => (
            <div
              key={slide.id}
              className={`thumbnail ${index === currentSlideIndex ? 'active' : ''}`}
              onClick={() => setCurrentSlideIndex(index)}
              title={`Слайд ${index + 1}`}
            >
              <div className="thumbnail-content">
                <span className="thumbnail-number">{index + 1}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PlayerScreen;