import styles from './styles/SlidesViewer.module.css'
import ViewerSlideShow from './ViewerSlideShow.tsx';

function SlidesViewer() {
  return (
    <div className={styles.SlidesViewer}>
      <ViewerSlideShow></ViewerSlideShow>
      <ViewerSlideShow></ViewerSlideShow>
    </div>
  )
}

export default SlidesViewer