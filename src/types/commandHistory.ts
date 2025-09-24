type Command = {
  type: string;
  payload: any;
  timestamp: number;
};

type CommandHistory = {
  past: Command[];
  future: Command[];
};

export type { CommandHistory, Command };
