import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from '../../hooks/theme/useTranslation.tsx'; // Добавить
import type { RootState } from '../../store/';
import './PlayerScreen.css';

const PlayerScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { presentationId } = useParams<{ presentationId?: string }>();
  const { t } = useTranslation(); // Добавить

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
            <h2>{t('app.loading')}</h2> {/* Изменить */}
            <p>{t('player.pleaseWait')}</p> {/* Добавить перевод */}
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
            <h2>{t('errors.noSlides')}</h2> {/* Изменить */}
            <p>{t('player.createSlidesFirst')}</p> {/* Добавить перевод */}
            <button
              onClick={handleClose}
              className="closeButton"
            >
              {t('player.backToEditor')} {/* Добавить перевод */}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentSlide = slides[currentSlideIndex] || {};
  const elements = currentSlide?.elements || [];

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
          {element.content || t('player.textPlaceholder')} {/* Добавить перевод */}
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
                overflow: 'hidden'
              }}
            >
              {elements.map(renderElement)}
            </div>
          </div>
        </div>

        <div className="navigationButtons">
          <button
            className="navButton leftNavButton"
            onClick={handlePrevSlide}
            title={t('player.previousSlide')} /* Добавить перевод */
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
              justifyContent: 'center',
              opacity: 0.7
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)';
              e.currentTarget.style.borderColor = 'white';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
              e.currentTarget.style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.5)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
              e.currentTarget.style.opacity = '0.7';
            }}
          >
            ←
          </button>

          <button
            className="navButton rightNavButton"
            onClick={handleNextSlide}
            title={t('player.nextSlide')} /* Добавить перевод */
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
              justifyContent: 'center',
              opacity: 0.7
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)';
              e.currentTarget.style.borderColor = 'white';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
              e.currentTarget.style.opacity = '1';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.5)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
              e.currentTarget.style.opacity = '0.7';
            }}
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
};

export default PlayerScreen;