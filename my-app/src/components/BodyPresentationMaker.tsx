import SlidesViewer from './SlidesViewer.tsx'
import CurrentSlide from './CurrentSlide.tsx'
import styles from './styles/BodyPresentationMaker.module.css'
import type {Slide} from "../types/slides.ts";


interface BodyProps{
  Slides: Slide[];
  CurrentIndex: number;
  onSelectSlide: (index: number) => void;
}

function BodyPresentationMaker({Slides, CurrentIndex, onSelectSlide}: BodyProps) {
  const currentSlide = Slides[CurrentIndex];
  return (
    <div className={styles.body}>
      <SlidesViewer slides={Slides} currentIndex={CurrentIndex} onSelectSlide={onSelectSlide} />
      <CurrentSlide slide={currentSlide} />
    </div>
  )
}

export default BodyPresentationMaker