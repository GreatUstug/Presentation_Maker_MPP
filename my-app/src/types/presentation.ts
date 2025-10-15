import type { CommandHistory } from "./commandHistory.ts";
import type { Slide } from "./slides.ts";

export type Presentation = {
  id: string;
  title: string;
  slides: Slide[];
  history: CommandHistory;
  currentIndex: number;
  date_created: number;
  date_updated: number;
};
