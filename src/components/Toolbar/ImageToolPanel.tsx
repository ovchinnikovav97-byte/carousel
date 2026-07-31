import { useRef, useState } from "react";
import { useProjectStore } from "../../state/projectStore";
import type { ImageLayer } from "../../types";

const uid = () => Math.random().toString(36).slice(2, 10);

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImageSize(src: string): Promise<{ w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = reject;
    img.src = src;
  });
}

export function ImageToolPanel({ selected }: { selected: ImageLayer | null }) {
  const project = useProjectStore((s) => s.project);
  const addLayer = useProjectStore((s) => s.addLayer);
  const updateLayer = useProjectStore((s) => s.updateLayer);
  const commit = useProjectStore((s) => s.commit);
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleUpload(file: File) {
    const src = await readFileAsDataURL(file);
    const { w, h } = await loadImageSize(src);
    const maxH = project.canvasSize.height * 0.7;
    const maxW = project.canvasSize.width * 0.7;
    const scale = Math.min(maxW / w, maxH / h, 1);
    const width = w * scale;
    const height = h * scale;
    const layer: ImageLayer = {
      id: uid(),
      type: "image",
      src,
      originalSrc: src,
      bgRemoved: false,
      crop: null,
      x: project.canvasSize.width / 2 - width / 2,
      y: project.canvasSize.height / 2 - height / 2,
      width,
      height,
      rotation: 0,
      zIndex: 999,
      opacity: 1,
      locked: false,
      visible: true,
    };
    addLayer(layer);
  }

  async function handleRemoveBackground() {
    if (!selected) return;
    setBusy(true);
    try {
      const { removePhotoBackground } = await import("../../lib/backgroundRemoval");
      const cutoutSrc = await removePhotoBackground(selected.originalSrc);
      commit();
      updateLayer(selected.id, { src: cutoutSrc, bgRemoved: true });
    } catch {
      alert("Не получилось убрать фон у этого фото. Попробуйте другое изображение.");
    } finally {
      setBusy(false);
    }
  }

  function restoreOriginal() {
    if (!selected) return;
    commit();
    updateLayer(selected.id, { src: selected.originalSrc, bgRemoved: false });
  }

  return (
    <div className="tool-panel">
      <button className="add-btn" onClick={() => fileRef.current?.click()}>
        + Добавить фото
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUpload(file);
          e.target.value = "";
        }}
      />

      {selected && (
        <>
          <button className="secondary-btn" onClick={handleRemoveBackground} disabled={busy}>
            {busy ? "Убираю фон…" : "✂️ Убрать фон"}
          </button>
          {selected.bgRemoved && (
            <button className="secondary-btn" onClick={restoreOriginal}>
              Вернуть оригинал
            </button>
          )}
          <label className="field">
            <span>Прозрачность</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={selected.opacity}
              onChange={(e) => {
                commit();
                updateLayer(selected.id, { opacity: Number(e.target.value) });
              }}
            />
          </label>
          <p className="hint">
            Первое удаление фона может занять до минуты — модель грузится в браузер один раз.
          </p>
        </>
      )}
    </div>
  );
}
