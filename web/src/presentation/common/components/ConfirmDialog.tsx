import { useEffect, useRef } from "react";

import { Button } from "./Button";
import styles from "./ConfirmDialog.module.css";
import InlineError from "./InlineError";

interface Props {
  title: string;
  message: string;
  confirmText: string;
  isPending: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Destructive confirmation. Mount it to open it and unmount it to close it. */
const ConfirmDialog = ({
  title,
  message,
  confirmText,
  isPending,
  error,
  onConfirm,
  onCancel,
}: Props) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="confirm-title"
      onCancel={(event) => {
        // Esc: the parent decides, so it stays open while the request runs.
        event.preventDefault();
        if (!isPending) onCancel();
      }}
    >
      <h2 id="confirm-title">{title}</h2>
      <p className={styles.message}>{message}</p>
      <InlineError message={error} />
      <div className={styles.actions}>
        <Button variant="secondary" disabled={isPending} onClick={onCancel}>
          Cancelar
        </Button>
        <Button variant="danger" disabled={isPending} onClick={onConfirm}>
          {confirmText}
        </Button>
      </div>
    </dialog>
  );
};

export default ConfirmDialog;
