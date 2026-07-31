import { useProjectStore } from "../state/projectStore";
import type { Layer } from "../types";

function layerLabel(l: Layer): string {
  if (l.type === "text") return l.text.slice(0, 18) || "Текст";
  if (l.type === "image") return "Фото";
  if (l.shapeType === "brand-monogram") return "Монограмма V.";
  if (l.shapeType === "brand-underline") return "Штрих-подчёркивание";
  if (l.shapeType.startsWith("icon-")) return "Иконка";
  return "Фигура";
}

export function LayersPanel() {
  const project = useProjectStore((s) => s.project);
  const activeSlideId = useProjectStore((s) => s.activeSlideId);
  const selectedLayerIds = useProjectStore((s) => s.selectedLayerIds);
  const select = useProjectStore((s) => s.select);
  const updateLayer = useProjectStore((s) => s.updateLayer);
  const reorder = useProjectStore((s) => s.reorder);
  const deleteSelected = useProjectStore((s) => s.deleteSelected);
  const duplicateSelected = useProjectStore((s) => s.duplicateSelected);

  const slide = project.slides.find((s) => s.id === activeSlideId);
  if (!slide) return null;
  const layers = [...slide.layers].sort((a, b) => b.zIndex - a.zIndex);

  return (
    <div className="layers-panel">
      <div className="panel-title">Слои слайда</div>
      {layers.length === 0 && <div className="empty-hint">Пока пусто — добавьте текст или фото</div>}
      <ul className="layers-list">
        {layers.map((l) => (
          <li
            key={l.id}
            className={"layer-row" + (selectedLayerIds.includes(l.id) ? " selected" : "")}
            onClick={(e) => {
              if (e.shiftKey) {
                select(
                  selectedLayerIds.includes(l.id)
                    ? selectedLayerIds.filter((id) => id !== l.id)
                    : [...selectedLayerIds, l.id]
                );
              } else {
                select([l.id]);
              }
            }}
          >
            <span className="layer-label">{layerLabel(l)}</span>
            <span className="layer-row-actions">
              <button
                title={l.visible ? "Скрыть" : "Показать"}
                onClick={(e) => {
                  e.stopPropagation();
                  updateLayer(l.id, { visible: !l.visible });
                }}
              >
                {l.visible ? "👁" : "🚫"}
              </button>
              <button
                title={l.locked ? "Разблокировать" : "Заблокировать"}
                onClick={(e) => {
                  e.stopPropagation();
                  updateLayer(l.id, { locked: !l.locked });
                }}
              >
                {l.locked ? "🔒" : "🔓"}
              </button>
              <button
                title="Вперёд"
                onClick={(e) => {
                  e.stopPropagation();
                  reorder(l.id, "forward");
                }}
              >
                ↑
              </button>
              <button
                title="Назад"
                onClick={(e) => {
                  e.stopPropagation();
                  reorder(l.id, "backward");
                }}
              >
                ↓
              </button>
            </span>
          </li>
        ))}
      </ul>
      {selectedLayerIds.length > 0 && (
        <div className="layer-bulk-actions">
          <button onClick={duplicateSelected}>Дублировать (⌘D)</button>
          <button onClick={deleteSelected}>Удалить (Del)</button>
        </div>
      )}
    </div>
  );
}
