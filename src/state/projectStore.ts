import { create } from "zustand";
import type {
  CanvasSize,
  Layer,
  Project,
  Slide,
  SlideBackground,
} from "../types";
import { BRAND_PALETTE, CANVAS_SIZES } from "../types";

const uid = () => Math.random().toString(36).slice(2, 10);

function emptySlide(): Slide {
  return {
    id: uid(),
    background: { type: "color", value: BRAND_PALETTE.cream },
    layers: [],
  };
}

export function newProject(name = "Новая карусель"): Project {
  return {
    id: uid(),
    name,
    canvasSize: CANVAS_SIZES["post-4-5"],
    slides: [emptySlide()],
  };
}

type HistoryEntry = { project: Project; activeSlideId: string };

type ProjectState = {
  project: Project;
  activeSlideId: string;
  selectedLayerIds: string[];
  past: HistoryEntry[];
  future: HistoryEntry[];

  activeSlide: () => Slide;
  selectedLayers: () => Layer[];

  select: (ids: string[]) => void;
  setActiveSlide: (id: string) => void;

  addSlide: () => void;
  duplicateSlide: (id: string) => void;
  deleteSlide: (id: string) => void;
  moveSlide: (id: string, toIndex: number) => void;
  setSlideBackground: (bg: SlideBackground) => void;
  setCanvasSize: (size: CanvasSize) => void;

  addLayer: (layer: Layer) => void;
  updateLayer: (layerId: string, patch: Partial<Layer>) => void;
  updateLayers: (patchesById: Record<string, Partial<Layer>>) => void;
  deleteSelected: () => void;
  duplicateSelected: () => void;
  reorder: (layerId: string, direction: "front" | "forward" | "backward" | "back") => void;

  setProjectName: (name: string) => void;
  loadProject: (project: Project) => void;
  resetProject: () => void;

  undo: () => void;
  redo: () => void;

  commit: () => void;
};

function snapshot(state: ProjectState): HistoryEntry {
  return {
    project: structuredClone(state.project),
    activeSlideId: state.activeSlideId,
  };
}

const MAX_HISTORY = 60;

