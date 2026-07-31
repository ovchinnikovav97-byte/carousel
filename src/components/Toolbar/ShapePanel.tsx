import { useProjectStore } from "../../state/projectStore";
import { BRAND_PALETTE } from "../../types";
import type { ShapeKind, ShapeLayer } from "../../types";
import { ColorSwatches } from "../ColorSwatches";

const uid = () => Math.random().toString(36).slice(2, 10);

const PRESETS: Array<{ kind: ShapeKind; label: string; w: number; h: number; fill: string; stroke: string; strokeWidth: number }> = [
  { kind: "rect", label: "▭ Прямоугольник", w: 300, h: 200, fill: BRAND_PALETTE.taupe, stroke: "transparent", strokeWidth: 0 },
  { kind: "ellipse", label: "◯ Эллипс", w: 240, h: 240, fill: BRAND_PALETTE.taupe, stroke: "transparent", strokeWidth: 0 },
  { kind: "line", label: "— Линия", w: 300, h: 8, fill: "transparent", stroke: BRAND_PALETTE.graphite, strokeWidth: 4 },
  { kind: "brand-underline", label: "〜 Бордовый штрих", w: 220, h: 20, fill: "transparent", stroke: BRAND_PALETTE.bordeaux, strokeWidth: 4 },
  { kind: "brand-monogram", label: "V. Монограмма", w: 80, h: 80, fill: BRAND_PALETTE.graphite, stroke: "transparent", strokeWidth: 0 },
  { kind: "icon-circle", label: "○ Иконка-круг", w: 64, h: 64, fill: "transparent", stroke: BRAND_PALETTE.graphite, strokeWidth: 2 },
  { kind: "icon-check", label: "✓ Иконка-галочка", w: 64, h: 64, fill: "transparent", stroke: BRAND_PALETTE.graphite, strokeWidth: 2 },
  { kind: "icon-arrow", label: "→ Иконка-стрелка", w: 64, h: 64, fill: "transparent", stroke: BRAND_PALETTE.graphite, strokeWidth: 2 },
  { kind: "icon-star", label: "★ Иконка-звезда", w: 64, h: 64, fill: "transparent", stroke: BRAND_PALETTE.graphite, strokeWidth: 2 },
];

export function ShapePanel({ selected }: { selected: ShapeLayer | null }) {
  const project = useProjectStore((s) => s.project);
  const addLayer = useProjectStore((s) => s.addLayer);
  const updateLayer = useProjectStore((s) => s.updateLayer);
  const commit = useProjectStore((s) => s.commit);

  function add(preset: (typeof PRESETS)[number]) {
    const layer: ShapeLayer = {
      id: uid(),
      type: "shape",
      shapeType: preset.kind,
      x: project.canvasSize.width / 2 - preset.w / 2,
      y: project.canvasSize.height / 2 - preset.h / 2,
      width: preset.w,
      height: preset.h,
      rotation: 0,
      zIndex: 999,
      opacity: 1,
      locked: false,
      visible: true,
      fill: preset.fill,
      stroke: preset.stroke,
      strokeWidth: preset.strokeWidth,
    };
    addLayer(layer);
  }

  function patch(p: Partial<ShapeLayer>) {
    if (!selected) return;
    commit();
    updateLayer(selected.id, p);
  }

  return (
    <div className="tool-panel">
      <div className="shape-grid">
        {PRESETS.map((p) => (
          <button key={p.kind} className="shape-btn" onClick={() => add(p)}>
            {p.label}
          </button>
        ))}
      </div>

      {selected && (
        <>
          {selected.shapeType !== "brand-underline" && (
            <label className="field">
              <span>Заливка</span>
              <ColorSwatches value={selected.fill === "transparent" ? "#ffffff" : selected.fill} onChange={(fill) => patch({ fill })} />
            </label>
          )}
          {selected.shapeType !== "brand-monogram" && (
            <>
              <label className="field">
                <span>Обводка</span>
                <ColorSwatches value={selected.stroke === "transparent" ? "#ffffff" : selected.stroke} onChange={(stroke) => patch({ stroke })} />
              </label>
              <label className="field small">
                <span>Толщина обводки</span>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={selected.strokeWidth}
                  onChange={(e) => patch({ strokeWidth: Number(e.target.value) })}
                />
              </label>
            </>
          )}
          <label className="field">
            <span>Прозрачность</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={selected.opacity}
              onChange={(e) => patch({ opacity: Number(e.target.value) })}
            />
          </label>
        </>
      )}
    </div>
  );
}
