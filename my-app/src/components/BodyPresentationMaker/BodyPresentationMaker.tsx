// BodyPresentationMaker.tsx
import SlidesViewer from '../SlidesViewer/SlidesViewer.tsx'
import CurrentSlide from '../CurrentSlide/CurrentSlide.tsx'
import styles from './BodyPresentationMaker.module.css'
import type {Slides, SlideSelection} from "../../types/slides.ts";

interface BodyProps{
  Slides: Slides;
  CurrentIndex: number;
  onSelectSlide: (index: number, isMultiSelect?: boolean) => void;
  onElementSelect: (elementId: string, isMultiSelect?: boolean) => void;
  onElementMove: (elementId: string, newX: number, newY: number) => void;
  onSlideOrderChange: (newSlides: Slides) => void;
  slideSelection: SlideSelection;
  selectedElementIds: string[];
  onElementResize?: (elementId: string, newX: number, newY: number, newWidth: number, newHeight: number) => void;
}

function BodyPresentationMaker({
                                 Slides,
                                 CurrentIndex,
                                 onSelectSlide,
                                 onElementSelect,
                                 onElementMove,
                                 onSlideOrderChange,
                                 slideSelection,
                                 selectedElementIds,
                                 onElementResize,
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
        onElementMove={onElementMove}
        selectedElementIds={selectedElementIds}
        onElementResize={onElementResize}
      />
    </div>
  )
}

export default BodyPresentationMaker