import { Stage, Layer as KonvaLayer, Rect, Group, Image as KonvaImage } from "react-konva";
import useImage from "use-image";
import type { CanvasSize, Slide } from "../types";
import { renderLayerContent } from "./Canvas/LayerNode";

const THUMB_W = 96;

export function SlideThumbnail({ slide, canvasSize }: { slide: Slide; canvasSize: CanvasSize }) {
  const scale = THUMB_W / canvasSize.width;
  const h = canvasSize.height * scale;
  const sorted = [...slide.layers].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <Stage width={THUMB_W} height={h} listening={false}>
      <KonvaLayer scaleX={scale} scaleY={scale} listening={false}>
        {slide.background.type === "color" ? (
          <Rect x={0} y={0} width={canvasSize.width} height={canvasSize.height} fill={slide.background.value} />
        ) : (
          <ThumbBgImage src={slide.background.value} width={canvasSize.width} height={canvasSize.height} />
        )}
        {sorted.map((layer) => (
          <Group
            key={layer.id}
            x={layer.x}
            y={layer.y}
            rotation={layer.rotation}
            opacity={layer.opacity}
            listening={false}
          >
            {renderLayerContent(layer)}
          </Group>
        ))}
      </KonvaLayer>
    </Stage>
  );
}

function ThumbBgImage({ src, width, height }: { src: string; width: number; height: number }) {
  const [img] = useImage(src, "anonymous");
  if (!img) return null;
  return <KonvaImage image={img} width={width} height={height} listening={false} />;
}
