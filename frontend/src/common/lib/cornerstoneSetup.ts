import { init as coreInit } from '@cornerstonejs/core';
import dicomImageLoader from '@cornerstonejs/dicom-image-loader';

let initPromise: Promise<void> | null = null;

// Cornerstone's core + worker registration is global and must run exactly
// once per page, not once per viewer mount/unmount.
export function ensureCornerstoneInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await coreInit();
      // Vite dev server can't resolve the codec packages' wasm subpath
      // exports (new URL(pkg, import.meta.url) picks a nonexistent path),
      // so it silently falls back to serving index.html and decode hangs
      // forever. Point at copies in public/ instead.
      dicomImageLoader.init({ wasmBasePath: '/dicom-codecs/' });
    })();
  }
  return initPromise;
}
