import { useState } from "react";
import { IoClose, IoDocumentTextOutline } from "react-icons/io5";

import { getPdfError, PDF_MIME_TYPE } from "@/helpers/pdf-file";
import styles from "./PdfField.module.css";

interface Props {
  label: string;
  /** Name of the file the record has or will have; `null` when it has none. */
  fileName: string | null;
  disabled: boolean;
  onChange: (file: File | null) => void;
}

const PdfField = ({ label, fileName, disabled, onChange }: Props) => {
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const pick = (file?: File) => {
    if (!file) return;
    const pdfError = getPdfError(file);
    setError(pdfError);
    if (!pdfError) onChange(file);
  };

  const className = [
    styles.field,
    fileName && styles.filled,
    isDragging && styles.dragging,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className}>
      <div className={styles.badge}>
        <IoDocumentTextOutline size={22} />
      </div>

      <div className={styles.info}>
        <p className={styles.label}>{label}</p>
        <p className={styles.hint}>
          {fileName ?? "Elige un PDF o arrástralo aquí (máx. 5 MB)"}
        </p>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </div>

      <input
        type="file"
        accept={PDF_MIME_TYPE}
        aria-label={`PDF de ${label}`}
        className={styles.input}
        disabled={disabled}
        onChange={(event) => {
          pick(event.target.files?.[0]);
          // Allows picking the same file again after removing it.
          event.target.value = "";
        }}
        onDragEnter={() => setIsDragging(true)}
        onDragLeave={() => setIsDragging(false)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          pick(event.dataTransfer.files[0]);
        }}
      />

      {fileName && (
        <button
          type="button"
          className={styles.remove}
          aria-label={`Quitar PDF de ${label}`}
          disabled={disabled}
          onClick={() => {
            setError(null);
            onChange(null);
          }}
        >
          <IoClose size={18} />
        </button>
      )}
    </div>
  );
};

export default PdfField;