export const useProjectStore = create<ProjectState>((set, get) => ({
  project: newProject(),
  activeSlideId: "",
  selectedLayerIds: [],
  past: [],
  future: [],

  activeSlide: () => {
    const s = get();
    return s.project.slides.find((sl) => sl.id === s.activeSlideId) ?? s.project.slides[0];
  },
  selectedLayers: () => {
    const s = get();
    const slide = s.activeSlide();
    return slide.layers.filter((l) => s.selectedLayerIds.includes(l.id));
  },

  select: (ids) => set({ selectedLayerIds: ids }),

  setActiveSlide: (id) => set({ activeSlideId: id, selectedLayerIds: [] }),

  addSlide: () =>
    set((s) => {
      const entry = snapshot(s);
      const slide = emptySlide();
      return {
        project: { ...s.project, slides: [...s.project.slides, slide] },
        activeSlideId: slide.id,
        selectedLayerIds: [],
        past: [...s.past, entry].slice(-MAX_HISTORY),
        future: [],
      };
    }),

  duplicateSlide: (id) =>
    set((s) => {
      const entry = snapshot(s);
      const idx = s.project.slides.findIndex((sl) => sl.id === id);
      if (idx === -1) return s;
      const clone = structuredClone(s.project.slides[idx]);
      clone.id = uid();
      clone.layers = clone.layers.map((l) => ({ ...l, id: uid() }));
      const slides = [...s.project.slides];
      slides.splice(idx + 1, 0, clone);
      return {
        project: { ...s.project, slides },
        activeSlideId: clone.id,
        selectedLayerIds: [],
        past: [...s.past, entry].slice(-MAX_HISTORY),
        future: [],
      };
    }),

  deleteSlide: (id) =>
    set((s) => {
      if (s.project.slides.length <= 1) return s;
      const entry = snapshot(s);
      const idx = s.project.slides.findIndex((sl) => sl.id === id);
      const slides = s.project.slides.filter((sl) => sl.id !== id);
      const nextActive =
        s.activeSlideId === id ? slides[Math.max(0, idx - 1)].id : s.activeSlideId;
      return {
        project: { ...s.project, slides },
        activeSlideId: nextActive,
        selectedLayerIds: [],
        past: [...s.past, entry].slice(-MAX_HISTORY),
        future: [],
      };
    }),

  moveSlide: (id, toIndex) =>
    set((s) => {
      const entry = snapshot(s);
      const slides = [...s.project.slides];
      const from = slides.findIndex((sl) => sl.id === id);
      if (from === -1) return s;
      const [item] = slides.splice(from, 1);
      slides.splice(toIndex, 0, item);
      return {
        project: { ...s.project, slides },
        past: [...s.past, entry].slice(-MAX_HISTORY),
        future: [],
      };
    }),

  setSlideBackground: (bg) =>
    set((s) => {
      const entry = snapshot(s);
      const slides = s.project.slides.map((sl) =>
        sl.id === s.activeSlideId ? { ...sl, background: bg } : sl
      );
      return {
        project: { ...s.project, slides },
        past: [...s.past, entry].slice(-MAX_HISTORY),
        future: [],
      };
    }),

  setCanvasSize: (size) =>
    set((s) => {
      const entry = snapshot(s);
      const old = s.project.canvasSize;
      const scaleX = size.width / old.width;
      const scaleY = size.height / old.height;
      const scaleFont = (scaleX + scaleY) / 2;
      const slides = s.project.slides.map((sl) => ({
        ...sl,
        layers: sl.layers.map((l) => {
          const scaled: Layer = {
            ...l,
            x: l.x * scaleX,
            y: l.y * scaleY,
            width: l.width * scaleX,
            height: l.height * scaleY,
          };
          if (scaled.type === "text") scaled.fontSize = Math.round(scaled.fontSize * scaleFont);
          return scaled;
        }),
      }));
      return {
        project: { ...s.project, canvasSize: size, slides },
        past: [...s.past, entry].slice(-MAX_HISTORY),
        future: [],
      };
    }),

  addLayer: (layer) =>
    set((s) => {
      const entry = snapshot(s);
      const slides = s.project.slides.map((sl) =>
        sl.id === s.activeSlideId ? { ...sl, layers: [...sl.layers, layer] } : sl
      );
      return {
        project: { ...s.project, slides },
        selectedLayerIds: [layer.id],
        past: [...s.past, entry].slice(-MAX_HISTORY),
        future: [],
      };
    }),

  updateLayer: (layerId, patch) =>
    set((s) => {
      const slides = s.project.slides.map((sl) =>
        sl.id === s.activeSlideId
          ? {
              ...sl,
              layers: sl.layers.map((l) =>
                l.id === layerId ? ({ ...l, ...patch } as Layer) : l
              ),
            }
          : sl
      );
      return { project: { ...s.project, slides } };
    }),

  updateLayers: (patchesById) =>
    set((s) => {
      const slides = s.project.slides.map((sl) =>
        sl.id === s.activeSlideId
          ? {
              ...sl,
              layers: sl.layers.map((l) =>
                patchesById[l.id] ? ({ ...l, ...patchesById[l.id] } as Layer) : l
              ),
            }
          : sl
      );
      return { project: { ...s.project, slides } };
    }),

  deleteSelected: () =>
    set((s) => {
      if (s.selectedLayerIds.length === 0) return s;
      const entry = snapshot(s);
      const slides = s.project.slides.map((sl) =>
        sl.id === s.activeSlideId
          ? { ...sl, layers: sl.layers.filter((l) => !s.selectedLayerIds.includes(l.id)) }
          : sl
      );
      return {
        project: { ...s.project, slides },
        selectedLayerIds: [],
        past: [...s.past, entry].slice(-MAX_HISTORY),
        future: [],
      };
    }),

  duplicateSelected: () =>
    set((s) => {
      if (s.selectedLayerIds.length === 0) return s;
      const entry = snapshot(s);
      const newIds: string[] = [];
      const slides = s.project.slides.map((sl) => {
        if (sl.id !== s.activeSlideId) return sl;
        const extra: Layer[] = [];
        sl.layers.forEach((l) => {
          if (s.selectedLayerIds.includes(l.id)) {
            const clone = structuredClone(l);
            clone.id = uid();
            clone.x += 24;
            clone.y += 24;
            clone.zIndex = sl.layers.length + extra.length;
            newIds.push(clone.id);
            extra.push(clone);
          }
        });
        return { ...sl, layers: [...sl.layers, ...extra] };
      });
      return {
        project: { ...s.project, slides },
        selectedLayerIds: newIds,
        past: [...s.past, entry].slice(-MAX_HISTORY),
        future: [],
      };
    }),

  reorder: (layerId, direction) =>
    set((s) => {
      const entry = snapshot(s);
      const slides = s.project.slides.map((sl) => {
        if (sl.id !== s.activeSlideId) return sl;
        const layers = [...sl.layers].sort((a, b) => a.zIndex - b.zIndex);
        const idx = layers.findIndex((l) => l.id === layerId);
        if (idx === -1) return sl;
        const [item] = layers.splice(idx, 1);
        if (direction === "front") layers.push(item);
        else if (direction === "back") layers.unshift(item);
        else if (direction === "forward")
          layers.splice(Math.min(idx + 1, layers.length), 0, item);
        else layers.splice(Math.max(idx - 1, 0), 0, item);
        layers.forEach((l, i) => (l.zIndex = i));
        return { ...sl, layers };
      });
      return {
        project: { ...s.project, slides },
        past: [...s.past, entry].slice(-MAX_HISTORY),
        future: [],
      };
    }),

  setProjectName: (name) => set((s) => ({ project: { ...s.project, name } })),

  loadProject: (project) =>
    set({
      project,
      activeSlideId: project.slides[0]?.id ?? "",
      selectedLayerIds: [],
      past: [],
      future: [],
    }),

  resetProject: () => {
    const project = newProject();
    set({
      project,
      activeSlideId: project.slides[0].id,
      selectedLayerIds: [],
      past: [],
      future: [],
    });
  },

  commit: () =>
    set((s) => ({
      past: [...s.past, snapshot(s)].slice(-MAX_HISTORY),
      future: [],
    })),

  undo: () =>
    set((s) => {
      if (s.past.length === 0) return s;
      const prev = s.past[s.past.length - 1];
      const redoEntry = snapshot(s);
      return {
        project: prev.project,
        activeSlideId: prev.activeSlideId,
        selectedLayerIds: [],
        past: s.past.slice(0, -1),
        future: [...s.future, redoEntry],
      };
    }),

  redo: () =>
    set((s) => {
      if (s.future.length === 0) return s;
      const next = s.future[s.future.length - 1];
      const undoEntry = snapshot(s);
      return {
        project: next.project,
        activeSlideId: next.activeSlideId,
        selectedLayerIds: [],
        past: [...s.past, undoEntry],
        future: s.future.slice(0, -1),
      };
    }),
}));

useProjectStore.setState((s) => ({ activeSlideId: s.project.slides[0].id }));
