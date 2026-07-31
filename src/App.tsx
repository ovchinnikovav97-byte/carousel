import { useEffect, useMemo, useRef, useState } from "react";
import type Konva from "konva";
import { useProjectStore } from "./state/projectStore";
import { loadBrandFonts } from "./lib/fonts";
import { loadAutosave, saveAutosave } from "./lib/storage";
import { stageToDataURL, exportAllSlidesAsZip, downloadDataURL } from "./lib/export";
import { CanvasStage } from "./components/Canvas/CanvasStage";
import { TopBar } from "./components/TopBar";
import { SlidesPanel } from "./components/SlidesPanel";
import { LayersPanel } from "./components/LayersPanel";
import { TextToolPanel } from "./components/Toolbar/TextToolPanel";
import { ImageToolPanel } from "./components/Toolbar/ImageToolPanel";
import { ShapePanel } from "./components/Toolbar/ShapePanel";
import { BackgroundPanel } from "./components/Toolbar/BackgroundPanel";
import type { ImageLayer, ShapeLayer, TextLayer } from "./types";
import "./editor.css";

type Tool = "text" | "image" | "shape" | "background";

function waitFrames(n: number): Promise<void> {
  return new Promise((resolve) => {
    let left = n;
    const step = () => {
      left -= 1;
      if (left <= 0) resolve();
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

export default function App() {
  const project = useProjectStore((s) => s.project);
  const activeSlideId = useProjectStore((s) => s.activeSlideId);
  const setActiveSlide = useProjectStore((s) => s.setActiveSlide);
  const selectedLayerIds = useProjectStore((s) => s.selectedLayerIds);
  const deleteSelected = useProjectStore((s) => s.deleteSelected);
  const duplicateSelected = useProjectStore((s) => s.duplicateSelected);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);
  const updateLayers = useProjectStore((s) => s.updateLayers);
  const loadProject = useProjectStore((s) => s.loadProject);

  const activeSlide = useMemo(
    () => project.slides.find((s) => s.id === activeSlideId) ?? project.slides[0],
    [project, activeSlideId]
  );
  const selectedLayers = useMemo(
    () => activeSlide.layers.filter((l) => selectedLayerIds.includes(l.id)),
    [activeSlide, selectedLayerIds]
  );

  const [fontsReady, setFontsReady] = useState(false);
  const [tool, setTool] = useState<Tool>("text");
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [exporting, setExporting] = useState(false);
  const stageRef = useRef<Konva.Stage | null>(null);

  useEffect(() => {
    loadBrandFonts().finally(() => setFontsReady(true));
    const saved = loadAutosave();
    if (saved) loadProject(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const t = setTimeout(() => saveAutosave(project), 500);
    return () => clearTimeout(t);
  }, [project]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      const cmd = e.metaKey || e.ctrlKey;
      if (cmd && e.key.toLowerCase() === "z" && e.shiftKey) {
        e.preventDefault();
        redo();
      } else if (cmd && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      } else if (cmd && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateSelected();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelected();
      } else if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        if (selectedLayers.length > 0) {
          const patches: Record<string, { x: number; y: number }> = {};
          selectedLayers.forEach((l) => (patches[l.id] = { x: l.x + dx, y: l.y + dy }));
          updateLayers(patches);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedLayers, deleteSelected, duplicateSelected, undo, redo, updateLayers]);

  const single = selectedLayers.length === 1 ? selectedLayers[0] : null;

  async function captureCurrentStage(): Promise<string> {
    await waitFrames(2);
    if (!stageRef.current) throw new Error("stage not ready");
    return stageToDataURL(stageRef.current, 2);
  }

  async function handleExportCurrent() {
    setExporting(true);
    try {
      const dataUrl = await captureCurrentStage();
      const idx = project.slides.findIndex((s) => s.id === activeSlideId) + 1;
      downloadDataURL(dataUrl, `${project.name || "slide"}-${String(idx).padStart(2, "0")}.png`);
    } finally {
      setExporting(false);
    }
  }

  async function handleExportAll() {
    setExporting(true);
    const originalActive = activeSlideId;
    try {
      await exportAllSlidesAsZip(project, async (slideId) => {
        setActiveSlide(slideId);
        return captureCurrentStage();
      });
    } finally {
      setActiveSlide(originalActive);
      setExporting(false);
    }
  }

  return (
    <div className="app">
      <TopBar
        showSafeZone={showSafeZone}
        onToggleSafeZone={() => setShowSafeZone((v) => !v)}
        onExportCurrent={handleExportCurrent}
        onExportAll={handleExportAll}
        exporting={exporting}
      />
      <div className="app-body">
        <aside className="left-sidebar">
          <div className="tool-tabs">
            <button className={tool === "text" ? "active" : ""} onClick={() => setTool("text")}>
              Текст
            </button>
            <button className={tool === "image" ? "active" : ""} onClick={() => setTool("image")}>
              Фото
            </button>
            <button className={tool === "shape" ? "active" : ""} onClick={() => setTool("shape")}>
              Фигуры
            </button>
            <button className={tool === "background" ? "active" : ""} onClick={() => setTool("background")}>
              Фон
            </button>
          </div>
          {tool === "text" && <TextToolPanel selected={single?.type === "text" ? (single as TextLayer) : null} />}
          {tool === "image" && <ImageToolPanel selected={single?.type === "image" ? (single as ImageLayer) : null} />}
          {tool === "shape" && <ShapePanel selected={single?.type === "shape" ? (single as ShapeLayer) : null} />}
          {tool === "background" && <BackgroundPanel />}
        </aside>

        <main className="canvas-area">
          {fontsReady ? (
            <CanvasStage showSafeZone={showSafeZone} stageRef={stageRef} />
          ) : (
            <div className="loading">Загружаю шрифты…</div>
          )}
        </main>

        <aside className="right-sidebar">
          <LayersPanel />
        </aside>
      </div>
      <SlidesPanel />
    </div>
  );
}
