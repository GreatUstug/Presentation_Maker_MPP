import { CommandHistory } from "./commandHistory.ts";
import { Slide } from "./slides.ts";

type Presentation = {
  id: string;
  title: string;
  slides: Slide[];
  history: CommandHistory;
  currentIndex: number;
  date_created: number;
  date_updated: number;
};

export { Presentation };
