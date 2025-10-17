import styles from './styles/SlidesViewer.module.css'
import ViewerSlideShow from './ViewerSlideShow.tsx';
import type {Slide, Slides} from "../types/slides.ts";

interface SlidesViewerProps {
  slides: Slides;
  currentIndex: number;
  onSelectSlide: (index: number) => void;
}

function SlidesViewer({ slides , currentIndex, onSelectSlide}: SlidesViewerProps) {
  return (
    <div className={styles.SlidesViewer}>
      {slides.map((slide: Slide, index) => (
      <ViewerSlideShow
        key = {slide.id}
        slide ={slide}
        index = {index}
        currentIndex={currentIndex}
        onSelectSlide = {onSelectSlide}
      />
      ))}
    </div>
  )
}

export default SlidesViewer