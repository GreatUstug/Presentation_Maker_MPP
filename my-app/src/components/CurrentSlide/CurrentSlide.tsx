import styles from './CurrentSlide.module.css';
import SlideShow from '../SlideShow/SlideShow.tsx';

function CurrentSlide() {
  return (
    <div className={styles.currSlide}>
      <SlideShow />
    </div>
  );
}

export default CurrentSlide;