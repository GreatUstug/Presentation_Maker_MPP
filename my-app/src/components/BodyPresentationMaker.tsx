import SlidesViewer from './SlidesViewer.tsx'
import CurrentSlide from './CurrentSlide.tsx'
import styles from './styles/BodyPresentationMaker.module.css'
import type { Slide } from "../types/slides";

const now = Date.now();

const Slides: Slide[] = [
  {
    id: "slide-1",
    background: {
      type: "color",
      value: "#e6f7ff",
    },
    elements: [
      {
        id: "text-1",
        type: "text",
        content: "Кликни на этот текст!",
        fontFamily: "Arial",
        fontSize: 20,
        color: "#000000",
        x: 100,
        y: 80,
        width: 300,
        height: 50,
        date_created: now,
        date_updated: now,
      },
      {
        id: "img-1",
        type: "image",
        url: 'https://stock.adobe.com/ua/collections/qYJ3j5O3Zoos49d1c0qp80fAfk0H3dbc',
        source: "external",
        x: 450,
        y: 1000,
        width: 120,
        height: 120,
        date_created: now,
        date_updated: now,
      },
    ],
    date_created: now,
    date_updated: now,
  },
  {
    id: "slide-2",
    background: {
      type: "color",
      value: "#e6f7ff",
    },
    elements: [
      {
        id: "text-1",
        type: "text",
        content: "Кликни на этот текст!",
        fontFamily: "Arial",
        fontSize: 20,
        color: "#000000",
        x: 100,
        y: 80,
        width: 300,
        height: 50,
        date_created: now,
        date_updated: now,
      },
      {
        id: "img-1",
        type: "image",
        url: 'https://yandex.ru/images/search?family=yes&from=tabbar&img_url=https%3A%2F%2Fcs13.pikabu.ru%2Fpost_img%2F2023%2F08%2F09%2F1%2Fog_og_1691535385231484884.jpg&lr=41&pos=21&rpt=simage&text=url%20kitten%20photo',
        source: "external",
        x: 450,
        y: 1000,
        width: 120,
        height: 120,
        date_created: now,
        date_updated: now,
      },
    ],
    date_created: now,
    date_updated: now,
  },
];

function BodyPresentationMaker() {
  return (
    <div className={styles.body}>
      <SlidesViewer slides={Slides} />
      <CurrentSlide slide={Slides[0]}></CurrentSlide>
    </div>
  )
}

export default BodyPresentationMaker