import type { SlideElement, Background } from "./slideContent.ts";

interface Slide {
  id: string;
  background: Background;
  elements: SlideElement[];
  date_created: number;
  date_updated: number;
}

type Slides = Slide[];

interface SlideSelection {
  slideIds: string[];
  startIndex: number;
}

export type { Slides, Slide, SlideSelection };