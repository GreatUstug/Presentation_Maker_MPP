import SlidesViewer from './SlidesViewer.tsx'
import CurrentSlide from './CurrentSlide.tsx'
import styles from './styles/BodyPresentationMaker.module.css'
import type {Slide} from "../types/slides.ts";


interface BodyProps{
  Slides: Slide[];
  CurrentIndex: number;
  onSelectSlide: (index: number) => void;
  onElementSelect: (elementId: string) => void;
}

function BodyPresentationMaker({Slides, CurrentIndex, onSelectSlide, onElementSelect}: BodyProps) {
  const currentSlide = Slides[CurrentIndex];
  return (
    <div className={styles.body}>
      <SlidesViewer slides={Slides} currentIndex={CurrentIndex} onSelectSlide={onSelectSlide} onSlideOrderChange={onElementSelect} />
      <CurrentSlide slide={currentSlide} onElementSelect = {onElementSelect} />
    </div>
  )
}

export default BodyPresentationMaker