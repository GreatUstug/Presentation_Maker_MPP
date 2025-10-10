import styles from './styles/CurrentSlide.module.css'
import SlideShow from './SlideShow.tsx'
import Low from './Low'

function CurrentSlide() {
  return (
    <div className={styles.currSlide}>
      <SlideShow />
      <Low />
    </div>
  )
}


export default CurrentSlide