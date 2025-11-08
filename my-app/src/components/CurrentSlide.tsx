// CurrentSlide.tsx
import styles from './styles/CurrentSlide.module.css';
import type { Slide } from '../types/slides.ts';
import SlideShow from './SlideShow.tsx';

interface CurrSlideProps {
  slide: Slide;
  onElementSelect: (elementId: string) => void;
  onElementMove: (elementId: string, newX: number, newY: number) => void; // Добавьте этот пропс
}

function CurrentSlide({ slide, onElementSelect, onElementMove }: CurrSlideProps) {
  return (
    <div className={styles.currSlide}>
      <SlideShow
        slide={slide}
        onElementSelect={onElementSelect}
        onElementMove={onElementMove} // Передаем обработчик
      />
    </div>
  );
}

export default CurrentSlide;