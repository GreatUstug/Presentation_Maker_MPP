import type { Slide } from "../types/slides.ts";
import type { Background } from "../types/slideContent.ts";
import type { Command } from "../types/commandHistory.ts";

export const updateSlideBackgroundToColor = (
  slide: Slide,
  color: string,
): { updatedSlide: Slide; command: Command } => {
  const newBackground: Background = { type: "color", value: color };

  const updatedSlide: Slide = {
    ...slide,
    background: newBackground,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "UpdateSlideBackground",
    payload: {
      slideId: slide.id,
      oldBackground: slide.background,
      newBackground,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};

export const updateSlideBackgroundToImage = (
  slide: Slide,
  url: string,
  source: "local" | "external" = "local",
): { updatedSlide: Slide; command: Command } => {
  const newBackground: Background = { type: "image", url, source };

  const updatedSlide: Slide = {
    ...slide,
    background: newBackground,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "UpdateSlideBackground",
    payload: {
      slideId: slide.id,
      oldBackground: slide.background,
      newBackground,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};

export const updateSlideBackgroundToGradient = (
  slide: Slide,
  colors: string[],
  direction: "horizontal" | "vertical" | "radial" = "vertical",
): { updatedSlide: Slide; command: Command } => {
  const newBackground: Background = { type: "gradient", colors, direction };

  const updatedSlide: Slide = {
    ...slide,
    background: newBackground,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "UpdateSlideBackground",
    payload: {
      slideId: slide.id,
      oldBackground: slide.background,
      newBackground,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};

export const clearSlideBackground = (
  slide: Slide,
): { updatedSlide: Slide; command: Command } => {
  const updatedSlide: Slide = {
    ...slide,
    background: null,
    date_updated: Date.now(),
  };

  const command: Command = {
    type: "UpdateSlideBackground",
    payload: {
      slideId: slide.id,
      oldBackground: slide.background,
      newBackground: null,
    },
    timestamp: Date.now(),
  };

  return { updatedSlide, command };
};