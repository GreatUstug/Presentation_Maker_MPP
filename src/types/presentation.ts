import { CommandHistory } from "./commandHistory";
import { Slide } from "./slides";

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
