import { useRef } from "react";
import { useProjectStore } from "../state/projectStore";
import { CANVAS_SIZES } from "../types";
import { downloadProjectFile, readProjectFile } from "../lib/storage";

export function TopBar({
  showSafeZone,
  onToggleSafeZone,
  onExportCurrent,
  onExportAll,
  exporting,
}: {
  showSafeZone: boolean;
  onToggleSafeZone: () => void;
  onExportCurrent: () => void;
  onExportAll: () => void;
  exporting: boolean;
}) {
  const project = useProjectStore((s) => s.project);
  const setProjectName = useProjectStore((s) => s.setProjectName);
  const setCanvasSize = useProjectStore((s) => s.setCanvasSize);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);
  const past = useProjectStore((s) => s.past);
  const future = useProjectStore((s) => s.future);
  const loadProject = useProjectStore((s) => s.loadProject);
  const resetProject = useProjectStore((s) => s.resetProject);
  const loadFileRef = useRef<HTMLInputElement>(null);

  const sizeKey =
    Object.entries(CANVAS_SIZES).find(
      ([, v]) => v.width === project.canvasSize.width && v.height === project.canvasSize.height
    )?.[0] ?? "4:5";

  return (
    <div className="top-bar">
      <input
        className="project-name"
        value={project.name}
        onChange={(e) => setProjectName(e.target.value)}
      />

      <div className="top-bar-group">
        <button disabled={past.length === 0} onClick={undo} title="Отменить">
          ↺
        </button>
        <button disabled={future.length === 0} onClick={redo} title="Повторить">
          ↻
        </button>
      </div>

      <div className="top-bar-group">
        <select value={sizeKey} onChange={(e) => setCanvasSize(CANVAS_SIZES[e.target.value])}>
          <option value="4:5">4:5 · 1080×1350</option>
          <option value="1:1">1:1 · 1080×1080</option>
        </select>
        <label className="safe-zone-toggle">
          <input type="checkbox" checked={showSafeZone} onChange={onToggleSafeZone} />
          Safe-zone 200px
        </label>
      </div>

      <div className="top-bar-group">
        <button onClick={() => downloadProjectFile(project)}>Сохранить проект</button>
        <button onClick={() => loadFileRef.current?.click()}>Открыть проект</button>
        <input
          ref={loadFileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const p = await readProjectFile(file);
              loadProject(p);
            } catch {
              alert("Не получилось открыть файл проекта.");
            }
            e.target.value = "";
          }}
        />
        <button
          onClick={() => {
            if (confirm("Начать новый проект? Текущий не удалится, если вы его сохранили.")) {
              resetProject();
            }
          }}
        >
          Новый проект
        </button>
      </div>

      <div className="top-bar-group">
        <button onClick={onExportCurrent} disabled={exporting}>
          Скачать слайд PNG
        </button>
        <button className="primary-btn" onClick={onExportAll} disabled={exporting}>
          {exporting ? "Готовлю…" : "Скачать всё (ZIP)"}
        </button>
      </div>
    </div>
  );
}
