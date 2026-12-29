import {
  IoAdd,
  IoChevronForward,
  IoGitCompareOutline,
  IoScaleOutline,
} from "react-icons/io5";
import { Link } from "react-router";

import {
  TRACKING_FILE_KINDS,
  TRACKING_FILE_LABELS,
  TrackingRecord,
} from "@/core/tracking/interfaces/tracking-record.interface";
import { formatDate } from "@/helpers/dates";
import { ButtonLink } from "@/presentation/common/components/Button";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/presentation/common/components/States";
import InbodySummary from "@/presentation/tracking/components/inbody/InbodySummary";
import LatestDietLink from "@/presentation/tracking/components/LatestDietLink";
import PdfShortcut from "@/presentation/tracking/components/PdfShortcut";
import { useTrackingRecords } from "@/presentation/tracking/hooks/useTrackingRecords";
import styles from "./TrackingListScreen.module.css";

// Never changes, so it is a fixed file in the R2 bucket and not backend data.
const PORTIONS_PDF_URL =
  "https://pub-2472e7a509634f949104db12e1c0cc3c.r2.dev/tracking-records/Listas_Porciones.pdf";

const RecordCard = ({ record }: { record: TrackingRecord }) => (
  <Link to={`/registros/${record.id}`} className={styles.card}>
    <div className={styles.info}>
      <div className={styles.top}>
        <span className={styles.date}>{formatDate(record.date)}</span>
        <span className={styles.badges}>
          {TRACKING_FILE_KINDS.filter((kind) => record.files[kind]).map(
            (kind) => (
              <span key={kind} className={styles.badge}>
                {TRACKING_FILE_LABELS[kind]}
              </span>
            ),
          )}
        </span>
      </div>
      {record.comments && <p className={styles.comments}>{record.comments}</p>}
    </div>
    <span className={styles.chevron}>
      <IoChevronForward size={16} />
    </span>
  </Link>
);

const TrackingListScreen = () => {
  const { data: records, isError, refetch } = useTrackingRecords();

  const renderContent = () => {
    if (records?.length) {
      return (
        <>
          <InbodySummary records={records} />
          <h2 className={styles.listTitle}>Registros</h2>
          <ul className={styles.list}>
            {records.map((record) => (
              <li key={record.id}>
                <RecordCard record={record} />
              </li>
            ))}
          </ul>
        </>
      );
    }
    if (records) {
      return (
        <EmptyState
          title="Aún no hay registros"
          description="Crea el primero con la dieta, el InBody y la rutina de este mes."
        />
      );
    }
    if (isError) {
      return (
        <ErrorState
          message="No pudimos cargar tu seguimiento."
          onRetry={refetch}
        />
      );
    }
    return <LoadingState title="Cargando tu seguimiento" />;
  };

  return (
    <>
      <title>Tu seguimiento · MGP Tracker</title>
      <div className={styles.header}>
        <div>
          <h1>Tu seguimiento</h1>
          <p className={styles.subtitle}>
            Dieta, InBody y rutina de cada mes.
          </p>
        </div>
        <div className={styles.shortcuts}>
          {records && <LatestDietLink records={records} />}
          <PdfShortcut
            title="Listas de porciones"
            detail="Equivalencias por alimento"
            url={PORTIONS_PDF_URL}
            icon={IoScaleOutline}
          />
        </div>
        <div className={styles.actions}>
          {records && records.length > 1 && (
            <ButtonLink to="/comparar" variant="secondary">
              <IoGitCompareOutline size={18} /> Comparar
            </ButtonLink>
          )}
          <ButtonLink to="/registros/nuevo">
            <IoAdd size={20} /> Nuevo registro
          </ButtonLink>
        </div>
      </div>
      {renderContent()}
    </>
  );
};

export default TrackingListScreen;
