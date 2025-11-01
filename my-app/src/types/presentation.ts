import type { CommandHistory } from "./commandHistory.ts";
import type { Slide } from "./slides.ts";
import type { SelectedContent } from "./selectedContent.ts";


export type Presentation = {
  id: string;
  title: string;
  slides: Slide[];
  history: CommandHistory;
  currentIndex: number;
  selectedContent: SelectedContent;
  date_created: number;
  date_updated: number;
};
