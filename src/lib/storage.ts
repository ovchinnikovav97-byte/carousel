import { saveAs } from "file-saver";
import type { Project } from "../types";

const STORAGE_KEY = "carousel-studio:autosave";

export function loadAutosave(): Project | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Project;
  } catch {
    return null;
  }
}

export function saveAutosave(project: Project): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  } catch {
    // localStorage может быть переполнен большими фото — тихо игнорируем автосохранение
  }
}

export function clearAutosave(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function downloadProjectFile(project: Project): void {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: "application/json" });
  saveAs(blob, `${project.name || "carousel"}.json`);
}

export function readProjectFile(file: File): Promise<Project> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(reader.result as string) as Project);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}
