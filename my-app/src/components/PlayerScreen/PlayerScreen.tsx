import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from '../../hooks/theme/useTranslation.tsx';
import type { RootState } from '../../store/';
import './PlayerScreen.css';
import {
  deserializeRichText,
  safeRenderHtml
} from '../../utils/htmlContentUtils';

const PlayerScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { presentationId } = useParams<{ presentationId?: string }>();
  const { t } = useTranslation();

  const presentationState = useSelector((state: RootState) => state.presentation);
  const slidesState = useSelector((state: RootState) => state.slides);
  const elementsState = useSelector((state: RootState) => state.elements);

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
  const [slideAnimation, setSlideAnimation] = useState<'next' | 'prev' | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [scale, setScale] = useState(1);
  const [contentScale, setContentScale] = useState(1.6); // 1280/800 = 1.6

  useEffect(() => {
    if (slides.length > 0) {
      let initialIndex = 0;
      const queryParams = new URLSearchParams(location.search);
      const slideIdFromUrl = queryParams.get('slide');

      if (slideIdFromUrl) {
        const index = slides.findIndex(slide => slide.id === slideIdFromUrl);
        if (index !== -1) {
          initialIndex = index;
        }
      } else if (presentationState.currentSlideId) {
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
  }, [slides, presentationState.currentSlideId, location.search]);

  // Рассчитываем масштаб для адаптивного отображения
  useEffect(() => {
    const updateScale = () => {
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      // Размер слайда в плеере (1280x720)
      const slideWidth = 1280;
      const slideHeight = 720;

      // Оставляем отступы для навигации и счетчика
      const maxWidth = windowWidth - 200;
      const maxHeight = windowHeight - 200;

      const widthScale = maxWidth / slideWidth;
      const heightScale = maxHeight / slideHeight;

      // Используем меньший масштаб, чтобы слайд поместился
      const newScale = Math.min(widthScale, heightScale, 1);

      setScale(newScale);
    };

    updateScale();
    window.addEventListener('resize', updateScale);

    return () => {
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  useEffect(() => {
    if (slides.length > 0 && currentSlideIndex >= 0 && currentSlideIndex < slides.length) {
      const currentSlideId = slides[currentSlideIndex].id;
      const currentUrl = window.location.pathname;
      const queryParams = new URLSearchParams(location.search);
      queryParams.set('slide', currentSlideId);
      const newUrl = `${currentUrl}?${queryParams.toString()}`;
      window.history.replaceState(null, '', newUrl);
    }
  }, [currentSlideIndex, slides, location.pathname, location.search]);

  const handleClose = useCallback(() => {
    navigate('/editor');
  }, [navigate]);

  const handleNextSlide = useCallback(() => {
    if (slides.length === 0) return;

    setSlideAnimation('next');
    if (currentSlideIndex === slides.length - 1) {
      setCurrentSlideIndex(0);
    } else {
      setCurrentSlideIndex(prev => prev + 1);
    }

    setTimeout(() => {
      setSlideAnimation(null);
    }, 300);
  }, [currentSlideIndex, slides.length]);

  const handlePrevSlide = useCallback(() => {
    if (slides.length === 0) return;

    setSlideAnimation('prev');
    if (currentSlideIndex === 0) {
      setCurrentSlideIndex(slides.length - 1);
    } else {
      setCurrentSlideIndex(prev => prev - 1);
    }

    setTimeout(() => {
      setSlideAnimation(null);
    }, 300);
  }, [currentSlideIndex, slides.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          handleClose();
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
  }, [handleClose, handleNextSlide, handlePrevSlide, slides.length]);

  if (isLoading) {
    return (
      <div className="overlay">
        <div className="modal">
          <div className="loadingState">
            <div className="spinner"></div>
            <h2>{t('app.loading')}</h2>
            <p>{t('player.pleaseWait')}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!slides || slides.length === 0) {
    return (
      <div className="overlay">
        <div className="modal">
          <div className="emptyState">
            <h2>{t('errors.noSlides')}</h2>
            <p>{t('player.createSlidesFirst')}</p>
            <button
              onClick={handleClose}
              className="closeButton"
            >
              {t('player.backToEditor')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentSlide = slides[currentSlideIndex] || {};
  const elements = currentSlide?.elements || [];

  // Функция для масштабирования координат и размеров элементов
  const scaleElement = (value: number, isYCoord: boolean = false) => {
    // Масштабируем для размера 1280x720 относительно 800x600
    const scaleX = 1280 / 800; // 1.6 для ширины и X координат
    const scaleY = 720 / 600; // 1.2 для высоты и Y координат

    if (isYCoord) {
      // Для Y координат используем scaleY
      return Math.round(value * scaleY);
    }

    // Для X координат и размеров используем scaleX
    return Math.round(value * scaleX);
  };

  const scaleFontSize = (value: number) => {
    // Для шрифта используем среднее значение
    const scaleX = 1280 / 800; // 1.6
    const scaleY = 720 / 600; // 1.2
    return Math.round(value * (scaleX + scaleY) / 2);
  };

  // Функция для рендеринга текста с поддержкой форматирования
  const renderTextElement = (element: any) => {
    const scaledX = scaleElement(element.x || 0);
    const scaledY = scaleElement(element.y || 0, true);
    const scaledWidth = scaleElement(element.width || 200);
    const scaledHeight = scaleElement(element.height || 200);
    const scaledFontSize = scaleFontSize(element.fontSize || 16);
    const scaledPadding = scaleElement(5);

    // Проверяем, не выходит ли элемент за границы слайда
    const maxX = 1280 - scaledWidth;
    const maxY = 720 - scaledHeight;
    const finalX = Math.min(scaledX, maxX);
    const finalY = Math.min(scaledY, maxY);

    // Проверяем наличие форматированного текста
    const hasRichText = element.richTextContent && element.richTextContent.trim() !== '';

    let textContent = element.content || t('player.textPlaceholder');
    let richHtml = null;

    if (hasRichText) {
      try {
        const richContent = deserializeRichText(element.richTextContent);
        if (richContent?.html) {
          richHtml = safeRenderHtml(richContent.html);
        }
      } catch (error) {
        console.error('Error rendering rich text in player:', error);
      }
    }

    const baseStyle = {
      position: 'absolute' as const,
      left: `${finalX}px`,
      top: `${finalY}px`,
      width: `${scaledWidth}px`,
      height: `${scaledHeight}px`,
      fontFamily: element.fontFamily || 'Arial, sans-serif',
      fontSize: `${scaledFontSize}px`,
      color: element.color || '#000000',
      overflow: 'visible',
      wordWrap: 'break-word',
      whiteSpace: 'pre-wrap',
      padding: `${scaledPadding}px`,
      boxSizing: 'border-box' as const,
      backgroundColor: element.backgroundColor || 'transparent',
      lineHeight: '1.2',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      textAlign: element.textAlign || 'left'
    };

    // Если есть форматированный текст, рендерим его с HTML
    if (richHtml) {
      return (
        <div
          className="player-text-element"
          style={baseStyle}
          dangerouslySetInnerHTML={{ __html: richHtml }}
        />
      );
    }

    // Иначе рендерим обычный текст
    return (
      <div
        className="player-text-element"
        style={baseStyle}
      >
        {textContent}
      </div>
    );
  };

  const renderElement = (element: any, index: number) => {
    if (!element) return null;
    const key = element.id || `element-${index}`;

    if (element.type === 'text') {
      return (
        <React.Fragment key={key}>
          {renderTextElement(element)}
        </React.Fragment>
      );
    } else if (element.type === 'image') {
      const scaledX = scaleElement(element.x || 0);
      const scaledY = scaleElement(element.y || 0, true);
      const scaledWidth = scaleElement(element.width || 200);
      const scaledHeight = scaleElement(element.height || 200);

      const maxX = 1280 - scaledWidth;
      const maxY = 720 - scaledHeight;
      const finalX = Math.min(scaledX, maxX);
      const finalY = Math.min(scaledY, maxY);

      return (
        <img
          key={key}
          src={element.url || ''}
          alt=""
          className="player-image-element"
          style={{
            position: 'absolute',
            left: `${finalX}px`,
            top: `${finalY}px`,
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
            objectFit: element.objectFit || 'contain',
            maxWidth: '100%',
            maxHeight: '100%'
          }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      );
    }

    return null;
  };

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
    <div className="overlay">
      <div className="modal">
        <button onClick={handleClose} className="closeButton">
          ×
        </button>

        <div className="slideCounter">
          {currentSlideIndex + 1} / {slides.length}
        </div>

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
                overflow: 'visible',
                transform: `scale(${scale})`,
                transformOrigin: 'center center'
              }}
            >
              {/* Внутренний контейнер для элементов */}
              <div
                style={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  overflow: 'hidden',
                  borderRadius: '8px'
                }}
              >
                {elements.map(renderElement)}
              </div>
            </div>
          </div>
        </div>

        <button
          className="navButton leftNavButton"
          onClick={handlePrevSlide}
          title={t('player.previousSlide')}
        >
          ←
        </button>

        <button
          className="navButton rightNavButton"
          onClick={handleNextSlide}
          title={t('player.nextSlide')}
        >
          →
        </button>
      </div>
    </div>
  );
};

export default PlayerScreen;