import JSZip from "jszip";
import { saveAs } from "file-saver";
import type Konva from "konva";
import type { Project } from "../types";

export function stageToDataURL(stage: Konva.Stage, superSample = 2): string {
  return stage.toDataURL({ mimeType: "image/png", pixelRatio: superSample });
}

function dataURLToBlob(dataUrl: string): Blob {
  const [meta, b64] = dataUrl.split(",");
  const mime = meta.match(/:(.*?);/)?.[1] ?? "image/png";
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

function slugify(name: string): string {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9а-яё]+/gi, "-")
      .replace(/^-+|-+$/g, "") || "carousel"
  );
}

export async function exportAllSlidesAsZip(
  project: Project,
  captureSlide: (slideId: string) => Promise<string>
): Promise<void> {
  const zip = new JSZip();
  const base = slugify(project.name);
  for (let i = 0; i < project.slides.length; i++) {
    const dataUrl = await captureSlide(project.slides[i].id);
    const blob = dataURLToBlob(dataUrl);
    const num = String(i + 1).padStart(2, "0");
    zip.file(`${base}-${num}.png`, blob);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, `${base}.zip`);
}

export function downloadDataURL(dataUrl: string, filename: string): void {
  saveAs(dataURLToBlob(dataUrl), filename);
}
