import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/';
import './PlayerScreen.css';

const PlayerScreen: React.FC = () => {
  const navigate = useNavigate();
  const { presentationId } = useParams<{ presentationId?: string }>();

  // Получаем данные из всех нужных слайсов
  const presentationState = useSelector((state: RootState) => state.presentation);
  const slidesState = useSelector((state: RootState) => state.slides);
  const elementsState = useSelector((state: RootState) => state.elements);

  // Создаем полные слайды с элементами
  const slides = React.useMemo(() => {
    if (!slidesState.slides || slidesState.slides.length === 0) {
      return [];
    }

    return slidesState.slides.map(slide => ({
      ...slide,
      elements: elementsState.elementsBySlide?.[slide.id] || []
    }));
  }, [slidesState.slides, elementsState.elementsBySlide]);

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [slideAnimation, setSlideAnimation] = useState<'next' | 'prev' | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Инициализация при загрузке
  useEffect(() => {
    if (slides.length > 0) {
      let initialIndex = 0;

      if (presentationState.currentSlideId) {
        const index = slides.findIndex(slide => slide.id === presentationState.currentSlideId);
        if (index !== -1) {
          initialIndex = index;
        }
      }

      setCurrentSlideIndex(initialIndex);
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, [slides, presentationState.currentSlideId]);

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

  const handleClose = useCallback(() => {
    navigate('/editor');
  }, [navigate]);

  // Функция для переключения на следующий слайд (по кругу)
  const handleNextSlide = useCallback(() => {
    if (slides.length === 0) return;

    setSlideAnimation('next');
    setTimeout(() => {
      if (currentSlideIndex === slides.length - 1) {
        // Если это последний слайд, переходим к первому
        setCurrentSlideIndex(0);
      } else {
        setCurrentSlideIndex(prev => prev + 1);
      }
      setSlideAnimation(null);
    }, 300);
  }, [currentSlideIndex, slides.length]);

  // Функция для переключения на предыдущий слайд (по кругу)
  const handlePrevSlide = useCallback(() => {
    if (slides.length === 0) return;

    setSlideAnimation('prev');
    setTimeout(() => {
      if (currentSlideIndex === 0) {
        // Если это первый слайд, переходим к последнему
        setCurrentSlideIndex(slides.length - 1);
      } else {
        setCurrentSlideIndex(prev => prev - 1);
      }
      setSlideAnimation(null);
    }, 300);
  }, [currentSlideIndex, slides.length]);

  const handleToggleFullscreen = useCallback(() => {
    if (!isFullscreen) {
      const elem = document.documentElement;
      if (elem.requestFullscreen) {
        elem.requestFullscreen().catch(err => {
          console.error(`Ошибка при переходе в полноэкранный режим: ${err.message}`);
        });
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
        case 'PageDown':
          e.preventDefault();
          handleNextSlide();
          break;
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault();
          handlePrevSlide();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          handleToggleFullscreen();
          break;
        case 'Home':
          setCurrentSlideIndex(0);
          break;
        case 'End':
          setCurrentSlideIndex(slides.length - 1);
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
    isFullscreen,
    slides.length
  ]);

  // Обработка выхода из полноэкранного режима
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Показываем загрузку
  if (isLoading) {
    return (
      <div className="overlay">
        <div className="modal">
          <div className="loadingState">
            <div className="spinner"></div>
            <h2>Загрузка презентации...</h2>
            <p>Пожалуйста, подождите</p>
          </div>
        </div>
      </div>
    );
  }

  // Если нет слайдов
  if (!slides || slides.length === 0) {
    return (
      <div className="overlay">
        <div className="modal">
          <div className="emptyState">
            <h2>Нет данных для презентации</h2>
            <p>Создайте слайды в редакторе, чтобы запустить презентацию</p>
            <button
              onClick={handleClose}
              className="closeButton"
            >
              Вернуться в редактор
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentSlide = slides[currentSlideIndex] || {};
  const elements = currentSlide?.elements || [];

  // Рендер элементов слайда
  const renderElement = (element: any, index: number) => {
    if (!element) return null;

    const key = element.id || `element-${index}`;

    if (element.type === 'text') {
      return (
        <div
          key={key}
          className="player-text-element"
          style={{
            position: 'absolute',
            left: `${element.x || 0}px`,
            top: `${element.y || 0}px`,
            width: `${element.width || 200}px`,
            height: `${element.height || 50}px`,
            fontFamily: element.fontFamily || 'Arial, sans-serif',
            fontSize: `${element.fontSize || 16}px`,
            color: element.color || '#000000',
            overflow: 'hidden',
            wordWrap: 'break-word',
            whiteSpace: 'pre-wrap',
            padding: '10px',
            boxSizing: 'border-box'
          }}
        >
          {element.content || 'Текст'}
        </div>
      );
    } else if (element.type === 'image') {
      return (
        <img
          key={key}
          src={element.url || ''}
          alt=""
          className="player-image-element"
          style={{
            position: 'absolute',
            left: `${element.x || 0}px`,
            top: `${element.y || 0}px`,
            width: `${element.width || 200}px`,
            height: `${element.height || 200}px`,
            objectFit: 'contain'
          }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      );
    }

    return null;
  };

  // Получаем стиль фона
  const getBackgroundStyle = () => {
    const background = currentSlide?.background;

    if (!background) return '#ffffff';

    switch (background.type) {
      case 'color':
        return background.value || '#ffffff';
      case 'gradient':
        const direction = background.direction === 'horizontal' ? 'to right' :
          background.direction === 'vertical' ? 'to bottom' :
            background.direction === 'radial' ? 'circle' : 'to right';
        const colors = background.colors?.join(', ') || '#ffffff, #ffffff';
        return `linear-gradient(${direction}, ${colors})`;
      case 'image':
        return `url("${background.url || ''}") center/cover no-repeat`;
      default:
        return '#ffffff';
    }
  };

  return (
    <div className="overlay" onMouseMove={handleMouseMove}>
      <div className="modal">
        {/* Кнопка закрытия */}
        <button onClick={handleClose} className="closeButton">
          ×
        </button>

        {/* Кнопка полноэкранного режима */}
        <button onClick={handleToggleFullscreen} className="controlButton">
          {isFullscreen ? '⛶' : '⛶'}
        </button>

        {/* Счетчик слайдов */}
        <div className="slideCounter">
          {currentSlideIndex + 1} / {slides.length}
        </div>

        {/* Область слайда */}
        <div className="slideArea" onClick={handleNextSlide}>
          <div className={`slideWrapper ${slideAnimation ? (slideAnimation === 'next' ? 'slideNext' : 'slidePrev') : ''}`}>
            <div
              className="slideContent"
              style={{
                width: '1280px',
                height: '720px',
                background: getBackgroundStyle(),
                position: 'relative',
                borderRadius: '8px',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
                overflow: 'hidden'
              }}
            >
              {/* Рендерим элементы слайда */}
              {elements.map(renderElement)}
            </div>
          </div>
        </div>

        {/* Кнопки навигации по бокам */}
        <div className="navigationButtons">
          <button
            className="navButton leftNavButton"
            onClick={handlePrevSlide}
            style={{
              position: 'absolute',
              left: '20px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'rgba(0, 0, 0, 0.5)',
              color: 'white',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '50%',
              width: '60px',
              height: '60px',
              fontSize: '24px',
              cursor: 'pointer',
              zIndex: 100,
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)';
              e.currentTarget.style.borderColor = 'white';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.5)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            ←
          </button>

          <button
            className="navButton rightNavButton"
            onClick={handleNextSlide}
            style={{
              position: 'absolute',
              right: '20px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'rgba(0, 0, 0, 0.5)',
              color: 'white',
              border: '2px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '50%',
              width: '60px',
              height: '60px',
              fontSize: '24px',
              cursor: 'pointer',
              zIndex: 100,
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)';
              e.currentTarget.style.borderColor = 'white';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.5)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
            }}
          >
            →
          </button>
        </div>

        {/* Подсказки */}
        {(showControls || !isFullscreen) && (
          <div className="hints">
            <div className="hint">
              <span className="hintKey">←</span>
              <span className="hintText">Предыдущий</span>
            </div>
            <div className="hint">
              <span className="hintKey">→</span>
              <span className="hintText">Следующий</span>
            </div>
            <div className="hint">
              <span className="hintKey">F</span>
              <span className="hintText">Полный экран</span>
            </div>
            <div className="hint">
              <span className="hintKey">ESC</span>
              <span className="hintText">Выход</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlayerScreen;