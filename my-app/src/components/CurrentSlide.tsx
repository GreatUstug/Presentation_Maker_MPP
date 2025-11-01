// CurrentSlide.tsx
import styles from './styles/CurrentSlide.module.css';
import type { Slide } from '../types/slides.ts';
import SlideShow from './SlideShow.tsx';
// import Low from './Low.tsx';

interface CurrSlideProps {
  slide: Slide;
  onElementSelect: (elementId: string) => void;
}


function CurrentSlide({ slide, onElementSelect }: CurrSlideProps) {
  return (
    <div className={styles.currSlide}>
      <SlideShow slide={slide}  onElementSelect={onElementSelect}/>
      {/*<Low />*/}
    </div>
  );
}

export default CurrentSlide;