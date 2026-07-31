import { useRef } from "react";
import { useProjectStore } from "../../state/projectStore";
import { ColorSwatches } from "../ColorSwatches";

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function BackgroundPanel() {
  const project = useProjectStore((s) => s.project);
  const activeSlideId = useProjectStore((s) => s.activeSlideId);
  const setSlideBackground = useProjectStore((s) => s.setSlideBackground);
  const fileRef = useRef<HTMLInputElement>(null);

  const slide = project.slides.find((s) => s.id === activeSlideId);
  if (!slide) return null;

  return (
    <div className="tool-panel">
      <label className="field">
        <span>Фон слайда — цвет</span>
        <ColorSwatches
          value={slide.background.type === "color" ? slide.background.value : "#ffffff"}
          onChange={(value) => setSlideBackground({ type: "color", value })}
        />
      </label>
      <button className="secondary-btn" onClick={() => fileRef.current?.click()}>
        Фон — своя картинка
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const src = await readFileAsDataURL(file);
          setSlideBackground({ type: "image", value: src });
          e.target.value = "";
        }}
      />
    </div>
  );
}
