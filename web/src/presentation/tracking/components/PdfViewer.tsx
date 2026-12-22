import { useState, useSyncExternalStore } from "react";
import { IoOpenOutline } from "react-icons/io5";

import {
  TRACKING_FILE_KINDS,
  TRACKING_FILE_LABELS,
  TrackingRecord,
} from "@/core/tracking/interfaces/tracking-record.interface";
import { EmptyState } from "@/presentation/common/components/States";
import styles from "./PdfViewer.module.css";

// Mobile browsers show only the first page of an embedded PDF, or nothing.
const NO_EMBED_QUERY = "(max-width: 720px), (pointer: coarse)";

const useCanEmbedPdf = () =>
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

const PdfViewer = ({ files }: Pick<TrackingRecord, "files">) => {
  const canEmbed = useCanEmbedPdf();
  const available = TRACKING_FILE_KINDS.filter((kind) => files[kind]);
  const [selected, setSelected] = useState(available[0]);

  const kind = available.includes(selected) ? selected : available[0];
  const file = kind && files[kind];

  if (!file) {
    return (
      <EmptyState
        title="Este registro no tiene PDF"
        description="Puedes agregarlos desde Editar."
      />
    );
  }

  const label = TRACKING_FILE_LABELS[kind];

  return (
    <section aria-label="Documentos">
      <div className={styles.header}>
        <div className={styles.tabs}>
          {available.map((option) => (
            <button
              key={option}
              type="button"
              className={styles.tab}
              aria-pressed={option === kind}
              onClick={() => setSelected(option)}
            >
              {TRACKING_FILE_LABELS[option]}
            </button>
          ))}
        </div>

        <a
          className={styles.link}
          href={file.url}
          target="_blank"
          rel="noreferrer"
        >
          Abrir en otra pestaña <IoOpenOutline size={16} />
        </a>
      </div>

      {canEmbed ? (
        <iframe
          key={file.url}
          className={styles.frame}
          src={file.url}
          title={`PDF de ${label}`}
        />
      ) : (
        <EmptyState
          title={file.fileName ?? `PDF de ${label}`}
          description="Ábrelo en otra pestaña para verlo completo."
        />
      )}
    </section>
  );
};

export default PdfViewer;
