import styles from './CurrentSlide.module.css';
import type { Slide } from '../../types/slides.ts';
import SlideShow from '../SlideShow/SlideShow.tsx';

interface CurrSlideProps {
  slide: Slide;
  onElementSelect: (elementId: string, isMultiSelect?: boolean) => void;
  onElementMove: (elementId: string, newX: number, newY: number) => void;
  selectedElementIds: string[];
  onElementResize?: (elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => void;
}

function CurrentSlide({ slide, onElementSelect, onElementMove, selectedElementIds, onElementResize }: CurrSlideProps) {
  return (
    <div className={styles.currSlide}>
      <SlideShow
        slide={slide}
        onElementSelect={onElementSelect}
        onElementMove={onElementMove}
        selectedElementIds={selectedElementIds}
        onElementResize={onElementResize}
      />
    </div>
  );
}

export default CurrentSlide;