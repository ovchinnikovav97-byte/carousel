import { useEffect, useMemo, useRef, useState } from "react";
import { Stage, Layer as KonvaLayer, Rect, Line, Transformer, Image as KonvaImage } from "react-konva";
import useImage from "use-image";
import Konva from "konva";
import { useProjectStore } from "../../state/projectStore";
import { LayerNode } from "./LayerNode";
import type { Layer as LayerModel } from "../../types";

const SNAP_THRESHOLD = 6;
const SAFE_ZONE = 200;

type Guide = { points: number[] };

export function CanvasStage({
  showSafeZone,
  stageRef,
}: {
  showSafeZone: boolean;
  stageRef: React.MutableRefObject<Konva.Stage | null>;
}) {
  const project = useProjectStore((s) => s.project);
  const activeSlideId = useProjectStore((s) => s.activeSlideId);
  const selectedLayerIds = useProjectStore((s) => s.selectedLayerIds);
  const select = useProjectStore((s) => s.select);
  const updateLayer = useProjectStore((s) => s.updateLayer);
  const updateLayers = useProjectStore((s) => s.updateLayers);
  const commit = useProjectStore((s) => s.commit);

  const slide = project.slides.find((s) => s.id === activeSlideId) ?? project.slides[0];
  const { width: realW, height: realH } = project.canvasSize;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const [displayScale, setDisplayScale] = useState(0.3);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const compute = () => {
      const availableW = el.clientWidth - 32;
      const availableH = el.clientHeight - 32;
      const scale = Math.min(availableW / realW, availableH / realH, 1);
      setDisplayScale(scale > 0 ? scale : 0.1);
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(el);
    return () => ro.disconnect();
  }, [realW, realH]);

  const nodeRefs = useRef<Record<string, Konva.Group | null>>({});
  const trRef = useRef<Konva.Transformer | null>(null);
  const dragStartPositions = useRef<Record<string, { x: number; y: number }>>({});
  const [guides, setGuides] = useState<Guide[]>([]);

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const nodes = selectedLayerIds
      .map((id) => nodeRefs.current[id])
      .filter((n): n is Konva.Group => !!n);
    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selectedLayerIds, slide.layers]);

  const sortedLayers = useMemo(
    () => [...slide.layers].sort((a, b) => a.zIndex - b.zIndex),
    [slide.layers]
  );

  function handleSelect(layer: LayerModel, e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) {
    const additive = e.evt && "shiftKey" in e.evt && e.evt.shiftKey;
    if (additive) {
      if (selectedLayerIds.includes(layer.id)) {
        select(selectedLayerIds.filter((id) => id !== layer.id));
      } else {
        select([...selectedLayerIds, layer.id]);
      }
    } else {
      select([layer.id]);
    }
  }

  function handleDragStart(layer: LayerModel) {
    commit();
    dragStartPositions.current = {};
    const ids = selectedLayerIds.includes(layer.id) ? selectedLayerIds : [layer.id];
    ids.forEach((id) => {
      const l = slide.layers.find((x) => x.id === id);
      if (l) dragStartPositions.current[id] = { x: l.x, y: l.y };
    });
  }

  function handleDragMove(layer: LayerModel, e: Konva.KonvaEventObject<DragEvent>) {
    const node = e.target;
    let x = node.x();
    let y = node.y();

    const nodeGuides: Guide[] = [];
    const box = node.getClientRect({ relativeTo: node.getStage() ?? undefined });
    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;
    const stageCenterX = realW / 2;
    const stageCenterY = realH / 2;

    if (Math.abs(centerX - stageCenterX) < SNAP_THRESHOLD) {
      x += stageCenterX - centerX;
      nodeGuides.push({ points: [stageCenterX, 0, stageCenterX, realH] });
    }
    if (Math.abs(centerY - stageCenterY) < SNAP_THRESHOLD) {
      y += stageCenterY - centerY;
      nodeGuides.push({ points: [0, stageCenterY, realW, stageCenterY] });
    }
    node.position({ x, y });
    setGuides(nodeGuides);

    const start = dragStartPositions.current[layer.id];
    const others = Object.keys(dragStartPositions.current).filter((id) => id !== layer.id);
    if (start && others.length > 0) {
      const dx = x - start.x;
      const dy = y - start.y;
      const patches: Record<string, Partial<LayerModel>> = {};
      others.forEach((id) => {
        const s = dragStartPositions.current[id];
        patches[id] = { x: s.x + dx, y: s.y + dy };
      });
      updateLayers(patches);
    }
  }

  function handleDragEnd(layer: LayerModel, e: Konva.KonvaEventObject<DragEvent>) {
    setGuides([]);
    updateLayer(layer.id, { x: e.target.x(), y: e.target.y() });
  }

  function handleTransformEnd(layer: LayerModel, e: Konva.KonvaEventObject<Event>) {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);
    updateLayer(layer.id, {
      x: node.x(),
      y: node.y(),
      rotation: node.rotation(),
      width: Math.max(10, layer.width * scaleX),
      height: Math.max(10, layer.height * scaleY),
    });
  }

  return (
    <div ref={wrapperRef} className="canvas-wrapper">
      <div
        style={{
          width: realW * displayScale,
          height: realH * displayScale,
        }}
      >
        <div style={{ width: realW, height: realH, transform: `scale(${displayScale})`, transformOrigin: "top left" }}>
          <Stage
            ref={stageRef}
            width={realW}
            height={realH}
            onMouseDown={(e) => {
              if (e.target === e.target.getStage()) select([]);
            }}
          >
            <KonvaLayer>
              {slide.background.type === "color" ? (
                <Rect x={0} y={0} width={realW} height={realH} fill={slide.background.value} />
              ) : (
                <RectBgImage src={slide.background.value} width={realW} height={realH} />
              )}
            </KonvaLayer>
            <KonvaLayer>
              {sortedLayers.map((layer) => (
                <LayerNode
                  key={layer.id}
                  layer={layer}
                  registerRef={(node) => (nodeRefs.current[layer.id] = node)}
                  onSelect={(e) => handleSelect(layer, e)}
                  onDragStart={() => handleDragStart(layer)}
                  onDragMove={(e) => handleDragMove(layer, e)}
                  onDragEnd={(e) => handleDragEnd(layer, e)}
                  onTransformStart={() => commit()}
                  onTransformEnd={(e) => handleTransformEnd(layer, e)}
                />
              ))}
              {showSafeZone && (
                <Rect
                  x={SAFE_ZONE}
                  y={SAFE_ZONE}
                  width={realW - SAFE_ZONE * 2}
                  height={realH - SAFE_ZONE * 2}
                  stroke="#7E2F35"
                  dash={[10, 8]}
                  strokeWidth={2}
                  listening={false}
                />
              )}
              {guides.map((g, i) => (
                <Line key={i} points={g.points} stroke="#7E2F35" strokeWidth={1} dash={[4, 4]} listening={false} />
              ))}
              <Transformer
                ref={trRef}
                rotateEnabled
                flipEnabled={false}
                boundBoxFunc={(oldBox, newBox) => (newBox.width < 10 || newBox.height < 10 ? oldBox : newBox)}
              />
            </KonvaLayer>
          </Stage>
        </div>
      </div>
    </div>
  );
}

function RectBgImage({ src, width, height }: { src: string; width: number; height: number }) {
  const [img] = useImage(src, "anonymous");
  if (!img) return null;
  return <KonvaImage image={img} width={width} height={height} />;
}
