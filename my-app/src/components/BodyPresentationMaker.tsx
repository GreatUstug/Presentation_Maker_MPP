// BodyPresentationMaker.tsx
import SlidesViewer from './SlidesViewer.tsx'
import CurrentSlide from './CurrentSlide.tsx'
import styles from './styles/BodyPresentationMaker.module.css'
import type {Slide, Slides} from "../types/slides.ts";

interface BodyProps{
  Slides: Slides;
  CurrentIndex: number;
  onSelectSlide: (index: number) => void;
  onElementSelect: (elementId: string) => void;
  onSlideOrderChange: (newSlides: Slides) => void;
}

function BodyPresentationMaker({Slides, CurrentIndex, onSelectSlide, onElementSelect, onSlideOrderChange}: BodyProps) {
  const currentSlide = Slides[CurrentIndex];
  return (
    <div className={styles.body}>
      <SlidesViewer
        slides={Slides}
        currentIndex={CurrentIndex}
        onSelectSlide={onSelectSlide}
        onSlideOrderChange={onSlideOrderChange}
      />
      <CurrentSlide slide={currentSlide} onElementSelect={onElementSelect} />
    </div>
  )
}

export default BodyPresentationMaker