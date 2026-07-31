import { useRef } from "react";
import { useProjectStore } from "../../state/projectStore";
import { BRAND_FONT_PRESETS, loadCustomFont } from "../../lib/fonts";
import { BRAND_PALETTE } from "../../types";
import type { TextLayer } from "../../types";
import { ColorSwatches } from "../ColorSwatches";

const uid = () => Math.random().toString(36).slice(2, 10);

function newTextLayer(canvasWidth: number, canvasHeight: number): TextLayer {
  return {
    id: uid(),
    type: "text",
    text: "Новый текст",
    x: canvasWidth / 2 - 300,
    y: canvasHeight / 2 - 40,
    width: 600,
    height: 80,
    rotation: 0,
    zIndex: 999,
    opacity: 1,
    locked: false,
    visible: true,
    fontFamily: "Golos Text",
    fontSize: 56,
    fontWeight: 800,
    italic: false,
    underline: false,
    color: BRAND_PALETTE.graphite,
    align: "left",
    lineHeight: 1.05,
    letterSpacing: 0,
  };
}

export function TextToolPanel({ selected }: { selected: TextLayer | null }) {
  const project = useProjectStore((s) => s.project);
  const addLayer = useProjectStore((s) => s.addLayer);
  const updateLayer = useProjectStore((s) => s.updateLayer);
  const commit = useProjectStore((s) => s.commit);
  const fileRef = useRef<HTMLInputElement>(null);

  function patch(p: Partial<TextLayer>) {
    if (!selected) return;
    commit();
    updateLayer(selected.id, p);
  }

  return (
    <div className="tool-panel">
      <button
        className="add-btn"
        onClick={() => addLayer(newTextLayer(project.canvasSize.width, project.canvasSize.height))}
      >
        + Добавить текст
      </button>

      {selected && (
        <>
          <label className="field">
            <span>Текст</span>
            <textarea
              value={selected.text}
              rows={2}
              onChange={(e) => patch({ text: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Шрифт</span>
            <select
              value={`${selected.fontFamily}|${selected.fontWeight}|${selected.italic}`}
              onChange={(e) => {
                const preset = BRAND_FONT_PRESETS.find(
                  (p) => `${p.fontFamily}|${p.fontWeight}|${p.italic}` === e.target.value
                );
                if (preset) patch({ fontFamily: preset.fontFamily, fontWeight: preset.fontWeight, italic: preset.italic });
              }}
            >
              {BRAND_FONT_PRESETS.map((p) => (
                <option key={p.label} value={`${p.fontFamily}|${p.fontWeight}|${p.italic}`}>
                  {p.label}
                </option>
              ))}
              {!BRAND_FONT_PRESETS.some((p) => p.fontFamily === selected.fontFamily) && (
                <option value={`${selected.fontFamily}|${selected.fontWeight}|${selected.italic}`}>
                  {selected.fontFamily}
                </option>
              )}
            </select>
          </label>
          <button
            className="secondary-btn"
            onClick={() => fileRef.current?.click()}
          >
            Загрузить свой шрифт (.ttf/.otf/.woff)
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".ttf,.otf,.woff,.woff2"
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const family = await loadCustomFont(file);
              patch({ fontFamily: family });
              e.target.value = "";
            }}
          />

          <div className="field-row">
            <label className="field small">
              <span>Размер</span>
              <input
                type="number"
                value={selected.fontSize}
                min={8}
                max={400}
                onChange={(e) => patch({ fontSize: Number(e.target.value) })}
              />
            </label>
            <label className="field small">
              <span>Насыщенность</span>
              <input
                type="number"
                step={100}
                min={100}
                max={900}
                value={selected.fontWeight}
                onChange={(e) => patch({ fontWeight: Number(e.target.value) })}
              />
            </label>
          </div>

          <div className="field-row toggles">
            <button
              className={selected.italic ? "toggle active" : "toggle"}
              onClick={() => patch({ italic: !selected.italic })}
            >
              <i>Курсив</i>
            </button>
            <button
              className={selected.underline ? "toggle active" : "toggle"}
              onClick={() => patch({ underline: !selected.underline })}
            >
              <u>Подчёркнутый</u>
            </button>
          </div>

          <div className="field-row toggles">
            {(["left", "center", "right"] as const).map((a) => (
              <button
                key={a}
                className={selected.align === a ? "toggle active" : "toggle"}
                onClick={() => patch({ align: a })}
              >
                {a === "left" ? "⇤" : a === "center" ? "↔" : "⇥"}
              </button>
            ))}
          </div>

          <label className="field">
            <span>Цвет текста</span>
            <ColorSwatches value={selected.color} onChange={(color) => patch({ color })} />
          </label>

          <div className="field-row">
            <label className="field small">
              <span>Межстрочный</span>
              <input
                type="number"
                step={0.05}
                min={0.6}
                max={2.5}
                value={selected.lineHeight}
                onChange={(e) => patch({ lineHeight: Number(e.target.value) })}
              />
            </label>
            <label className="field small">
              <span>Трекинг</span>
              <input
                type="number"
                step={0.5}
                min={-5}
                max={20}
                value={selected.letterSpacing}
                onChange={(e) => patch({ letterSpacing: Number(e.target.value) })}
              />
            </label>
          </div>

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
