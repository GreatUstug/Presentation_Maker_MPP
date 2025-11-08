// BodyPresentationMaker.tsx
import SlidesViewer from './SlidesViewer.tsx'
import CurrentSlide from './CurrentSlide.tsx'
import styles from './styles/BodyPresentationMaker.module.css'
import type {Slide, Slides, SlideSelection} from "../types/slides.ts";

interface BodyProps{
  Slides: Slides;
  CurrentIndex: number;
  onSelectSlide: (index: number, isMultiSelect?: boolean) => void;
  onElementSelect: (elementId: string) => void;
  onElementMove: (elementId: string, newX: number, newY: number) => void; // Добавьте этот пропс
  onSlideOrderChange: (newSlides: Slides) => void;
  slideSelection: SlideSelection;
}

function BodyPresentationMaker({
                                 Slides,
                                 CurrentIndex,
                                 onSelectSlide,
                                 onElementSelect,
                                 onElementMove, // Получаем пропс
                                 onSlideOrderChange,
                                 slideSelection
                               }: BodyProps) {
  const currentSlide = Slides[CurrentIndex];
  return (
    <div className={styles.body}>
      <SlidesViewer
        slides={Slides}
        currentIndex={CurrentIndex}
        onSelectSlide={onSelectSlide}
        onSlideOrderChange={onSlideOrderChange}
        slideSelection={slideSelection}
      />
      <CurrentSlide
        slide={currentSlide}
        onElementSelect={onElementSelect}
        onElementMove={onElementMove} // Передаем обработчик
      />
    </div>
  )
}

export default BodyPresentationMaker