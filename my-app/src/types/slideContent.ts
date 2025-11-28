type BackgroundColor = {
  type: "color";
  value: string;
};

type BackgroundImage = {
  type: "image";
  url: string;
  source: "local" | "external";
};

type BackgroundGradient = {
  type: "gradient";
  colors: string[];
  direction: "horizontal" | "vertical" | "radial";
};

type Background = BackgroundColor | BackgroundImage | BackgroundGradient | null;

export type TextElement = {
  id: string;
  type: "text";
  content: string;
  fontFamily: string;
  fontSize: number;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
  date_created: number;
  date_updated: number;
};

export type ImageElement = {
  id: string;
  type: "image";
  url: string;
  source: "local" | "external" | "storage";
  x: number;
  y: number;
  width: number;
  height: number;
  date_created: number;
  date_updated: number;
};

export interface DragState {
  startX: number;
  startY: number;
  elementPositions: Map<string, { startX: number; startY: number }>;
}

type SlideElement = { x: number } & (TextElement | ImageElement);

export type {SlideElement, Background};
