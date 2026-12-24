/** Normalizes legacy `/Hero`, `/Cakes`, or `/Branches` `.png`/`.jpg`/`.jpeg` asset paths to `.webp`. */
export function normalizeLocalAssetPath(src?: string): string {
  if (!src || typeof src !== 'string') return '';
  if (/^\/(?:Hero|Cakes|Branches)\/.*\.(?:png|jpe?g)$/i.test(src)) {
    return src.replace(/\.(?:png|jpe?g)$/i, '.webp');
  }
  return src;
}
