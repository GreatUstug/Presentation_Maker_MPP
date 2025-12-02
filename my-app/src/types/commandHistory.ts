interface Command {
  type: string;
  payload: any;
  timestamp: number;
  context?: {
    slideId?: string;
    elementIds?: string[];
    slideIds?: string[];
    currentIndex?: number;
  };
}

interface CommandHistory {
  past: Command[];
  future: Command[];
}

export type { CommandHistory, Command };