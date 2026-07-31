import { removeBackground } from "@imgly/background-removal";

// Модель (WASM/ONNX) грузится и кэшируется библиотекой с официального CDN IMG.LY
// при первом использовании — интернет нужен один раз, дальше работает из кэша браузера.
export async function removePhotoBackground(src: string): Promise<string> {
  const blob = await removeBackground(src, { debug: false });
  // Возвращаем data URL, а не blob: URL — blob: не переживает перезагрузку страницы,
  // а результат должен сохраняться в автосохранении и в файле проекта.
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
