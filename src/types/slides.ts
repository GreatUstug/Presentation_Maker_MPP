import { SlideElement, Background } from "./slideContent.ts";

// type Slides = Slide[];

type Slide = {
  id: string;
  background: Background;
  elements: SlideElement[];
  date_created: number;
  date_updated: number;
};

export type { Slide };
