import type { Slide } from "./slides";
import type { HistoryState } from "./commandHistory";
import type { SelectedContent } from "./selection";

export interface Presentation {
  id: string;
  title: string;
  slides: Slide[];
  history: HistoryState;
  currentIndex: number;
  selectedContent: SelectedContent;
  user_id?: string; // Добавлено поле
  date_created: number;
  date_updated: number;
}