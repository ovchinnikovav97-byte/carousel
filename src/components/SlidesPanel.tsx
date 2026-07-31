import { useProjectStore } from "../state/projectStore";
import { SlideThumbnail } from "./SlideThumbnail";

export function SlidesPanel() {
  const project = useProjectStore((s) => s.project);
  const activeSlideId = useProjectStore((s) => s.activeSlideId);
  const setActiveSlide = useProjectStore((s) => s.setActiveSlide);
  const addSlide = useProjectStore((s) => s.addSlide);
  const duplicateSlide = useProjectStore((s) => s.duplicateSlide);
  const deleteSlide = useProjectStore((s) => s.deleteSlide);
  const moveSlide = useProjectStore((s) => s.moveSlide);

  return (
    <div className="slides-panel">
      {project.slides.map((slide, i) => (
        <div
          key={slide.id}
          className={"slide-thumb" + (slide.id === activeSlideId ? " active" : "")}
          onClick={() => setActiveSlide(slide.id)}
        >
          <SlideThumbnail slide={slide} canvasSize={project.canvasSize} />
          <div className="slide-thumb-num">{i + 1}</div>
          <div className="slide-thumb-actions">
            <button
              title="Влево"
              disabled={i === 0}
              onClick={(e) => {
                e.stopPropagation();
                moveSlide(slide.id, i - 1);
              }}
            >
              ←
            </button>
            <button
              title="Дублировать"
              onClick={(e) => {
                e.stopPropagation();
                duplicateSlide(slide.id);
              }}
            >
              ⧉
            </button>
            <button
              title="Удалить"
              disabled={project.slides.length <= 1}
              onClick={(e) => {
                e.stopPropagation();
                deleteSlide(slide.id);
              }}
            >
              ✕
            </button>
            <button
              title="Вправо"
              disabled={i === project.slides.length - 1}
              onClick={(e) => {
                e.stopPropagation();
                moveSlide(slide.id, i + 1);
              }}
            >
              →
            </button>
          </div>
        </div>
      ))}
      <button className="slide-add" onClick={addSlide}>
        + Слайд
      </button>
    </div>
  );
}
