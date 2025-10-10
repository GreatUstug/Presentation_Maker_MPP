import SlidesViewer from './SlidesViewer.tsx'
import CurrentSlide from './CurrentSlide.tsx'
import styles from './styles/BodyPresentationMaker.module.css'



function BodyPresentationMaker() {
  return (
    <div className={styles.body}>
      <SlidesViewer></SlidesViewer>
      <CurrentSlide></CurrentSlide>
    </div>
  )
}

export default BodyPresentationMaker