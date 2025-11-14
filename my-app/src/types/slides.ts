import type { SlideElement, Background} from "./slideContent.ts";

type Slides = Slide[];

type Slide = {
  id: string;
  background: Background;
  elements: SlideElement[];
  date_created: number;
  date_updated: number;
};

export interface SlideSelection {
  slideIds: string[];
  startIndex: number;
}

export interface SlideSelection {
  slideIds: string[];
  startIndex: number;
}

export type {Slides, Slide}
