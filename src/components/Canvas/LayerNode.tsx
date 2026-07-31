import { Group, Text, Rect, Ellipse, Line, Image as KonvaImage, Star } from "react-konva";
import useImage from "use-image";
import Konva from "konva";
import type { Layer } from "../../types";
import { konvaFontStyle } from "../../lib/fonts";

type Props = {
  layer: Layer;
  onSelect: (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => void;
  onDragStart: () => void;
  onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
  onTransformStart: () => void;
  onTransformEnd: (e: Konva.KonvaEventObject<Event>) => void;
  registerRef: (node: Konva.Group | null) => void;
};

export function LayerNode({
  layer,
  onSelect,
  onDragStart,
  onDragMove,
  onDragEnd,
  onTransformStart,
  onTransformEnd,
  registerRef,
}: Props) {
  return (
    <Group
      ref={registerRef}
      id={layer.id}
      x={layer.x}
      y={layer.y}
      rotation={layer.rotation}
      opacity={layer.opacity}
      draggable={!layer.locked && layer.visible}
      listening={layer.visible}
      onClick={onSelect}
      onTap={onSelect}
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragEnd={onDragEnd}
      onTransformStart={onTransformStart}
      onTransformEnd={onTransformEnd}
    >
      {renderLayerContent(layer)}
    </Group>
  );
}

export function renderLayerContent(layer: Layer) {
  if (!layer.visible) return null;
  switch (layer.type) {
    case "text":
      return (
        <Text
          text={layer.text}
          width={layer.width}
          height={layer.height}
          fontFamily={layer.fontFamily}
          fontSize={layer.fontSize}
          fontStyle={konvaFontStyle(layer.fontWeight, layer.italic)}
          textDecoration={layer.underline ? "underline" : ""}
          fill={layer.color}
          align={layer.align}
          lineHeight={layer.lineHeight}
          letterSpacing={layer.letterSpacing}
          wrap="word"
        />
      );
    case "image":
      return <ImageContent src={layer.src} width={layer.width} height={layer.height} />;
    case "shape":
      return <ShapeContent layer={layer} />;
    default:
      return null;
  }
}

function ImageContent({ src, width, height }: { src: string; width: number; height: number }) {
  const [img] = useImage(src, "anonymous");
  if (!img) return null;
  return <KonvaImage image={img} width={width} height={height} />;
}

function ShapeContent({ layer }: { layer: Extract<Layer, { type: "shape" }> }) {
  const { shapeType, fill, stroke, strokeWidth, width, height } = layer;

  switch (shapeType) {
    case "rect":
      return (
        <Rect width={width} height={height} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      );
    case "ellipse":
      return (
        <Ellipse
          x={width / 2}
          y={height / 2}
          radiusX={width / 2}
          radiusY={height / 2}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case "line":
      return (
        <Line
          points={[0, height / 2, width, height / 2]}
          stroke={stroke}
          strokeWidth={strokeWidth}
          lineCap="round"
        />
      );
    case "brand-underline":
      return (
        <Line
          points={[0, height * 0.6, width * 0.33, height * 0.2, width * 0.66, height * 0.8, width, height * 0.4]}
          stroke="#7E2F35"
          strokeWidth={Math.max(2, height * 0.5)}
          lineCap="round"
          lineJoin="round"
          tension={0.5}
          bezier
        />
      );
    case "brand-monogram":
      return (
        <Text
          text="V."
          width={width}
          height={height}
          fontFamily="Playfair Display"
          fontStyle="italic"
          fontSize={height}
          fill={fill}
          align="center"
          verticalAlign="middle"
        />
      );
    case "icon-circle":
      return (
        <Ellipse
          x={width / 2}
          y={height / 2}
          radiusX={width / 2 - strokeWidth}
          radiusY={height / 2 - strokeWidth}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case "icon-check":
      return (
        <Line
          points={[width * 0.15, height * 0.55, width * 0.4, height * 0.8, width * 0.85, height * 0.2]}
          stroke={stroke}
          strokeWidth={strokeWidth}
          lineCap="round"
          lineJoin="round"
        />
      );
    case "icon-arrow":
      return (
        <Line
          points={[
            width * 0.1, height * 0.5,
            width * 0.9, height * 0.5,
            width * 0.65, height * 0.2,
            width * 0.9, height * 0.5,
            width * 0.65, height * 0.8,
          ]}
          stroke={stroke}
          strokeWidth={strokeWidth}
          lineCap="round"
          lineJoin="round"
        />
      );
    case "icon-star":
      return (
        <Star
          x={width / 2}
          y={height / 2}
          numPoints={5}
          innerRadius={Math.min(width, height) * 0.2}
          outerRadius={Math.min(width, height) / 2}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    default:
      return null;
  }
}
