import { FormEvent, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";

import RecordLoader from "@/app/RecordLoader";
import {
  TRACKING_FILE_KINDS,
  TRACKING_FILE_LABELS,
  TrackingFileKind,
  TrackingRecord,
  TrackingRecordInput,
} from "@/core/tracking/interfaces/tracking-record.interface";
import { isValidDate, todayAsDateString } from "@/helpers/dates";
import { Button, ButtonLink } from "@/presentation/common/components/Button";
import InlineError from "@/presentation/common/components/InlineError";
import InbodyFields from "@/presentation/tracking/components/inbody/InbodyFields";
import PdfField from "@/presentation/tracking/components/PdfField";
import PhotosField from "@/presentation/tracking/components/PhotosField";
import { useInbodyForm } from "@/presentation/tracking/hooks/useInbodyForm";
import { usePhotoChanges } from "@/presentation/tracking/hooks/usePhotoChanges";
import { useSaveTrackingRecord } from "@/presentation/tracking/hooks/useTrackingMutations";
import styles from "./TrackingFormScreen.module.css";

/** Creates a record, or edits the one it receives. */
const RecordForm = ({ record }: { record?: TrackingRecord }) => {
  const navigate = useNavigate();
  const save = useSaveTrackingRecord(record?.id);

  const [date, setDate] = useState(record?.date ?? todayAsDateString());
  const [comments, setComments] = useState(record?.comments ?? "");
  // Only what changed: a kind that is not here keeps its current PDF.
  const [files, setFiles] = useState<TrackingRecordInput["files"]>({});
  const photos = usePhotoChanges(record?.photos);
  const inbody = useInbodyForm(record?.inbodyValues ?? null);
  // "#inbody" in the URL: the user came to type the values.
  const isForInbody = useLocation().hash === "#inbody";
  const [showsInbody, setShowsInbody] = useState(
    isForInbody || Boolean(record?.files.inbody || record?.inbodyValues),
  );
  const inbodySection = useRef<HTMLFieldSetElement>(null);
  const [dateError, setDateError] = useState<string | null>(null);

  useEffect(() => {
    if (isForInbody) inbodySection.current?.scrollIntoView();
  }, [isForInbody]);

  const title = record ? "Editar registro" : "Nuevo registro";

  const getFileName = (kind: TrackingFileKind) => {
    const change = files[kind];
    if (change !== undefined) return change?.name ?? null;

    const current = record?.files[kind];
    return current ? (current.fileName ?? "PDF guardado") : null;
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isValidDate(date)) {
      setDateError("Elige una fecha.");
      return;
    }
    setDateError(null);

    const { invalid, inbodyValues } = inbody.validate();
    if (invalid.length) {
      document.getElementById(invalid[0])?.focus();
      return;
    }
    save.mutate(
      {
        date,
        comments: comments.trim(),
        files,
        newPhotos: photos.newPhotos,
        removedPhotoIds: photos.removedPhotoIds,
        inbodyValues,
      },
      {
        onSuccess: ({ id }) => navigate(`/registros/${id}`, { replace: true }),
      },
    );
  };

  return (
    <>
      <title>{`${title} · MGP Tracker`}</title>
      <h1 className={styles.title}>{title}</h1>

      <form className={styles.form} onSubmit={onSubmit} noValidate>
        <div>
          <label className={styles.label} htmlFor="date">
            Fecha
          </label>
          <input
            id="date"
            type="date"
            required
            className={styles.input}
            disabled={save.isPending}
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        <InlineError message={dateError} />

        <fieldset className={styles.fileList}>
          <legend className={styles.label}>Documentos (opcionales)</legend>
          {TRACKING_FILE_KINDS.map((kind) => (
            <PdfField
              key={kind}
              label={TRACKING_FILE_LABELS[kind]}
              fileName={getFileName(kind)}
              disabled={save.isPending}
              onChange={(file) => {
                setFiles((current) => ({ ...current, [kind]: file }));
                if (kind === "inbody" && file) setShowsInbody(true);
              }}
            />
          ))}
        </fieldset>

        <fieldset ref={inbodySection} className={styles.fileList}>
          <legend className={styles.label}>
            Valores del InBody (opcionales)
          </legend>
          {showsInbody ? (
            <InbodyFields form={inbody} disabled={save.isPending} />
          ) : (
            <Button variant="secondary" onClick={() => setShowsInbody(true)}>
              Agregar valores
            </Button>
          )}
        </fieldset>

        <fieldset className={styles.fileList}>
          <legend className={styles.label}>Fotos del cuerpo (opcionales)</legend>
          <PhotosField photos={photos} disabled={save.isPending} />
        </fieldset>

        <div>
          <label className={styles.label} htmlFor="comments">
            Comentarios (opcional)
          </label>
          <textarea
            id="comments"
            className={`${styles.input} ${styles.textarea}`}
            disabled={save.isPending}
            value={comments}
            onChange={(event) => setComments(event.target.value)}
          />
        </div>

        <InlineError message={save.error?.message} />

        <div className={styles.actions}>
          <ButtonLink
            to={record ? `/registros/${record.id}` : "/"}
            replace
            variant="secondary"
          >
            Cancelar
          </ButtonLink>
          <Button type="submit" disabled={save.isPending || !photos.canSave}>
            {save.isPending ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </form>
    </>
  );
};

export const NewTrackingScreen = () => <RecordForm />;

export const EditTrackingScreen = () => {
  const { id = "" } = useParams();

  return (
    <RecordLoader id={id}>
      {(record) => <RecordForm key={record.id} record={record} />}
    </RecordLoader>
  );
};
