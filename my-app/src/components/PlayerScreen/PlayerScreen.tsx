import React, { useState, useEffect, useCallback, useRef } from 'react';
import SlideRenderer from '../SlideRenderer/SlideRenderer';
import styles from './PlayerScreen.module.css';

interface PlayerScreenProps {
  presentation: any;
  onClose: () => void;
}

function PlayerScreen({ presentation, onClose }: PlayerScreenProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev' | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const slides = presentation?.slides || [];

  useEffect(() => {
    console.log('PlayerScreen presentation:', {
      slidesCount: slides.length,
      slides: slides.map((s: any, i: number) => ({
        index: i,
        id: s.id,
        elementsCount: s.elements?.length || 0,
        hasBackground: !!s.background
      }))
    });
  }, [slides]);

  const safeIndex = slides.length > 0
    ? Math.max(0, Math.min(currentSlideIndex, slides.length - 1))
    : 0;

  const currentSlide = slides[safeIndex] || null;

  // Функция для перехода в полноэкранный режим
  const enterFullscreen = useCallback(() => {
    const elem = containerRef.current;
    if (!elem) return;

    if (elem.requestFullscreen) {
      elem.requestFullscreen();
    } else if ((elem as any).webkitRequestFullscreen) { /* Safari */
      (elem as any).webkitRequestFullscreen();
    } else if ((elem as any).msRequestFullscreen) { /* IE/Edge */
      (elem as any).msRequestFullscreen();
    }
    setIsFullscreen(true);
  }, []);

  // Выйти из полноэкранного режима
  const exitFullscreen = useCallback(() => {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if ((document as any).webkitExitFullscreen) { /* Safari */
      (document as any).webkitExitFullscreen();
    } else if ((document as any).msExitFullscreen) { /* IE/Edge */
      (document as any).msExitFullscreen();
    }
    setIsFullscreen(false);
  }, []);

  const goToNextSlide = useCallback(() => {
    if (slides.length === 0) return;

    setSlideDirection('next');
    setCurrentSlideIndex((prev) => {
      if (prev < slides.length - 1) {
        return prev + 1;
      } else {
        return 0; // Циклический переход
      }
    });

    setTimeout(() => {
      setSlideDirection(null);
    }, 300);
  }, [slides.length]);

  const goToPrevSlide = useCallback(() => {
    if (slides.length === 0) return;

    setSlideDirection('prev');
    setCurrentSlideIndex((prev) => {
      if (prev > 0) {
        return prev - 1;
      } else {
        return slides.length - 1; // Циклический переход
      }
    });

    setTimeout(() => {
      setSlideDirection(null);
    }, 300);
  }, [slides.length]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      if (isFullscreen) {
        exitFullscreen();
      } else {
        onClose();
      }
      return;
    }

    switch (e.key) {
      case 'ArrowRight':
      case 'PageDown':
      case ' ':
      case 'Enter':
        e.preventDefault();
        goToNextSlide();
        break;
      case 'ArrowLeft':
      case 'PageUp':
        e.preventDefault();
        goToPrevSlide();
        break;
      case 'f':
      case 'F':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          if (isFullscreen) {
            exitFullscreen();
          } else {
            enterFullscreen();
          }
        }
        break;
    }
  }, [goToNextSlide, goToPrevSlide, onClose, isFullscreen, enterFullscreen, exitFullscreen]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;

    if (target.closest(`.${styles.closeButton}`) ||
      target.closest(`.${styles.fullscreenButton}`)) {
      return;
    }

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const clickPosition = x / rect.width;

    if (clickPosition > 0.5) {
      goToNextSlide();
    } else {
      goToPrevSlide();
    }
  }, [goToNextSlide, goToPrevSlide]);

  // Обработчик изменения полноэкранного режима
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [handleKeyDown]);

  if (slides.length === 0) {
    return (
      <div className={styles.overlay} ref={containerRef}>
        <div className={styles.modal}>
          <div className={styles.emptyState}>
            <h2>Нет слайдов для показа</h2>
            <p>Создайте слайды в редакторе, чтобы посмотреть презентацию</p>
            <button
              className={styles.closeButton}
              onClick={onClose}
            >
              Вернуться в редактор
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentSlide) {
    return (
      <div className={styles.overlay} ref={containerRef}>
        <div className={styles.modal}>
          <div className={styles.emptyState}>
            <h2>Слайд не найден</h2>
            <p>Слайд с индексом {safeIndex + 1} не существует</p>
            <button
              className={styles.closeButton}
              onClick={onClose}
            >
              Вернуться в редактор
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.overlay} onClick={handleClick} ref={containerRef}>
      <div className={`${styles.modal} ${styles.fullscreen}`}>
        {/* Кнопка закрытия */}
        <button
          className={styles.closeButton}
          onClick={onClose}
          title="Закрыть (Esc)"
        >
          ×
        </button>

        <button
          className={`${styles.fullscreenButton} ${styles.controlButton}`}
          onClick={isFullscreen ? exitFullscreen : enterFullscreen}
          title={isFullscreen ? "Выйти из полноэкранного режима (Esc)" : "Полноэкранный режим (Ctrl+F)"}
        >
          {isFullscreen ? "⤓" : "⤢"}
        </button>

        {/* Счетчик слайдов */}
        <div className={styles.slideCounter}>
          {safeIndex + 1} / {slides.length}
        </div>

        {/* Основная область со слайдом */}
        <div className={styles.slideArea}>
          <div className={`${styles.slideWrapper} ${
            slideDirection === 'next' ? styles.slideNext :
              slideDirection === 'prev' ? styles.slidePrev : ''
          }`}>
            <SlideRenderer
              slide={currentSlide}
              scale={isFullscreen ? calculateOptimalScale() : 1}
              interactive={false}
              showSlideNumber={false}
              slideIndex={safeIndex}
            />
          </div>
        </div>

        {/* Минимальные подсказки */}
        <div className={styles.hints}>
          <div className={styles.hint}>
            <span className={styles.hintKey}>← →</span>
            <span className={styles.hintText}>Переключение</span>
          </div>
          <div className={styles.hint}>
            <span className={styles.hintKey}>Пробел</span>
            <span className={styles.hintText}>Следующий</span>
          </div>
          <div className={styles.hint}>
            <span className={styles.hintKey}>ESC</span>
            <span className={styles.hintText}>Выход</span>
          </div>
        </div>
      </div>
    </div>
  );

  // Функция для расчета оптимального масштаба в полноэкранном режиме
  function calculateOptimalScale(): number {
    const slideAspectRatio = 800 / 600; // 4:3
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    const screenAspectRatio = screenWidth / screenHeight;

    if (screenAspectRatio > slideAspectRatio) {
      // Широкий экран - ограничиваем по высоте
      return screenHeight * 0.9 / 600;
    } else {
      // Высокий экран - ограничиваем по ширине
      return screenWidth * 0.9 / 800;
    }
  }
}

export default PlayerScreen;