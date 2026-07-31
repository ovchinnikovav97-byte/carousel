const BASE = import.meta.env.BASE_URL;

const BRAND_FONT_FILES: Array<{
  family: string;
  weight: number;
  style: "normal" | "italic";
  file: string;
}> = [
  { family: "Golos Text", weight: 400, style: "normal", file: "GolosText-Regular.ttf" },
  { family: "Golos Text", weight: 600, style: "normal", file: "GolosText-SemiBold.ttf" },
  { family: "Golos Text", weight: 800, style: "normal", file: "GolosText-ExtraBold.ttf" },
  { family: "Inter", weight: 400, style: "normal", file: "Inter-Regular.ttf" },
  { family: "Inter", weight: 500, style: "normal", file: "Inter-Medium.ttf" },
  { family: "Playfair Display", weight: 400, style: "italic", file: "PlayfairDisplay-Italic.ttf" },
];

let loaded = false;

export async function loadBrandFonts(): Promise<void> {
  if (loaded) return;
  loaded = true;
  await Promise.all(
    BRAND_FONT_FILES.map(async (f) => {
      const font = new FontFace(f.family, `url(${BASE}fonts/${f.file})`, {
        weight: String(f.weight),
        style: f.style,
      });
      const ready = await font.load();
      document.fonts.add(ready);
    })
  );
}

export const CUSTOM_FONT_PREFIX = "Свой шрифт: ";

export async function loadCustomFont(file: File): Promise<string> {
  const familyName = `${CUSTOM_FONT_PREFIX}${file.name.replace(/\.[^.]+$/, "")}`;
  const buffer = await file.arrayBuffer();
  const font = new FontFace(familyName, buffer);
  const ready = await font.load();
  document.fonts.add(ready);
  return familyName;
}

export const BRAND_FONT_PRESETS: Array<{
  label: string;
  fontFamily: string;
  fontWeight: number;
  italic: boolean;
}> = [
  { label: "Golos Text", fontFamily: "Golos Text", fontWeight: 400, italic: false },
  { label: "Golos Text SemiBold", fontFamily: "Golos Text", fontWeight: 600, italic: false },
  { label: "Golos Text ExtraBold", fontFamily: "Golos Text", fontWeight: 800, italic: false },
  { label: "Playfair Display Italic", fontFamily: "Playfair Display", fontWeight: 400, italic: true },
  { label: "Inter", fontFamily: "Inter", fontWeight: 400, italic: false },
  { label: "Inter Medium", fontFamily: "Inter", fontWeight: 500, italic: false },
];

export function konvaFontStyle(fontWeight: number, italic: boolean): string {
  return [italic ? "italic" : "", String(fontWeight)].filter(Boolean).join(" ");
}
