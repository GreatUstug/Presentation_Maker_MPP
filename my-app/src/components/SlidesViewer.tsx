import styles from './styles/SlidesViewer.module.css'
import ViewerSlideShow from './ViewerSlideShow.tsx';
import type {Slide, Slides} from "../types/slides.ts";

interface SlidesViewerProps {
  slides: Slides;
}

function SlidesViewer({ slides }: SlidesViewerProps) {
  return (
    <div className={styles.SlidesViewer}>
      {slides.map((slide: Slide, index) => (
      <ViewerSlideShow
        key = {slide.id}
        slide ={slide}
        index = {index}
      />
      ))}
    </div>
  )
}

export default SlidesViewer