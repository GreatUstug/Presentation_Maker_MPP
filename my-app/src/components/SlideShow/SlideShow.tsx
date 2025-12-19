import styles from "./SlideShow.module.css";
import SlideRenderer from '../SlideRenderer/SlideRenderer';
import { useAppSelector } from '../../store/hooks';

function SlideShow() {
  // Получаем состояние из Redux
  const slidesState = useAppSelector((state) => state.slides);
  const presentationState = useAppSelector((state) => state.presentation);
  const elementsState = useAppSelector((state) => state.elements);

  // Получаем текущий слайд
  const currentSlideId = presentationState.currentSlideId;
  const currentSlide = slidesState.slides.find(s => s.id === currentSlideId);
  const currentSlideElements = currentSlideId ? elementsState.elementsBySlide[currentSlideId] || [] : [];

  const slide = currentSlide ? {
    ...currentSlide,
    elements: currentSlideElements
  } : null;

  if (!slide) {
    return null;
  }

  return (
    <div className={styles.SlideShowContainer}>
      <SlideRenderer
        slide={slide}
        scale={1}
        interactive={true}
        className={styles.SlideShow}
      />
    </div>
  );
}

export default SlideShow;