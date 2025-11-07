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
  onSlideOrderChange: (newSlides: Slides) => void;
  slideSelection: SlideSelection;
}

function BodyPresentationMaker({
                                 Slides,
                                 CurrentIndex,
                                 onSelectSlide,
                                 onElementSelect,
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
      <CurrentSlide slide={currentSlide} onElementSelect={onElementSelect} />
    </div>
  )
}

export default BodyPresentationMaker