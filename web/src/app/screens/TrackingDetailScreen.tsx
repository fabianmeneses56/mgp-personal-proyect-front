import { useState } from "react";
import {
  IoChevronBack,
  IoCreateOutline,
  IoTrashOutline,
} from "react-icons/io5";
import { Link, useNavigate, useParams } from "react-router";

import RecordLoader from "@/app/RecordLoader";
import { TrackingRecord } from "@/core/tracking/interfaces/tracking-record.interface";
import { formatDate } from "@/helpers/dates";
import { Button, ButtonLink } from "@/presentation/common/components/Button";
import ConfirmDialog from "@/presentation/common/components/ConfirmDialog";
import InbodyBodies from "@/presentation/tracking/components/inbody/InbodyBodies";
import PdfViewer from "@/presentation/tracking/components/PdfViewer";
import PhotoGallery from "@/presentation/tracking/components/PhotoGallery";
import { useDeleteTrackingRecord } from "@/presentation/tracking/hooks/useTrackingMutations";
import styles from "./TrackingDetailScreen.module.css";

const RecordDetail = ({ record }: { record: TrackingRecord }) => {
  const navigate = useNavigate();
  const deletion = useDeleteTrackingRecord(record.id);
  const [isConfirming, setIsConfirming] = useState(false);
  const date = formatDate(record.date);

  // mutateAsync, not mutate's onSuccess: that callback is dropped when this
  // component unmounts, which the deletion itself causes.
  const onDelete = async () => {
    try {
      await deletion.mutateAsync();
      navigate("/", { replace: true });
    } catch {
      // The dialog stays open and shows deletion.error.
    }
  };

  return (
    <>
      <title>{`${date} · MGP Tracker`}</title>
      <div className={styles.header}>
        <h1>{date}</h1>
        <div className={styles.actions}>
          <ButtonLink to={`/registros/${record.id}/editar`} variant="secondary">
            <IoCreateOutline size={18} /> Editar
          </ButtonLink>
          <Button variant="danger" onClick={() => setIsConfirming(true)}>
            <IoTrashOutline size={18} /> Eliminar
          </Button>
        </div>
      </div>

      {record.comments && (
        <section className={styles.comments}>
          <p className={styles.commentsLabel}>Comentarios</p>
          <p className={styles.commentsText}>{record.comments}</p>
        </section>
      )}

      {record.inbodyValues && (
        <section className={styles.inbody}>
          <h2>InBody</h2>
          <InbodyBodies values={record.inbodyValues} />
        </section>
      )}

      <PdfViewer files={record.files} />
      <PhotoGallery photos={record.photos} />

      {isConfirming && (
        <ConfirmDialog
          title="Eliminar registro"
          message={`¿Seguro que quieres eliminar el registro del ${date} con sus PDF y fotos? No se puede deshacer.`}
          confirmText="Sí, eliminar"
          isPending={deletion.isPending}
          error={deletion.error?.message}
          onConfirm={onDelete}
          onCancel={() => {
            deletion.reset();
            setIsConfirming(false);
          }}
        />
      )}
    </>
  );
};

const TrackingDetailScreen = () => {
  const { id = "" } = useParams();

  return (
    <>
      <Link to="/" className={styles.back}>
        <IoChevronBack size={16} /> Tu seguimiento
      </Link>
      <RecordLoader id={id}>
        {(record) => <RecordDetail key={record.id} record={record} />}
      </RecordLoader>
    </>
  );
};

export default TrackingDetailScreen;
