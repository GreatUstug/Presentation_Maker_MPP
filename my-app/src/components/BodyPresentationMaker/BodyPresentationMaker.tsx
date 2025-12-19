import SlidesViewer from '../SlidesViewer/SlidesViewer.tsx';
import CurrentSlide from '../CurrentSlide/CurrentSlide.tsx';
import styles from './BodyPresentationMaker.module.css';

function BodyPresentationMaker() {
  return (
    <div className={styles.body}>
      <SlidesViewer />
      <CurrentSlide />
    </div>
  );
}

export default BodyPresentationMaker;