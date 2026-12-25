import { useState } from "react";
import { IoGitCompareOutline } from "react-icons/io5";

import {
  TRACKING_FILE_KINDS,
  TRACKING_FILE_LABELS,
  TrackingRecord,
} from "@/core/tracking/interfaces/tracking-record.interface";
import { EmptyState } from "@/presentation/common/components/States";
import {
  NewTabLink,
  TextLink,
} from "@/presentation/common/components/TextLink";
import { useCanEmbedPdf } from "@/presentation/tracking/hooks/useCanEmbedPdf";
import KindTabs from "./KindTabs";
import PdfFrame from "./PdfFrame";
import styles from "./PdfViewer.module.css";

interface Props extends Pick<TrackingRecord, "files"> {
  recordId: string;
}

const PdfViewer = ({ recordId, files }: Props) => {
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

  return (
    <section aria-label="Documentos">
      <div className={styles.header}>
        <KindTabs kinds={available} selected={kind} onSelect={setSelected} />
        <div className={styles.links}>
          {canEmbed && (
            <TextLink to={`/comparar?tipo=${kind}&b=${recordId}`}>
              Comparar <IoGitCompareOutline size={16} />
            </TextLink>
          )}
          <NewTabLink url={file.url} />
        </div>
      </div>
      <PdfFrame file={file} title={`PDF de ${TRACKING_FILE_LABELS[kind]}`} />
    </section>
  );
};

export default PdfViewer;
