import { useSyncExternalStore } from "react";

// Mobile browsers show only the first page of an embedded PDF, or nothing.
const NO_EMBED_QUERY = "(max-width: 720px), (pointer: coarse)";

export const useCanEmbedPdf = () =>
  useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(NO_EMBED_QUERY);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () =>
      navigator.pdfViewerEnabled !== false &&
      !window.matchMedia(NO_EMBED_QUERY).matches,
  );
