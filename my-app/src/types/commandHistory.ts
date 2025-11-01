type Command = {
  type: string;
  payload: string[];
  timestamp: number;
};

type CommandHistory = {
  past: Command[];
  future: Command[];
};

export type { CommandHistory, Command };
