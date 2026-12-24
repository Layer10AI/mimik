const DRAWING_FONTS = ['500 16px Poppins', '700 16px Poppins'];

export async function loadDrawingFonts(): Promise<void> {
  const fonts = globalThis.document?.fonts;
  if (!fonts) return;
  await Promise.allSettled(DRAWING_FONTS.map((font) => fonts.load(font)));
}
