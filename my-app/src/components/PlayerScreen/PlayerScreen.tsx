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

  // Проверяем, что presentation существует и имеет слайды
  const slides = presentation?.slides || [];

  // Отладочная информация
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

  // Проверяем индекс
  const safeIndex = slides.length > 0
    ? Math.max(0, Math.min(currentSlideIndex, slides.length - 1))
    : 0;

  const currentSlide = slides[safeIndex] || null;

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

    // Сбрасываем направление анимации через короткое время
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

    // Сбрасываем направление анимации
    setTimeout(() => {
      setSlideDirection(null);
    }, 300);
  }, [slides.length]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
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
    }
  }, [goToNextSlide, goToPrevSlide, onClose]);

  const handleClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;

    // Если кликнули по кнопке закрытия - выходим
    if (target.closest(`.${styles.closeButton}`)) {
      return;
    }

    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const clickPosition = x / rect.width;

    // Клик в правой части слайда - следующий слайд
    if (clickPosition > 0.5) {
      goToNextSlide();
    } else {
      // Клик в левой части слайда - предыдущий слайд
      goToPrevSlide();
    }
  }, [goToNextSlide, goToPrevSlide]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    // Блокируем прокрутку страницы
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [handleKeyDown]);

  // Если нет слайдов, показываем сообщение
  if (slides.length === 0) {
    return (
      <div className={styles.overlay}>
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
      <div className={styles.overlay}>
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
              scale={1}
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
}

export default PlayerScreen;