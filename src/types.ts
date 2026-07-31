export type LayerBase = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  opacity: number;
  locked: boolean;
  visible: boolean;
};

export type TextLayer = LayerBase & {
  type: "text";
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  italic: boolean;
  underline: boolean;
  color: string;
  align: "left" | "center" | "right";
  lineHeight: number;
  letterSpacing: number;
};

export type ImageLayer = LayerBase & {
  type: "image";
  src: string;
  originalSrc: string;
  bgRemoved: boolean;
  crop: { x: number; y: number; width: number; height: number } | null;
};

export type ShapeKind =
  | "rect"
  | "ellipse"
  | "line"
  | "brand-underline"
  | "brand-monogram"
  | "icon-arrow"
  | "icon-check"
  | "icon-star"
  | "icon-circle";

export type ShapeLayer = LayerBase & {
  type: "shape";
  shapeType: ShapeKind;
  fill: string;
  stroke: string;
  strokeWidth: number;
};

export type Layer = TextLayer | ImageLayer | ShapeLayer;

export type SlideBackground =
  | { type: "color"; value: string }
  | { type: "image"; value: string };

export type Slide = {
  id: string;
  background: SlideBackground;
  layers: Layer[];
};

export type CanvasSize = { width: number; height: number };

export const CANVAS_SIZES: Record<string, CanvasSize> = {
  "4:5": { width: 1080, height: 1350 },
  "1:1": { width: 1080, height: 1080 },
};

export type Project = {
  id: string;
  name: string;
  canvasSize: CanvasSize;
  slides: Slide[];
};

export const BRAND_PALETTE = {
  cream: "#F4EFE8",
  graphite: "#1F1D1B",
  bordeaux: "#7E2F35",
  taupe: "#D8CFC2",
} as const;
