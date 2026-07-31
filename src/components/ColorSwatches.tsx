import { BRAND_PALETTE } from "../types";

const SWATCHES = [
  { label: "Крем", value: BRAND_PALETTE.cream },
  { label: "Графит", value: BRAND_PALETTE.graphite },
  { label: "Бордо", value: BRAND_PALETTE.bordeaux },
  { label: "Серо-бежевый", value: BRAND_PALETTE.taupe },
];

export function ColorSwatches({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <div className="color-swatches">
      {SWATCHES.map((s) => (
        <button
          key={s.value}
          title={s.label}
          className={"swatch" + (value.toLowerCase() === s.value.toLowerCase() ? " active" : "")}
          style={{ background: s.value }}
          onClick={() => onChange(s.value)}
        />
      ))}
      <input
        type="color"
        className="swatch-custom"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        title="Свой цвет"
      />
    </div>
  );
}
