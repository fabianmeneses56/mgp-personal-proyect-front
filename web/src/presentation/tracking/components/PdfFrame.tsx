import { TrackingFile } from "@/core/tracking/interfaces/tracking-record.interface";
import { EmptyState } from "@/presentation/common/components/States";
import { useCanEmbedPdf } from "@/presentation/tracking/hooks/useCanEmbedPdf";
import styles from "./PdfFrame.module.css";

interface Props {
  file: TrackingFile;
  title: string;
  /** Gives the page all the width, for when the frame is narrow. */
  fitWidth?: boolean;
}

// Chrome and Edge read these; other viewers ignore the ones they don't know.
const FIT_WIDTH = "#navpanes=0&view=FitH";

/** The PDF itself, or a card where the browser can't embed it. */
const PdfFrame = ({ file, title, fitWidth }: Props) =>
  useCanEmbedPdf() ? (
    <iframe
      key={file.url}
      className={styles.frame}
      src={fitWidth ? file.url + FIT_WIDTH : file.url}
      title={title}
    />
  ) : (
    <EmptyState
      title={file.fileName ?? title}
      description="Ábrelo en otra pestaña para verlo completo."
    />
  );

export default PdfFrame;
